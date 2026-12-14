import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Dashboard',
    loadComponent: () =>
      import('@features/dashboard/pagina-dashboard/pagina-dashboard').then((m) => m.PaginaDashboard),
  },
];