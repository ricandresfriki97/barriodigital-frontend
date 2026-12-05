import { EstadoTramite } from './models';

/** Misma máquina de estados que valida el backend (TramiteService): la UI solo ofrece transiciones válidas. */
export const TRANSICIONES: Record<EstadoTramite, EstadoTramite[]> = {
  INGRESADO: ['ADMITIDO', 'RECHAZADO'],
  ADMITIDO: ['EN_GESTION', 'RECHAZADO'],
  EN_GESTION: ['EN_TERRENO', 'RECHAZADO'],
  EN_TERRENO: ['RESUELTO', 'RECHAZADO'],
  RESUELTO: [],
  RECHAZADO: [],
};

export const ESTADOS = Object.keys(TRANSICIONES) as EstadoTramite[];

export const ETIQUETA: Record<EstadoTramite, string> = {
  INGRESADO: 'Ingresado',
  ADMITIDO: 'Admitido',
  EN_GESTION: 'En gestión',
  EN_TERRENO: 'En terreno',
  RESUELTO: 'Resuelto',
  RECHAZADO: 'Rechazado',
};

/** Texto del botón que lleva a cada estado. */
export const ACCION: Record<EstadoTramite, string> = {
  INGRESADO: '',
  ADMITIDO: 'Admitir',
  EN_GESTION: 'Pasar a gestión',
  EN_TERRENO: 'Enviar a terreno',
  RESUELTO: 'Resolver',
  RECHAZADO: 'Rechazar',
};

export function etiquetaEstado(estado: string): string {
  return ETIQUETA[estado as EstadoTramite] ?? estado;
}
