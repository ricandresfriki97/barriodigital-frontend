import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { EventoFallido, RegistroAuditoria } from '../../core/models';
import { ToastService, mensajeError } from '../../core/toast.service';

@Component({
  selector: 'app-audit',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './audit.html',
})
export class Audit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  protected readonly registros = signal<RegistroAuditoria[]>([]);
  protected readonly fallidos = signal<EventoFallido[]>([]);
  protected readonly cargando = signal(true);

  constructor() { this.cargar(); }

  protected cargar(tramite?: string): void {
    this.cargando.set(true);
    forkJoin({ a: this.api.auditoria(50, tramite), f: this.api.fallidos(20) }).subscribe({
      next: ({ a, f }) => { this.registros.set(a); this.fallidos.set(f); this.cargando.set(false); },
      error: (e) => { this.toast.error(mensajeError(e)); this.cargando.set(false); },
    });
  }

  protected buscar(valor: string): void {
    this.cargar(valor.trim() || undefined);
  }

  protected corto(id: string | null): string {
    return id ? id.slice(0, 8) : '—';
  }
}
