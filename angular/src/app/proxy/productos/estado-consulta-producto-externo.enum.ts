import { mapEnumToOptions } from '@abp/ng.core';

export enum EstadoConsultaProductoExterno {
  Encontrado = 0,
  NoEncontrado = 1,
  LimiteSolicitudesExcedido = 2,
  ServicioNoDisponible = 3,
}

export const estadoConsultaProductoExternoOptions = mapEnumToOptions(EstadoConsultaProductoExterno);
