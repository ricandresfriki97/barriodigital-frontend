import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { ACCION, ESTADOS, TRANSICIONES, etiquetaEstado } from '../../core/estados';
import { EstadoTramite, TipoTramite, Tramite } from '../../core/models';
import { SessionStore } from '../../core/session.store';
import { ToastService, mensajeError } from '../../core/toast.service';
import { EstadoBadge } from '../../shared/estado-badge';

@Component({
  selector: 'app-requests',
  imports: [ReactiveFormsModule, DatePipe, EstadoBadge],
  templateUrl: './requests.html',
})
export class Requests {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly session = inject(SessionStore);

  protected readonly estados = ESTADOS;
  protected readonly etiqueta = etiquetaEstado;
  protected readonly accion = ACCION;

  protected readonly tipos = signal<TipoTramite[]>([]);
  protected readonly tramites = signal<Tramite[]>([]);
  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly ocupadoId = signal<number | null>(null);
  protected readonly filtroEstado = signal('');
  protected readonly busqueda = signal('');

  protected readonly nombreTipo = computed(() => new Map(this.tipos().map((t) => [t.id, t.nombre])));
  protected readonly visibles = computed(() => {
    const estado = this.filtroEstado();
    const q = this.busqueda().trim().toLowerCase();
    return this.tramites().filter((t) =>
      (!estado || t.estado === estado) &&
      (!q || String(t.id) === q || t.descripcion.toLowerCase().includes(q) || (t.vecinoEmail ?? '').toLowerCase().includes(q)));
  });

  protected readonly form = this.fb.group({
    tipoTramiteId: [0, [Validators.required, Validators.min(1)]],
    descripcion: ['', [Validators.required, Validators.maxLength(1000)]],
    direccion: [''],
    emailNotificacion: ['', [Validators.email]],
    telefonoNotificacion: [''],
  });

  constructor() {
    const email = this.session.me()?.email;
    if (email) { this.form.patchValue({ emailNotificacion: email }); }
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    const lista$ = this.session.isGestor() ? this.api.tramitesTodos() : this.api.tramitesPropios();
    forkJoin({ tipos: this.api.tipos(), tramites: lista$ }).subscribe({
      next: ({ tipos, tramites }) => {
        this.tipos.set(tipos);
        this.tramites.set([...tramites].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: (e) => { this.toast.error(mensajeError(e)); this.cargando.set(false); },
    });
  }

  protected crear(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.enviando.set(true);
    this.api.crearTramite({
      tipoTramiteId: v.tipoTramiteId,
      descripcion: v.descripcion.trim(),
      direccion: v.direccion.trim() || undefined,
      emailNotificacion: v.emailNotificacion.trim() || undefined,
      telefonoNotificacion: v.telefonoNotificacion.trim() || undefined,
    }).subscribe({
      next: (t) => {
        this.toast.ok(`Trámite #${t.id} ingresado. Se publicó el evento en Kafka.`);
        this.form.patchValue({ tipoTramiteId: 0, descripcion: '', direccion: '' });
        this.form.markAsUntouched();
        this.enviando.set(false);
        this.cargar();
      },
      error: (e) => { this.toast.error(mensajeError(e)); this.enviando.set(false); },
    });
  }

  protected siguientes(t: Tramite): EstadoTramite[] {
    return TRANSICIONES[t.estado];
  }

  protected cambiar(t: Tramite, nuevo: EstadoTramite): void {
    if (nuevo === 'RECHAZADO' && !confirm(`¿Rechazar el trámite #${t.id}? Esta acción no se puede deshacer.`)) { return; }
    this.ocupadoId.set(t.id);
    this.api.cambiarEstado(t.id, nuevo).subscribe({
      next: (u) => {
        this.tramites.update((lista) => lista.map((x) => (x.id === u.id ? u : x)));
        this.toast.ok(`Trámite #${u.id}: ${etiquetaEstado(u.estado)}`);
        this.ocupadoId.set(null);
        if (nuevo === 'ADMITIDO') { this.api.tipos().subscribe((ts) => this.tipos.set(ts)); } // el cupo diario bajó
      },
      error: (e) => { this.toast.error(mensajeError(e)); this.ocupadoId.set(null); },
    });
  }
}
