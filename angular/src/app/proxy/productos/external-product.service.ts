import type { ConsultaProductoExternoDto, ProductoExternoResultadoDto } from './models';
import { RestService, Rest } from '@abp/ng.core';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ExternalProductService {
  private restService = inject(RestService);
  apiName = 'Default';
  

  consultarPorCodigo = (input: ConsultaProductoExternoDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ProductoExternoResultadoDto>({
      method: 'POST',
      headers: { Accept: 'application/json' },
      url: '/api/app/external-product/consultar-por-codigo',
      body: input,
    },
    { apiName: this.apiName,...config });
}