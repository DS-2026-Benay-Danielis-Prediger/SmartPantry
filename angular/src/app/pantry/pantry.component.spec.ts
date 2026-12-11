import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { Subject, of, throwError } from 'rxjs';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalizationService } from '@abp/ng.core';
import { Confirmation, ConfirmationService } from '@abp/ng.theme.shared';
import { PantryComponent } from './pantry.component';
import { ItemDespensaService } from '../proxy/despensa';
import type { ItemDespensaDto } from '../proxy/despensa';

describe('PantryComponent', () => {
  let component: PantryComponent;
  let fixture: ComponentFixture<PantryComponent>;

  const mockItems: ItemDespensaDto[] = [
    {
      id: '1',
      nombreProducto: 'Leche',
      cantidad: 2,
      unidad: 'litros',
      fechaVencimiento: '2026-12-20T00:00:00',
      estado: 'Disponible',
    },
  ];

  const itemDespensaServiceMock = {
    getList: vi.fn(),
    update: vi.fn(),
    marcarComoConsumido: vi.fn(),
    delete: vi.fn(),
  };

  const confirmationServiceMock = {
    warn: vi.fn(),
  };

  beforeAll(() => {
    TestBed.resetTestEnvironment();
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  });

  beforeEach(async () => {
    vi.clearAllMocks();

    itemDespensaServiceMock.getList.mockReturnValue(
      of({ items: mockItems, totalCount: mockItems.length })
    );
    itemDespensaServiceMock.update.mockReturnValue(of(mockItems[0]));
    itemDespensaServiceMock.marcarComoConsumido.mockReturnValue(of(void 0));
    itemDespensaServiceMock.delete.mockReturnValue(of(void 0));
    confirmationServiceMock.warn.mockReturnValue(of(Confirmation.Status.confirm));

    await TestBed.configureTestingModule({
      imports: [PantryComponent],
      providers: [
        { provide: ItemDespensaService, useValue: itemDespensaServiceMock },
        { provide: ConfirmationService, useValue: confirmationServiceMock },
        {
          provide: LocalizationService,
          useValue: { instant: (key: string) => key },
        },
      ],
    })
      .overrideComponent(PantryComponent, {
        set: { template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(PantryComponent);
    component = fixture.componentInstance;
  });

  it('debe mostrar el estado de carga mientras la petición está pendiente', () => {
    const pending$ = new Subject<{ items: ItemDespensaDto[]; totalCount: number }>();
    itemDespensaServiceMock.getList.mockReturnValue(pending$.asObservable());

    fixture.detectChanges();
    component.loadItems();
    fixture.detectChanges();

    expect(component.loading()).toBe(true);
  });

it('debe mostrar el estado de error cuando falla la carga', async () => {
  vi.useFakeTimers();
  itemDespensaServiceMock.getList.mockReturnValue(
    throwError(() => new Error('Error de red'))
  );

  try {
    fixture.detectChanges();
    component.loadItems();
    await vi.advanceTimersByTimeAsync(300);
    fixture.detectChanges();

    expect(component.hasError()).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
  it('debe mostrar el estado de lista vacía cuando no hay ítems', async () => {
    vi.useFakeTimers();
    itemDespensaServiceMock.getList.mockReturnValue(of({ items: [], totalCount: 0 }));

    fixture.detectChanges();
    component.loadItems();
    await vi.advanceTimersByTimeAsync(300);
    fixture.detectChanges();

    expect(component.items().length).toBe(0);
    vi.useRealTimers();
  });

  it('debe mostrar los resultados cuando hay ítems en la despensa', async () => {
    vi.useFakeTimers();
    itemDespensaServiceMock.getList.mockReturnValue(
      of({ items: mockItems, totalCount: mockItems.length })
    );

    fixture.detectChanges();
    component.loadItems();
    await vi.advanceTimersByTimeAsync(300);
    fixture.detectChanges();

    expect(component.items().length).toBe(1);
    expect(component.items()[0].nombreProducto).toBe('Leche');
    vi.useRealTimers();
  });
  it('no debe llamar a update cuando la edición tiene datos inválidos', () => {
    fixture.detectChanges();
    component.startEdit(mockItems[0]);
    component.editForm.controls.cantidad.setValue(-5);
    fixture.detectChanges();

    component.saveEdit('1');
    fixture.detectChanges();

    expect(itemDespensaServiceMock.update).not.toHaveBeenCalled();
    expect(component.editForm.invalid).toBe(true);
  });

  it('debe pedir confirmación y no llamar a delete si el usuario cancela', () => {
    confirmationServiceMock.warn.mockReturnValue(of(Confirmation.Status.reject));
    fixture.detectChanges();

    component.deleteItem('1');

    expect(confirmationServiceMock.warn).toHaveBeenCalled();
    expect(itemDespensaServiceMock.delete).not.toHaveBeenCalled();
  });

  it('debe llamar a delete cuando el usuario confirma la eliminación', () => {
    confirmationServiceMock.warn.mockReturnValue(of(Confirmation.Status.confirm));
    fixture.detectChanges();

    component.deleteItem('1');

    expect(confirmationServiceMock.warn).toHaveBeenCalled();
    expect(itemDespensaServiceMock.delete).toHaveBeenCalledWith('1');
  });
});