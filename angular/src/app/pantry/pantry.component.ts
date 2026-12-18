import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ListService, LocalizationPipe } from '@abp/ng.core';
import { Confirmation, ConfirmationService } from '@abp/ng.theme.shared';
import { EMPTY, catchError } from 'rxjs';
import { ItemDespensaService } from '../proxy/despensa';
import type {
  GetItemDespensaListDto,
  ItemDespensaDto,
} from '../proxy/despensa';

@Component({
  selector: 'app-pantry',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LocalizationPipe],
  providers: [ListService],
  templateUrl: './pantry.component.html',
})
export class PantryComponent implements OnInit {
  private readonly itemDespensaService = inject(ItemDespensaService);
  private readonly fb = inject(FormBuilder);
  private readonly confirmation = inject(ConfirmationService);
  readonly list = inject(ListService);

  items = signal<ItemDespensaDto[]>([]);
  totalCount = signal<number>(0);
  loading = signal<boolean>(true);
  hasError = signal<boolean>(false);
  includeConsumed = signal<boolean>(false);
  editingId = signal<string | null>(null);
  saving = signal<boolean>(false);
  editError = signal<string | null>(null);

  editForm = this.fb.group({
    cantidad: this.fb.control<number>(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    unidad: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.maxLength(50)],
    }),
    fechaVencimiento: this.fb.control<string | null>(null),
  });

  ngOnInit(): void {
    this.hookToList();
  }

  private hookToList(): void {
    this.loading.set(true);
    this.hasError.set(false);

    const queryCreator = (query: { skipCount?: number; maxResultCount?: number; sorting?: string }) => {
      this.loading.set(true);
      const input: GetItemDespensaListDto = {
        incluirConsumidos: this.includeConsumed(),
        skipCount: query.skipCount ?? 0,
        maxResultCount: query.maxResultCount ?? 10,
        sorting: query.sorting,
      };
      return this.itemDespensaService.getList(input).pipe(
        catchError(() => {
          this.items.set([]);
          this.totalCount.set(0);
          this.hasError.set(true);
          this.loading.set(false);
          return EMPTY;
        })
      );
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

  isConsumed(estado?: string | null): boolean {
    const normalized = (estado ?? '').trim().toLowerCase();
    return normalized === 'consumido' || normalized === 'consumed';
  }

  getStatusLocalizationKey(estado?: string | null): string {
    const normalized = (estado ?? '').trim().toLowerCase();
    if (normalized === 'activo' || normalized === 'active') {
      return '::Pantry:StatusActive';
    }
    if (normalized === 'consumido' || normalized === 'consumed') {
      return '::Pantry:StatusConsumed';
    }
    return '::Pantry:NotAvailable';
  }

  startEdit(item: ItemDespensaDto): void {
    this.editError.set(null);
    this.editingId.set(item.id ?? null);
    this.editForm.reset({
      cantidad: item.cantidad ?? 0,
      unidad: item.unidad ?? '',
      fechaVencimiento: item.fechaVencimiento ? item.fechaVencimiento.slice(0, 10) : null,
    });
  }

  cancelEdit(): void {
    this.editError.set(null);
    this.editingId.set(null);
  }

  saveEdit(id?: string): void {
    if (!id || this.saving()) return;

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const raw = this.editForm.getRawValue();
    if (raw.fechaVencimiento && Number.isNaN(Date.parse(raw.fechaVencimiento))) {
      this.editForm.controls.fechaVencimiento.setErrors({ invalidDate: true });
      this.editForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.editError.set(null);

    this.itemDespensaService
      .update(id, {
        cantidad: raw.cantidad,
        unidad: raw.unidad.trim().length > 0 ? raw.unidad.trim() : null,
        fechaVencimiento: raw.fechaVencimiento || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.editingId.set(null);
          this.loadItems();
        },
        error: err => {
          this.saving.set(false);
          this.editError.set(
            err?.error?.error?.message || '::Pantry:ErrorSaving'
          );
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

    this.confirmation
      .warn('::Pantry:DeleteConfirmationMessage', '::Pantry:DeleteConfirmationTitle')
      .subscribe(status => {
        if (status !== Confirmation.Status.confirm) {
          return;
        }

        this.itemDespensaService.delete(id).subscribe({
          next: () => this.loadItems(),
          error: () => this.hasError.set(true),
        });
      });
  }
}
