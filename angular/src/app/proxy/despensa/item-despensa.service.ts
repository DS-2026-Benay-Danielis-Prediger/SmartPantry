import type { GetItemDespensaListDto, ItemDespensaDto, UpdateItemDespensaDto } from './models';
import { RestService, Rest } from '@abp/ng.core';
import type { PagedResultDto } from '@abp/ng.core';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ItemDespensaService {
  private restService = inject(RestService);
  apiName = 'Default';
  

  delete = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>({
      method: 'DELETE',
      url: `/api/app/item-despensa/${id}`,
    },
    { apiName: this.apiName,...config });
  

  getList = (input: GetItemDespensaListDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<ItemDespensaDto>>({
      method: 'GET',
      headers: { Accept: 'application/json' },
      url: '/api/app/item-despensa',
      params: { incluirConsumidos: input.incluirConsumidos, sorting: input.sorting, skipCount: input.skipCount, maxResultCount: input.maxResultCount },
    },
    { apiName: this.apiName,...config });
  

  marcarComoConsumido = (id: string, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ItemDespensaDto>({
      method: 'POST',
      headers: { Accept: 'application/json' },
      url: `/api/app/item-despensa/${id}/marcar-como-consumido`,
    },
    { apiName: this.apiName,...config });
  

  update = (id: string, input: UpdateItemDespensaDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, ItemDespensaDto>({
      method: 'PUT',
      headers: { Accept: 'application/json' },
      url: `/api/app/item-despensa/${id}`,
      body: input,
    },
    { apiName: this.apiName,...config });
}