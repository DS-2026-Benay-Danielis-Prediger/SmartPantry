using System;
using Volo.Abp.Domain.Entities.Auditing;

namespace SmartPantry.Despensa;

public class ItemDespensa : FullAuditedAggregateRoot<Guid>
{
    public Guid PropietarioId { get; set; }
    public Guid ProductoId { get; set; }
    public string Estado { get; set; } = "Activo";
    public DateTime? FechaVencimiento { get; set; }
    public float? Cantidad { get; set; }
    public string? Unidad { get; set; }
}