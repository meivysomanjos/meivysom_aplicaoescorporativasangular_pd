import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    title: 'Tarefas',
    loadComponent: () =>
      import('./page-lista-tarefas/page-lista-tarefas').then((m) => m.PageListaTarefas),
  },
];