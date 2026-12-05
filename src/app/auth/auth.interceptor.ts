import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { apiBaseUrl } from '../demo/demo';
import { AuthService } from './auth.service';

/** Agrega "Authorization: Bearer <JWT>" a toda llamada hacia el API Manager (Azure API Management). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).accessToken();
  if (token && req.url.startsWith(`${apiBaseUrl()}/api`)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};
