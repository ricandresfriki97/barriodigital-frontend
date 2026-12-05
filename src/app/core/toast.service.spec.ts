import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { mensajeError } from './toast.service';

describe('mensajeError', () => {
  it('usa el "message" que devuelve el microservicio (ej. cupo agotado)', () => {
    const e = new HttpErrorResponse({ status: 409, error: { message: 'Cupo diario agotado para el tipo de trámite: Poda' } });
    expect(mensajeError(e)).toBe('Cupo diario agotado para el tipo de trámite: Poda');
  });

  it('explica la falta de conexión (status 0)', () => {
    expect(mensajeError(new HttpErrorResponse({ status: 0 }))).toContain('Sin conexión');
  });

  it('traduce 401 y 403', () => {
    expect(mensajeError(new HttpErrorResponse({ status: 401 }))).toContain('401');
    expect(mensajeError(new HttpErrorResponse({ status: 403 }))).toContain('403');
  });
});
