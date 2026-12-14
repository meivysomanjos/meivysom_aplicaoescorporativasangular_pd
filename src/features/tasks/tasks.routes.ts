import { Routes } from '@angular/router';
import { guardaFormularioAlterado } from '@app/core/guards/formulario-alterado.guard';
import { guardaTarefaExistente } from '@app/core/guards/registro-existente.guard';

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
    canDeactivate: [guardaFormularioAlterado],
    loadComponent: () =>
      import('./page-formulario-tarefa/page-formulario-tarefa').then((m) => m.PageFormularioTarefa),
  },
  {
    path: ':id',
    title: 'Detalhe da tarefa',
    canActivate: [guardaTarefaExistente],
    loadComponent: () =>
      import('./page-detalhe-tarefa/page-detalhe-tarefa').then((m) => m.PageDetalheTarefa),
  },
  {
    path: ':id/editar',
    title: 'Editar tarefa',
    canActivate: [guardaTarefaExistente],
    canDeactivate: [guardaFormularioAlterado],
    loadComponent: () =>
      import('./page-formulario-tarefa/page-formulario-tarefa').then((m) => m.PageFormularioTarefa),
  },
];