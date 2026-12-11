import type { EntityDto } from '@abp/ng.core';
import type { EstadoConsultaProductoExterno } from './estado-consulta-producto-externo.enum';

export interface ConsultaProductoExternoDto {
  codigoBarras: string;
}

export interface CreateUpdateProductoDto {
  codigoBarras: string;
  nombre: string;
  marca: string;
  ingredientes?: string[];
  alergenos?: string[];
}

export interface ProductoDto extends EntityDto<string> {
  codigoBarras?: string;
  nombre?: string;
  marca?: string;
  ingredientes?: string[];
  alergenos?: string[];
  activo?: boolean;
}

export interface ProductoExternoResultadoDto {
  estado?: EstadoConsultaProductoExterno;
  codigoBarras?: string | null;
  nombre?: string | null;
  marca?: string | null;
  imagenUrl?: string | null;
  ingredientes?: string[] | null;
  alergenos?: string[] | null;
  mensajeError?: string | null;
}
