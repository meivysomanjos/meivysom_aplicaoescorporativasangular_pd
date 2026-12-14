import { Routes } from '@angular/router';
import { guardaFormularioAlterado } from '@app/core/guards/formulario-alterado.guard';
import { guardaUsuarioExistente } from '@app/core/guards/registro-existente.guard';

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
    canDeactivate: [guardaFormularioAlterado],
    loadComponent: () =>
      import('./page-formulario-usuario/page-formulario-usuario').then((m) => m.PageFormularioUsuario),
  },
  {
    path: ':id',
    title: 'Detalhe do usuário',
    canActivate: [guardaUsuarioExistente],
    loadComponent: () =>
      import('./page-detalhe-usuario/page-detalhe-usuario').then((m) => m.PageDetalheUsuario),
  },
  {
    path: ':id/editar',
    title: 'Editar usuário',
    canActivate: [guardaUsuarioExistente],
    canDeactivate: [guardaFormularioAlterado],
    loadComponent: () =>
      import('./page-formulario-usuario/page-formulario-usuario').then((m) => m.PageFormularioUsuario),
  },
];