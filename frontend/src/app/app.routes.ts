import { Routes } from '@angular/router';
import { ClienteList } from './features/clientes/pages/cliente-list/cliente-list';
import { ClienteForm } from './features/clientes/pages/cliente-form/cliente-form';
import { Login } from './features/auth/pages/login/login';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'clientes',
    component: ClienteList,
    canActivate: [authGuard]
  },
  {
    path: 'clientes/nuevo',
    component: ClienteForm,
    canActivate: [authGuard]
  },
  {
    path: 'clientes/editar/:id',
    component: ClienteForm,
    canActivate: [authGuard]
  }
];
