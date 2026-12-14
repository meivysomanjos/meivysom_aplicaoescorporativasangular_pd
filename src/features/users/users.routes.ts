import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Usuários',
    loadComponent: () =>
      import('./page-lista-usuarios/page-lista-usuarios').then((m) => m.PageListaUsuarios),
  },
];