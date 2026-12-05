import { Injectable, signal } from '@angular/core';
import { User, UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { environment } from '../../environments/environment';

/** true mientras no se hayan reemplazado los valores XXXX de environment*.ts */
export const configuracionPendiente = JSON.stringify(environment.auth).includes('XXXX');

/**
 * Login con el IDaaS (Microsoft Entra ID o Amazon Cognito) usando OAuth 2.0 / OpenID Connect:
 * Authorization Code + PKCE. El IDaaS emite el JWT (access token) y este servicio lo entrega al interceptor.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly manager = new UserManager({
    authority: environment.auth.authority,
    client_id: environment.auth.clientId,
    redirect_uri: `${window.location.origin}/callback`,
    post_logout_redirect_uri: `${window.location.origin}/login`,
    response_type: 'code',            // Authorization Code (+ PKCE automático)
    scope: environment.auth.scope,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    automaticSilentRenew: false,
  });

  /** Solo Cognito necesita un logout especial (no publica end_session_endpoint). Entra ID usa el estándar OIDC. */
  private readonly esCognito = !!environment.auth.cognitoDomain;

  readonly usuario = signal<User | null>(null);

  /** Sesión vigente (token no expirado). */
  async cargar(): Promise<User | null> {
    const u = await this.manager.getUser();
    const vigente = u && !u.expired ? u : null;
    this.usuario.set(vigente);
    return vigente;
  }

  /** Redirige al login del IDaaS (Entra ID). */
  login(): Promise<void> {
    return this.manager.signinRedirect();
  }

  /** Vuelta desde el IDaaS: canjea el "code" por los tokens (PKCE). */
  async completarLogin(): Promise<void> {
    const u = await this.manager.signinRedirectCallback();
    this.usuario.set(u);
  }

  /** Cierra la sesión local y también en el IDaaS (si no, el próximo login entra directo). */
  async logout(): Promise<void> {
    this.usuario.set(null);
    if (this.esCognito) {
      await this.manager.removeUser();
      window.location.href = `${environment.auth.cognitoDomain}/logout?client_id=${environment.auth.clientId}`
        + `&logout_uri=${encodeURIComponent(window.location.origin + '/login')}`;
      return;
    }
    await this.manager.signoutRedirect();   // end_session_endpoint de Entra ID
  }

  /** JWT que se envía al API Manager en el header Authorization. */
  accessToken(): string | null {
    const u = this.usuario();
    return u && !u.expired ? u.access_token : null;
  }
}
