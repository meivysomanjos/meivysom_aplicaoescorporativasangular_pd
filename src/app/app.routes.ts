import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Dashboard',
    loadComponent: () =>
      import('@features/dashboard/page-dashboard/page-dashboard').then((m) => m.PageDashboard),
  },
];