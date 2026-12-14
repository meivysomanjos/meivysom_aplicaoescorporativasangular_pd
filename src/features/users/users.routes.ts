import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Usuários',
    loadComponent: () =>
      import('./page-lista-usuarios/page-lista-usuarios').then((m) => m.PageListaUsuarios),
  },
  {
    path: 'novo',
    title: 'Novo usuário',
    loadComponent: () =>
      import('./page-formulario-usuario/page-formulario-usuario').then((m) => m.PageFormularioUsuario),
  },
  {
    path: ':id/editar',
    title: 'Editar usuário',
    loadComponent: () =>
      import('./page-formulario-usuario/page-formulario-usuario').then((m) => m.PageFormularioUsuario),
  },
];