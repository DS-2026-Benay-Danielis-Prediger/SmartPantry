# SmartPantry

Repositorio del Trabajo Práctico Integrador de Desarrollo de Software 2026.

## Integrantes
Franco Benay FrancoBenay
Mateo Danielis Pocholax
Misael Prediger MisaelPrediger

## Requisitos
Visual Studio 2022 o 2026 con Desarrollo de ASP.NET y web, Node.js 24.15.0 o superior, Yarn
1.22.x, SQL Server Developer o Express, SQL Server Management Studio (SSMS), ABP Studio y Git.

## Configuración local
 "http://localhost:4200" 
 "https://localhost:44360/" 


## About this solution

This is a layered startup solution based on [Domain Driven Design (DDD)](https://abp.io/docs/latest/framework/architecture/domain-driven-design) practises. All the fundamental ABP modules are already installed. Check the [Application Startup Template](https://abp.io/docs/latest/solution-templates/layered-web-application) documentation for more info.

### Pre-requirements

* [.NET10.0+ SDK](https://dotnet.microsoft.com/download/dotnet)
* [Node v18 or 20](https://nodejs.org/en)

### Configurations

The solution comes with a default configuration that works out of the box. However, you may consider to change the following configuration before running your solution:

* Check the `ConnectionStrings` in `appsettings.json` files under the `SmartPantry.HttpApi.Host` and `SmartPantry.DbMigrator` projects and change it if you need.

### Before running the application

* Run `abp install-libs` command on your solution folder to install client-side package dependencies. This step is automatically done when you create a new solution, if you didn't especially disabled it. However, you should run it yourself if you have first cloned this solution from your source control, or added a new client-side package dependency to your solution.
* Run `SmartPantry.DbMigrator` to create the initial database. This step is also automatically done when you create a new solution, if you didn't especially disabled it. This should be done in the first run. It is also needed if a new database migration is added to the solution later.

#### Generating a Signing Certificate

In the production environment, you need to use a production signing certificate. ABP Framework sets up signing and encryption certificates in your application and expects an `openiddict.pfx` file in your application.

To generate a signing certificate, you can use the following command:

```bash
dotnet dev-certs https -v -ep openiddict.pfx -p 8c2744d6-f3a4-4649-a16e-f44e4b0c21a6
```

> `8c2744d6-f3a4-4649-a16e-f44e4b0c21a6` is the password of the certificate, you can change it to any password you want.

It is recommended to use **two** RSA certificates, distinct from the certificate(s) used for HTTPS: one for encryption, one for signing.

For more information, please refer to: [OpenIddict Certificate Configuration](https://documentation.openiddict.com/configuration/encryption-and-signing-credentials.html#registering-a-certificate-recommended-for-production-ready-scenarios)

> Also, see the [Configuring OpenIddict](https://abp.io/docs/latest/Deployment/Configuring-OpenIddict#production-environment) documentation for more information.

### Solution structure

This is a layered monolith application that consists of the following applications:

* `angular`: Angular application.
* `SmartPantry.DbMigrator`: A console application which applies the migrations and also seeds the initial data. It is useful on development as well as on production environment.
* `SmartPantry.HttpApi.Host`: ASP.NET Core API application that is used to expose the APIs to the clients.

#### Test Projects

The `test` folder contains the following test projects:

* `SmartPantry.Application.Tests`: Application layer tests.
* `SmartPantry.Domain.Tests`: Domain layer tests.
* `SmartPantry.EntityFrameworkCore.Tests`: Entity Framework Core integration tests.



## Deploying the application

Deploying an ABP application follows the same process as deploying any .NET or ASP.NET Core application. However, there are important considerations to keep in mind. For detailed guidance, refer to ABP's [deployment documentation](https://abp.io/docs/latest/Deployment/Index).

### Additional resources


#### Internal Resources

You can find detailed setup and configuration guide(s) for your solution below:

* [Angular](./angular/README.md)

#### External Resources
You can see the following resources to learn more about your solution and the ABP Framework:

* [Web Application Development Tutorial](https://abp.io/docs/latest/tutorials/book-store/part-1)
* [Application Startup Template](https://abp.io/docs/latest/startup-templates/application/index)

## TP 10 - Mi despensa (RF-11)

### Listado
- El listado de ítems de la despensa se consulta de forma paginada mediante `ListService` (`hookToQuery`) contra `GET /api/app/item-despensa` (`skipCount`, `maxResultCount`, `sorting` e `incluirConsumidos`).

### Criterio de fechas y zona horaria (vs. worker TP 08)
- `PantryExpirationProcessingService` (invocado por `PantryExpirationWorker`) calcula la fecha de referencia con `_clock.Now.Date` (criterio local según `IClock`).
- En `PantryComponent` (Angular), las fechas de vencimiento se muestran aplicando la configuración regional de la aplicación (`date: 'shortDate'`) y, al editar, se toma el valor de fecha `YYYY-MM-DD`.
- Por lo tanto, el criterio de fecha coincide con el aplicado por el worker en el TP 08 (criterio local, sin conversión a UTC).

### Ítems consumidos (regla de negocio 6)
- Los ítems marcados como consumidos no se eliminan automáticamente; se conservan en el historial y se muestran de forma diferenciada al activar `Incluir consumidos`.
### Manejo de errores

- En el frontend (`PantryComponent`), las operaciones con `ItemDespensaService` manejan fallos con `catchError(() => EMPTY)` para evitar que el flujo emita valores que pisen el estado de error o de carga, actualizando las señales de error (`hasError` / `editError`), mostrando mensajes localizados con opción de reintentar y desactivando el estado de carga.
- En el backend (`ItemDespensaAppService`), `GetListAsync` filtra los registros por el usuario autenticado (`PropietarioId == CurrentUser.GetId()`), y las operaciones de lectura/modificación/eliminación de un ítem pasan por `GetOwnedItemAsync`, lanzando `EntityNotFoundException` si el ítem no existe o pertenece a otro usuario.