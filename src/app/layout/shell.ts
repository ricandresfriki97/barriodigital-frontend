import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { SessionStore } from '../core/session.store';
import { DEMO, fijarRolDemo } from '../demo/demo';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-mark">B</span>
          <div><strong>BarrioDigital</strong><small>Trámites municipales</small></div>
        </div>
        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active">Resumen</a>
          <a routerLink="/requests" routerLinkActive="active">Trámites</a>
          @if (session.isGestor()) {
            <a routerLink="/catalog" routerLinkActive="active">Catálogo y cupos</a>
          }
          @if (session.isAdmin()) {
            <a routerLink="/audit" routerLinkActive="active">Auditoría</a>
          }
        </nav>
        <div class="sidebar-foot">
          <div class="user">
            <span class="avatar">{{ iniciales() }}</span>
            <div><strong>{{ session.me()?.name }}</strong><small>{{ session.rolPrincipal() }}@if (demo) { · demo }</small></div>
          </div>
          <button class="btn ghost light" type="button" (click)="salir()">Cerrar sesión</button>
        </div>
      </aside>
      <main class="main"><router-outlet /></main>
    </div>`,
})
export class Shell {
  protected readonly session = inject(SessionStore);
  protected readonly demo = DEMO;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly iniciales = computed(() => {
    const nombre = (this.session.me()?.name ?? '?').replace(/@.*/, '');
    const partes = nombre.split(/[\s._-]+/).filter(Boolean);
    return ((partes[0]?.[0] ?? '?') + (partes[1]?.[0] ?? '')).toUpperCase();
  });

  protected salir(): void {
    this.session.clear();
    if (DEMO) {
      fijarRolDemo(null);
      this.router.navigateByUrl('/login');
      return;
    }
    this.auth.logout();
  }
}
