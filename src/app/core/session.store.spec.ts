import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { ApiService } from './api.service';
import { Me } from './models';
import { SessionStore } from './session.store';

function crearStore(roles: string[]): SessionStore {
  const me: Me = { sub: 's1', name: 'Test', email: null, roles };
  TestBed.configureTestingModule({ providers: [{ provide: ApiService, useValue: { me: () => of(me) } }] });
  const store = TestBed.inject(SessionStore);
  store.ensureLoaded().subscribe();
  return store;
}

describe('SessionStore (roles entregados por el BFF)', () => {
  it('Administrador y Funcionario son gestores', () => {
    expect(crearStore(['ROLE_ADMIN']).isGestor()).toBe(true);
    TestBed.resetTestingModule();
    expect(crearStore(['ROLE_FUNCIONARIO']).isGestor()).toBe(true);
  });

  it('Vecino no es gestor', () => {
    const store = crearStore(['ROLE_VECINO']);
    expect(store.isGestor()).toBe(false);
    expect(store.rolPrincipal()).toBe('Vecino');
  });

  it('sin roles queda como "Sin rol asignado"', () => {
    expect(crearStore([]).rolPrincipal()).toBe('Sin rol asignado');
  });
});
