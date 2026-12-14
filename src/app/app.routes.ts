import { Routes } from '@angular/router';
import { guardaAutenticacao, guardaNaoAutenticado } from '@app/core/guards/autenticacao.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    canActivate: [guardaNaoAutenticado],
    loadComponent: () => import('@features/auth/page-login/page-login').then((m) => m.PageLogin),
  },
  {
    path: '',
    canActivate: [guardaAutenticacao],
    loadComponent: () =>
      import('@app/layout/default/layout-principal').then((m) => m.LayoutPrincipal),
    children: [
      {
        path: '',
        title: 'Dashboard',
        pathMatch: 'full',
        loadComponent: () =>
          import('@features/dashboard/page-dashboard/page-dashboard').then((m) => m.PageDashboard),
      },
      {
        path: 'users',
        loadChildren: () => import('@features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'tasks',
        loadChildren: () => import('@features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
      },
      {
        path: '**',
        title: 'Página não encontrada',
        loadComponent: () =>
          import('@features/not-found/page-nao-encontrada/page-nao-encontrada').then(
            (m) => m.PageNaoEncontrada,
          ),
      },
    ],
  },
];