import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, forkJoin, switchMap, timer } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { ESTADOS } from '../../core/estados';
import { EventoNegocio, Kpis, Tramite } from '../../core/models';
import { SessionStore } from '../../core/session.store';
import { EstadoBadge } from '../../shared/estado-badge';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, RouterLink, EstadoBadge],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly api = inject(ApiService);
  protected readonly session = inject(SessionStore);

  protected readonly cargando = signal(true);
  protected readonly tramites = signal<Tramite[]>([]);
  protected readonly kpis = signal<Kpis | null>(null);
  protected readonly eventos = signal<EventoNegocio[]>([]);
  protected readonly kafkaCaido = signal(false);

  protected readonly conteo = computed(() => {
    const c: Record<string, number> = {};
    for (const e of ESTADOS) { c[e] = 0; }
    for (const t of this.tramites()) { c[t.estado] = (c[t.estado] ?? 0) + 1; }
    return c;
  });
  protected readonly pendientes = computed(() => this.tramites().filter((t) => t.estado === 'INGRESADO'));
  protected readonly enProceso = computed(() => {
    const c = this.conteo();
    return c['ADMITIDO'] + c['EN_GESTION'] + c['EN_TERRENO'];
  });
  protected readonly ultimos = computed(() =>
    [...this.tramites()].sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion)).slice(0, 5));
  protected readonly barras = computed(() => {
    const porEstado = this.kpis()?.eventosPorEstado ?? {};
    const max = Math.max(1, ...ESTADOS.map((e) => porEstado[e] ?? 0));
    return ESTADOS.map((e) => ({ estado: e, n: porEstado[e] ?? 0, pct: ((porEstado[e] ?? 0) / max) * 100 }));
  });

  constructor() {
    const origen$ = this.session.isGestor() ? this.api.tramitesTodos() : this.api.tramitesPropios();
    origen$.subscribe({
      next: (lista) => { this.tramites.set(lista); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });

    // Reportería alimentada por Kafka: se refresca sola cada 8 s para ver el flujo de eventos en vivo.
    if (this.session.isGestor()) {
      timer(0, 8000).pipe(
        switchMap(() =>
          forkJoin({ k: this.api.kpis(), e: this.api.eventos(8) }).pipe(
            catchError(() => { this.kafkaCaido.set(true); return EMPTY; }),
          )),
        takeUntilDestroyed(),
      ).subscribe(({ k, e }) => {
        this.kpis.set(k);
        this.eventos.set(e);
        this.kafkaCaido.set(false);
      });
    }
  }
}
