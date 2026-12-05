import { Component, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, configuracionPendiente } from '../../auth/auth.service';
import { SessionStore } from '../../core/session.store';
import { DEMO, RolDemo, apiBaseUrl, fijarApiBaseUrl, fijarRolDemo, rolDemo } from '../../demo/demo';

interface OpcionRol { rol: RolDemo; titulo: string; detalle: string; }

@Component({
  selector: 'app-login',
  template: `
    <div class="login-wrap">
      <section class="login-card">
        <div class="brand dark">
          <span class="brand-mark">B</span>
          <div><strong>BarrioDigital</strong><small class="muted">Trámites municipales en línea</small></div>
        </div>

        @if (demo) {
          <h1>Elige un rol para ingresar</h1>
          <p class="muted">Modo demostración: el rol viaja al backend en cada solicitud y el BFF aplica los mismos permisos que con Entra ID.</p>

          @if (error() === 'api') {
            <div class="alert danger">
              <strong>El backend no responde en <code>{{ urlActual() || 'el proxy de ng serve (→ localhost:8090)' }}</code>.</strong>
              Revisa que <code>docker compose up -d</code> esté corriendo, que el <code>.env</code> tenga
              <code>DEMO_MODE=true</code> y que esta página esté en <code>CORS_ALLOWED_ORIGINS</code>.
            </div>
          }

          <div class="role-list">
            @for (o of opciones; track o.rol) {
              <button class="role-option" type="button" (click)="entrarComo(o.rol)">
                <strong>{{ o.titulo }}</strong>
                <small>{{ o.detalle }}</small>
              </button>
            }
          </div>

          <details class="backend-url" [open]="error() === 'api'">
            <summary>Dirección del backend</summary>
            <div class="field">
              <label for="api">URL del BFF (sin "/" al final)</label>
              <input id="api" #api [value]="urlActual()" placeholder="vacío = mismo servidor (proxy de ng serve)" />
            </div>
            <button class="btn sm" type="button" (click)="guardarUrl(api.value)">Guardar</button>
          </details>
        } @else {
          <h1>Ingresa a tu cuenta</h1>
          <p class="muted">Inicia sesión con tu cuenta de BarrioDigital (Microsoft Entra ID). Tu rol (Vecino, Funcionario o Administrador) define qué puedes hacer.</p>

          @if (pendiente) {
            <div class="alert warn">
              <strong>Falta configurar la aplicación.</strong> Reemplaza los valores <code>XXXX</code> de
              <code>src/environments/</code> con los datos de tu tenant de Entra y tu API Management (ver README).
            </div>
          }
          @if (error() === 'api') {
            <div class="alert danger">
              <strong>El backend rechazó tu sesión o no responde.</strong>
              Revisa que la VM esté encendida, la URL de API Management en <code>apiBaseUrl</code> y la política validate-jwt.
              <div class="row" style="margin-top:.5rem">
                <button class="btn sm" type="button" (click)="cerrarSesion()">Cerrar sesión y reintentar</button>
              </div>
            </div>
          }
          @if (error() === 'login') {
            <div class="alert danger"><strong>No se pudo completar el inicio de sesión.</strong> Intenta de nuevo.</div>
          }

          <button class="btn primary block" type="button" (click)="ingresar()" [disabled]="pendiente">
            Iniciar sesión
          </button>
          <ul class="login-points">
            <li>OAuth 2.0 / OpenID Connect con Authorization Code + PKCE.</li>
            <li>Entra ID emite un JWT que viaja en cada solicitud; Azure API Management lo valida antes de llegar al backend.</li>
          </ul>
        }
      </section>
    </div>`,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionStore);
  /** ?error=api en la URL (en el constructor los inputs aún no están asignados, por eso se lee de la ruta). */
  private readonly hayError = inject(ActivatedRoute).snapshot.queryParamMap.has('error');

  /** Query param ?error=api (lo envía sessionGuard si el backend rechaza la sesión o no responde). */
  readonly error = input<string>();
  protected readonly demo = DEMO;
  protected readonly pendiente = !DEMO && configuracionPendiente;
  protected readonly urlActual = signal(apiBaseUrl());

  protected readonly opciones: OpcionRol[] = [
    { rol: 'ROLE_VECINO', titulo: 'Vecino', detalle: 'Crea trámites y sigue los suyos.' },
    { rol: 'ROLE_FUNCIONARIO', titulo: 'Funcionario', detalle: 'Gestiona todos los trámites y ve reportes de Kafka.' },
    { rol: 'ROLE_ADMIN', titulo: 'Administrador', detalle: 'Todo lo anterior + catálogo y auditoría (Kafka).' },
  ];

  constructor() {
    if (DEMO) {
      if (rolDemo() && !this.hayError) { this.router.navigateByUrl('/dashboard'); }
      return;
    }
    if (this.pendiente) { return; }
    this.auth.cargar().then((u) => {
      if (u && !this.hayError) { this.router.navigateByUrl('/dashboard'); }
    });
  }

  protected entrarComo(rol: RolDemo): void {
    this.session.clear();
    fijarRolDemo(rol);
    this.router.navigateByUrl('/dashboard');
  }

  protected guardarUrl(url: string): void {
    fijarApiBaseUrl(url);
    this.urlActual.set(apiBaseUrl());
  }

  protected ingresar(): void {
    this.auth.login();
  }

  protected cerrarSesion(): void {
    this.session.clear();
    this.auth.logout();
  }
}
