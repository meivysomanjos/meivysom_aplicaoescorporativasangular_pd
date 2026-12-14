import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    title: 'Tarefas',
    loadComponent: () =>
      import('./page-lista-tarefas/page-lista-tarefas').then((m) => m.PageListaTarefas),
  },
  {
    path: 'novo',
    title: 'Nova tarefa',
    loadComponent: () =>
      import('./page-formulario-tarefa/page-formulario-tarefa').then((m) => m.PageFormularioTarefa),
  },
  {
    path: ':id/editar',
    title: 'Editar tarefa',
    loadComponent: () =>
      import('./page-formulario-tarefa/page-formulario-tarefa').then((m) => m.PageFormularioTarefa),
  },
];