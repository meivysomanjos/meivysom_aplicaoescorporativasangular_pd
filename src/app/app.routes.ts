import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar',
    loadComponent: () => import('@features/auth/page-login/page-login').then((m) => m.PageLogin),
  },
  {
    path: '',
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
    ],
  },
];