import { Routes } from '@angular/router';
import { authGuard, roleGuard, sessionGuard } from './auth/guards';
import { Callback } from './pages/callback/callback';
import { Shell } from './layout/shell';
import { Audit } from './pages/audit/audit';
import { Catalog } from './pages/catalog/catalog';
import { Dashboard } from './pages/dashboard/dashboard';
import { Login } from './pages/login/login';
import { Requests } from './pages/requests/requests';

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Ingresar · BarrioDigital' },
  { path: 'callback', component: Callback, title: 'Ingresando · BarrioDigital' },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard, sessionGuard], // sesión del IDaaS + roles validados por el BFF
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: Dashboard, title: 'Resumen · BarrioDigital' },
      { path: 'requests', component: Requests, title: 'Trámites · BarrioDigital' },
      { path: 'catalog', component: Catalog, canActivate: [roleGuard('ROLE_ADMIN', 'ROLE_FUNCIONARIO')], title: 'Catálogo · BarrioDigital' },
      { path: 'audit', component: Audit, canActivate: [roleGuard('ROLE_ADMIN')], title: 'Auditoría · BarrioDigital' },
    ],
  },
  { path: '**', redirectTo: '' },
];
