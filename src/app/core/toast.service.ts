import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  tipo: 'ok' | 'error' | 'info';
  texto: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly items = signal<Toast[]>([]);
  private contador = 0;

  ok(texto: string) { this.agregar('ok', texto); }
  info(texto: string) { this.agregar('info', texto); }
  error(texto: string) { this.agregar('error', texto); }

  cerrar(id: number) {
    this.items.update((lista) => lista.filter((t) => t.id !== id));
  }

  private agregar(tipo: Toast['tipo'], texto: string) {
    const id = ++this.contador;
    this.items.update((lista) => [...lista, { id, tipo, texto }]);
    setTimeout(() => this.cerrar(id), tipo === 'error' ? 8000 : 4000);
  }
}

/** Convierte un error HTTP en un mensaje claro (usa el "message" que devuelven los microservicios). */
export function mensajeError(e: unknown): string {
  const err = e as HttpErrorResponse;
  if (err?.status === 0) return 'Sin conexión con el backend (revisa que esté encendido, la URL y el CORS).';
  const msg = err?.error?.message;
  if (typeof msg === 'string' && msg.length > 0) return msg;
  if (err?.status === 401) return 'Sesión no válida (401). Vuelve a iniciar sesión.';
  if (err?.status === 403) return 'No tienes permiso para realizar esta acción (403).';
  return `Error ${err?.status ?? ''} al comunicarse con el servidor.`;
}
