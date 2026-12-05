import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { apiBaseUrl } from '../demo/demo';
import {
  CrearTramite, EstadoTramite, EventoFallido, EventoNegocio, Kpis, Me,
  RegistroAuditoria, TipoTramite, TipoTramiteInput, Tramite,
} from './models';

/**
 * Único punto de acceso al backend, siempre a través del API Manager (Azure API Management).
 * El JWT NO se agrega aquí: lo hace authInterceptor (ver auth/auth.interceptor.ts).
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  /** Se evalúa en cada llamada: la URL del backend se puede cambiar en /login sin recompilar. */
  private get base(): string { return `${apiBaseUrl()}/api`; }

  /** Un correlationId por operación: viaja hasta Kafka (eventos y auditoría) para rastrear la acción de punta a punta. */
  private correlacion(): { headers: HttpHeaders } {
    return { headers: new HttpHeaders({ 'X-Correlation-Id': crypto.randomUUID() }) };
  }

  me() { return this.http.get<Me>(`${this.base}/me`); }

  // ---- Trámites ----
  tramitesPropios() { return this.http.get<Tramite[]>(`${this.base}/requests/mine`); }
  tramitesTodos() { return this.http.get<Tramite[]>(`${this.base}/requests`); }
  crearTramite(body: CrearTramite) {
    return this.http.post<Tramite>(`${this.base}/requests`, body, this.correlacion());
  }
  cambiarEstado(id: number, nuevoEstado: EstadoTramite) {
    return this.http.patch<Tramite>(`${this.base}/requests/${id}/estado`, { nuevoEstado }, this.correlacion());
  }

  // ---- Catálogo ----
  tipos() { return this.http.get<TipoTramite[]>(`${this.base}/catalog`); }
  crearTipo(body: TipoTramiteInput) { return this.http.post<TipoTramite>(`${this.base}/catalog`, body); }
  actualizarTipo(id: number, body: TipoTramiteInput) { return this.http.put<TipoTramite>(`${this.base}/catalog/${id}`, body); }
  eliminarTipo(id: number) { return this.http.delete<void>(`${this.base}/catalog/${id}`); }

  // ---- Reportería y auditoría (alimentadas por Kafka) ----
  kpis() { return this.http.get<Kpis>(`${this.base}/reports/kpis`); }
  eventos(limit = 10) {
    return this.http.get<EventoNegocio[]>(`${this.base}/reports/events`, { params: new HttpParams().set('limit', limit) });
  }
  auditoria(limit = 50, entityId?: string) {
    let params = new HttpParams().set('limit', limit);
    if (entityId) { params = params.set('entityId', entityId); }
    return this.http.get<RegistroAuditoria[]>(`${this.base}/audit`, { params });
  }
  fallidos(limit = 50) {
    return this.http.get<EventoFallido[]>(`${this.base}/audit/failed`, { params: new HttpParams().set('limit', limit) });
  }
}
