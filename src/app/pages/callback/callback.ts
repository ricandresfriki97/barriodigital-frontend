import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

/** El IDaaS vuelve aquí con ?code=...: se canjea por el JWT y se entra al dashboard. */
@Component({
  selector: 'app-callback',
  template: `<div class="login-wrap"><section class="login-card"><p class="muted">{{ mensaje }}</p></section></div>`,
})
export class Callback {
  protected mensaje = 'Validando tu sesión…';

  constructor() {
    const auth = inject(AuthService);
    const router = inject(Router);
    auth.completarLogin()
      .then(() => router.navigateByUrl('/dashboard', { replaceUrl: true }))
      .catch((e) => {
        console.error('Error al completar el login', e);
        router.navigate(['/login'], { queryParams: { error: 'login' }, replaceUrl: true });
      });
  }
}
