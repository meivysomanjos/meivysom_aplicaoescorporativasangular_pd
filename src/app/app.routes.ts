import { Routes } from '@angular/router';

export const routes: Routes = [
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
];