import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { TipoTramite } from '../../core/models';
import { SessionStore } from '../../core/session.store';
import { ToastService, mensajeError } from '../../core/toast.service';

@Component({
  selector: 'app-catalog',
  imports: [ReactiveFormsModule],
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly session = inject(SessionStore);

  protected readonly tipos = signal<TipoTramite[]>([]);
  protected readonly cargando = signal(true);
  protected readonly guardando = signal(false);
  protected readonly editando = signal<TipoTramite | null>(null);

  protected readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(150)]],
    descripcion: [''],
    cupoDiario: [10, [Validators.required, Validators.min(1)]],
  });

  constructor() { this.cargar(); }

  protected cargar(): void {
    this.cargando.set(true);
    this.api.tipos().subscribe({
      next: (lista) => { this.tipos.set(lista); this.cargando.set(false); },
      error: (e) => { this.toast.error(mensajeError(e)); this.cargando.set(false); },
    });
  }

  protected porcentaje(t: TipoTramite): number {
    return t.cupoDiario > 0 ? Math.round((t.cupoDisponible / t.cupoDiario) * 100) : 0;
  }

  protected editar(t: TipoTramite): void {
    this.editando.set(t);
    this.form.setValue({ nombre: t.nombre, descripcion: t.descripcion ?? '', cupoDiario: t.cupoDiario });
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.form.reset({ nombre: '', descripcion: '', cupoDiario: 10 });
  }

  protected guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const body = { nombre: v.nombre.trim(), descripcion: v.descripcion.trim() || undefined, cupoDiario: v.cupoDiario };
    const actual = this.editando();
    this.guardando.set(true);
    const peticion$ = actual ? this.api.actualizarTipo(actual.id, body) : this.api.crearTipo(body);
    peticion$.subscribe({
      next: (t) => {
        this.toast.ok(actual ? `Tipo "${t.nombre}" actualizado.` : `Tipo "${t.nombre}" creado.`);
        this.guardando.set(false);
        this.cancelar();
        this.cargar();
      },
      error: (e) => { this.toast.error(mensajeError(e)); this.guardando.set(false); },
    });
  }

  protected eliminar(t: TipoTramite): void {
    if (!confirm(`¿Eliminar el tipo de trámite "${t.nombre}"?`)) { return; }
    this.api.eliminarTipo(t.id).subscribe({
      next: () => { this.toast.ok(`Tipo "${t.nombre}" eliminado.`); this.cargar(); },
      error: (e) => this.toast.error(mensajeError(e)),
    });
  }
}
