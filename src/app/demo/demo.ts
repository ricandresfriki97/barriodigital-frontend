import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { environment } from '../../environments/environment';

/**
 * MODO DEMO (environment.demoMode = true): pruebas sin IDaaS.
 * El usuario elige su rol en /login; el rol viaja al BFF en el header "X-Demo-Role"
 * (el BFF debe tener DEMO_MODE=true). Con demoMode = false se usa el login real con el IDaaS.
 */
export const DEMO = environment.demoMode;

const CLAVE_ROL = 'bd.demo.rol';
const CLAVE_API = 'bd.apiBaseUrl';

export type RolDemo = 'ROLE_ADMIN' | 'ROLE_FUNCIONARIO' | 'ROLE_VECINO';

function leer(clave: string): string | null {
  try { return localStorage.getItem(clave); } catch { return null; }
}
function escribir(clave: string, valor: string | null): void {
  try {
    if (valor === null) { localStorage.removeItem(clave); } else { localStorage.setItem(clave, valor); }
  } catch { /* almacenamiento no disponible: se mantiene solo en memoria */ }
}

let rolEnMemoria: string | null = null;
let apiEnMemoria: string | null = null;

export function rolDemo(): RolDemo | null {
  return (rolEnMemoria ?? leer(CLAVE_ROL)) as RolDemo | null;
}
export function fijarRolDemo(rol: RolDemo | null): void {
  rolEnMemoria = rol;
  escribir(CLAVE_ROL, rol);
}

/** URL del backend: la escrita en /login (se recuerda en este navegador) o la de environment. */
export function apiBaseUrl(): string {
  return (apiEnMemoria ?? leer(CLAVE_API) ?? environment.apiBaseUrl).replace(/\/+$/, '');
}
export function fijarApiBaseUrl(url: string): void {
  const limpia = url.trim().replace(/\/+$/, '');
  apiEnMemoria = limpia || null;
  escribir(CLAVE_API, limpia || null);
}

/** Agrega el rol elegido a cada llamada al backend (equivale al Bearer token del modo real). */
export const demoInterceptor: HttpInterceptorFn = (req, next) => {
  const rol = rolDemo();
  if (DEMO && rol && req.url.startsWith(apiBaseUrl())) {
    req = req.clone({ setHeaders: { 'X-Demo-Role': rol } });
  }
  return next(req);
};

/** Guard del modo demo: sin rol elegido, vuelve a /login. */
export const demoGuard: CanActivateFn = () =>
  rolDemo() ? true : inject(Router).createUrlTree(['/login']);
