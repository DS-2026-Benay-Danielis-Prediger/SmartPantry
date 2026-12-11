import type { EntityDto, PagedAndSortedResultRequestDto } from '@abp/ng.core';

export interface GetItemDespensaListDto extends PagedAndSortedResultRequestDto {
  incluirConsumidos?: boolean | null;
}

export interface ItemDespensaDto extends EntityDto<string> {
  propietarioId?: string;
  productoId?: string;
  nombreProducto?: string;
  estado?: string;
  fechaVencimiento?: string | null;
  cantidad?: number | null;
  unidad?: string | null;
}

export interface UpdateItemDespensaDto {
  cantidad?: number | null;
  unidad?: string | null;
  fechaVencimiento?: string | null;
}
