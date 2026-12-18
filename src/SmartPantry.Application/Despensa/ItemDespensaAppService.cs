using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using SmartPantry.Productos; // Ajustá este namespace si tu entidad Producto está en otro lado
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace SmartPantry.Despensa;

[Authorize]
public class ItemDespensaAppService : ApplicationService
{
    private readonly IRepository<ItemDespensa, Guid> _itemDespensaRepository;
    private readonly IRepository<Producto, Guid> _productoRepository;

    public ItemDespensaAppService(
        IRepository<ItemDespensa, Guid> itemDespensaRepository,
        IRepository<Producto, Guid> productoRepository)
    {
        _itemDespensaRepository = itemDespensaRepository;
        _productoRepository = productoRepository;
    }

    public async Task<PagedResultDto<ItemDespensaDto>> GetListAsync(GetItemDespensaListDto input)
    {
        var userId = CurrentUser.GetId();

        var queryable = await _itemDespensaRepository.GetQueryableAsync();
        queryable = queryable.Where(x => x.PropietarioId == userId);

        if (input.IncluirConsumidos == false)
        {
            queryable = queryable.Where(x => x.Estado != "Consumido");
        }

        var totalCount = await AsyncExecuter.CountAsync(queryable);

        var items = await AsyncExecuter.ToListAsync(
            queryable
                .OrderBy(x => x.FechaVencimiento)
                .Skip(input.SkipCount)
                .Take(input.MaxResultCount)
        );

        var productoIds = items.Select(x => x.ProductoId).Distinct().ToList();
        var productos = await _productoRepository.GetListAsync(p => productoIds.Contains(p.Id));
        var mapaProductos = productos.ToDictionary(p => p.Id, p => p.Nombre); // Cambiá p.Nombre si el campo se llama distinto

        var dtos = items.Select(item => new ItemDespensaDto
        {
            Id = item.Id,
            PropietarioId = item.PropietarioId,
            ProductoId = item.ProductoId,
            NombreProducto = mapaProductos.TryGetValue(item.ProductoId, out var nombre) ? nombre : string.Empty,
            Estado = item.Estado,
            FechaVencimiento = item.FechaVencimiento,
            Cantidad = item.Cantidad,
            Unidad = item.Unidad
        }).ToList();

        return new PagedResultDto<ItemDespensaDto>(totalCount, dtos);
    }

    public async Task<ItemDespensaDto> UpdateAsync(Guid id, UpdateItemDespensaDto input)
    {
        var item = await GetOwnedItemAsync(id);

        item.Cantidad = input.Cantidad;
        item.Unidad = input.Unidad;
        item.FechaVencimiento = input.FechaVencimiento;

        await _itemDespensaRepository.UpdateAsync(item, autoSave: true);

        var producto = await _productoRepository.FindAsync(item.ProductoId);

        return new ItemDespensaDto
        {
            Id = item.Id,
            PropietarioId = item.PropietarioId,
            ProductoId = item.ProductoId,
            NombreProducto = producto?.Nombre ?? string.Empty,
            Estado = item.Estado,
            FechaVencimiento = item.FechaVencimiento,
            Cantidad = item.Cantidad,
            Unidad = item.Unidad
        };
    }

    public async Task<ItemDespensaDto> MarcarComoConsumidoAsync(Guid id)
    {
        var item = await GetOwnedItemAsync(id);

        item.Estado = "Consumido";
        await _itemDespensaRepository.UpdateAsync(item, autoSave: true);

        var producto = await _productoRepository.FindAsync(item.ProductoId);

        return new ItemDespensaDto
        {
            Id = item.Id,
            PropietarioId = item.PropietarioId,
            ProductoId = item.ProductoId,
            NombreProducto = producto?.Nombre ?? string.Empty,
            Estado = item.Estado,
            FechaVencimiento = item.FechaVencimiento,
            Cantidad = item.Cantidad,
            Unidad = item.Unidad
        };
    }

    public async Task DeleteAsync(Guid id)
    {
        var item = await GetOwnedItemAsync(id);
        await _itemDespensaRepository.DeleteAsync(item, autoSave: true);
    }

    private async Task<ItemDespensa> GetOwnedItemAsync(Guid id)
    {
        var item = await _itemDespensaRepository.FindAsync(id);
        if (item == null || item.PropietarioId != CurrentUser.GetId())
        {
            throw new EntityNotFoundException(typeof(ItemDespensa), id);
        }

        return item;
    }
}