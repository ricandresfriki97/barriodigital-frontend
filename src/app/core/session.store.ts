import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Me } from './models';

/**
 * Sesión de la aplicación. Los roles NO se leen del token en el navegador: los entrega el BFF en GET /api/me
 * (ya validados: firma, emisor, audiencia y vigencia del JWT). Así la UI y el backend siempre coinciden.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly api = inject(ApiService);

  readonly me = signal<Me | null>(null);
  readonly roles = computed(() => this.me()?.roles ?? []);
  readonly isAdmin = computed(() => this.roles().includes('ROLE_ADMIN'));
  readonly isFuncionario = computed(() => this.roles().includes('ROLE_FUNCIONARIO'));
  readonly isVecino = computed(() => this.roles().includes('ROLE_VECINO'));
  /** Administrador o funcionario: gestionan todos los trámites. */
  readonly isGestor = computed(() => this.isAdmin() || this.isFuncionario());
  readonly rolPrincipal = computed(() =>
    this.isAdmin() ? 'Administrador' : this.isFuncionario() ? 'Funcionario' : this.isVecino() ? 'Vecino' : 'Sin rol asignado');

  ensureLoaded(): Observable<Me> {
    const actual = this.me();
    return actual ? of(actual) : this.api.me().pipe(tap((m) => this.me.set(m)));
  }

  clear(): void {
    this.me.set(null);
  }
}
