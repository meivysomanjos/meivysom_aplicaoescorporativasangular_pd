import { Tarefa } from '@app/core/models/tarefa.modelo';

export interface TarefaExibida {
  tarefa: Tarefa;
  responsavel: string;
}