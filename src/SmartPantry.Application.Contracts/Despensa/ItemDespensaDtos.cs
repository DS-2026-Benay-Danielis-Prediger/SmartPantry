using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace SmartPantry.Despensa;

public class ItemDespensaDto : EntityDto<Guid>
{
    public Guid PropietarioId { get; set; }
    public Guid ProductoId { get; set; }
    public string NombreProducto { get; set; } = string.Empty;
    public string Estado { get; set; } = string.Empty;
    public DateTime? FechaVencimiento { get; set; }
    public float? Cantidad { get; set; }
    public string? Unidad { get; set; }
}

public class GetItemDespensaListDto : PagedAndSortedResultRequestDto
{
    public bool? IncluirConsumidos { get; set; } = true;
}

public class UpdateItemDespensaDto
{
    [Range(0, double.MaxValue, ErrorMessage = "La cantidad no puede ser negativa.")]
    public float? Cantidad { get; set; }

    [StringLength(50, ErrorMessage = "La unidad no puede superar los 50 caracteres.")]
    public string? Unidad { get; set; }

    public DateTime? FechaVencimiento { get; set; }
}