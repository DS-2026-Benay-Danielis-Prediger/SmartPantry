import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ABP, ListService, LocalizationPipe } from '@abp/ng.core';
import { ItemDespensaService } from '../proxy/despensa';
import type {
  GetItemDespensaListDto,
  ItemDespensaDto,
  UpdateItemDespensaDto,
} from '../proxy/despensa';

@Component({
  selector: 'app-pantry',
  standalone: true,
  imports: [CommonModule, FormsModule, LocalizationPipe],
  providers: [ListService],
  templateUrl: './pantry.component.html',
})
export class PantryComponent implements OnInit {
  private readonly itemDespensaService = inject(ItemDespensaService);
  readonly list = inject(ListService);

  items = signal<ItemDespensaDto[]>([]);
  totalCount = signal<number>(0);
  loading = signal<boolean>(false);
  hasError = signal<boolean>(false);
  includeConsumed = signal<boolean>(false);
  editingId = signal<string | null>(null);

  editForm: UpdateItemDespensaDto = {
    cantidad: 1,
    unidad: '',
    fechaVencimiento: null,
  };

  ngOnInit(): void {
    this.hookToList();
  }

  private hookToList(): void {
    const queryCreator = (query: { skipCount?: number; maxResultCount?: number; sorting?: string }) => {
      const input: GetItemDespensaListDto = {
        incluirConsumidos: this.includeConsumed(),
        skipCount: query.skipCount ?? 0,
        maxResultCount: query.maxResultCount ?? 10,
        sorting: query.sorting,
      };
      return this.itemDespensaService.getList(input);
    };

    this.list.hookToQuery(queryCreator).subscribe({
      next: res => {
        this.items.set(res.items ?? []);
        this.totalCount.set(res.totalCount ?? 0);
        this.hasError.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.loading.set(false);
      },
    });
  }

  loadItems(): void {
    this.loading.set(true);
    this.hasError.set(false);
    this.list.get();
  }

  retry(): void {
    this.loadItems();
  }

  toggleConsumed(): void {
    this.includeConsumed.set(!this.includeConsumed());
    this.loadItems();
  }

  hasQuantity(item: ItemDespensaDto): boolean {
    return item.cantidad !== null && item.cantidad !== undefined;
  }

  hasUnit(item: ItemDespensaDto): boolean {
    return Boolean(item.unidad && item.unidad.trim().length > 0);
  }

  startEdit(item: ItemDespensaDto): void {
    this.editingId.set(item.id ?? null);
    this.editForm = {
      cantidad: item.cantidad ?? 1,
      unidad: item.unidad ?? '',
      fechaVencimiento: item.fechaVencimiento ? item.fechaVencimiento.slice(0, 10) : null,
    };
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id?: string): void {
    if (!id) return;
    this.itemDespensaService.update(id, this.editForm).subscribe({
      next: () => {
        this.editingId.set(null);
        this.loadItems();
      },
      error: () => {
        this.hasError.set(true);
      },
    });
  }

  markAsConsumed(id?: string): void {
    if (!id) return;
    this.itemDespensaService.marcarComoConsumido(id).subscribe({
      next: () => this.loadItems(),
      error: () => this.hasError.set(true),
    });
  }

  deleteItem(id?: string): void {
    if (!id) return;
    this.itemDespensaService.delete(id).subscribe({
      next: () => this.loadItems(),
      error: () => this.hasError.set(true),
    });
  }
}