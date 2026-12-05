export type EstadoTramite = 'INGRESADO' | 'ADMITIDO' | 'EN_GESTION' | 'EN_TERRENO' | 'RESUELTO' | 'RECHAZADO';

export interface Me {
  sub: string;
  name: string;
  email: string | null;
  roles: string[];
}

export interface Tramite {
  id: number;
  tipoTramiteId: number;
  vecinoSub: string;
  vecinoEmail: string | null;
  vecinoTelefono: string | null;
  descripcion: string;
  direccion: string | null;
  estado: EstadoTramite;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface CrearTramite {
  tipoTramiteId: number;
  descripcion: string;
  direccion?: string;
  emailNotificacion?: string;
  telefonoNotificacion?: string;
}

export interface TipoTramite {
  id: number;
  nombre: string;
  descripcion: string | null;
  cupoDiario: number;
  cupoDisponible: number;
}

export interface TipoTramiteInput {
  nombre: string;
  descripcion?: string;
  cupoDiario: number;
}

/** Reportería calculada por el consumidor Kafka (grupo barriodigital-reportes). */
export interface Kpis {
  totalEventos: number;
  tramitesIngresados: number;
  eventosPorEstado: Record<string, number>;
  ingresadosPorTipoTramite: Record<string, number>;
  ultimoEvento: string | null;
  generadoEn: string;
}

export interface EventoNegocio {
  eventId: string;
  eventType: string;
  occurredAt: string;
  tramiteId: number;
  tipoTramiteId: number | null;
  estado: string;
  estadoAnterior: string | null;
  topic: string;
  kafkaPartition: number;
  kafkaOffset: number;
  recibidoEn: string;
}

/** Bitácora de auditoría (grupo barriodigital-auditoria). */
export interface RegistroAuditoria {
  eventId: string;
  occurredAt: string;
  actor: string;
  actorRoles: string | null;
  action: string;
  entity: string;
  entityId: string;
  correlationId: string | null;
  topic: string;
  kafkaPartition: number;
  kafkaOffset: number;
  recibidoEn: string;
}

export interface EventoFallido {
  id: number;
  topic: string;
  kafkaPartition: number;
  kafkaOffset: number;
  payload: string | null;
  error: string | null;
  fecha: string;
}
