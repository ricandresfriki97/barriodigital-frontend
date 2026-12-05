import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SessionStore } from '../core/session.store';
import { DEMO, demoGuard } from '../demo/demo';
import { AuthService } from './auth.service';

/** 1) Exige sesión: con el IDaaS (JWT vigente) o, en modo demo, un rol elegido. Sin sesión -> /login. */
export const authGuard: CanActivateFn = (route, state) => {
  if (DEMO) { return demoGuard(route, state); }
  const auth = inject(AuthService);   // inject() antes de cualquier espera asíncrona
  const router = inject(Router);
  return auth.cargar().then((usuario) => (usuario ? true : router.createUrlTree(['/login'])));
};

/** 2) Carga el perfil y los roles desde el BFF (GET /api/me). Si el backend rechaza el token, vuelve a /login. */
export const sessionGuard: CanActivateFn = () => {
  const session = inject(SessionStore);
  const router = inject(Router);
  return session.ensureLoaded().pipe(
    map(() => true),
    catchError(() => of(router.createUrlTree(['/login'], { queryParams: { error: 'api' } }))),
  );
};

/** 3) Restringe una ruta a ciertos roles (ej. roleGuard('ROLE_ADMIN')). Sin permiso -> /dashboard. */
export const roleGuard = (...permitidos: string[]): CanActivateFn => () => {
  const session = inject(SessionStore);
  const router = inject(Router);
  return session.ensureLoaded().pipe(
    map((me) => (me.roles.some((r) => permitidos.includes(r)) ? true : router.createUrlTree(['/dashboard']))),
    catchError(() => of(router.createUrlTree(['/login'], { queryParams: { error: 'api' } }))),
  );
};
