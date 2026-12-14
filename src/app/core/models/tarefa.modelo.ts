export type StatusTarefa = 'pendente' | 'em-andamento' | 'concluida';

export interface Tarefa {
  id: number;
  titulo: string;
  descricao: string;
  status: StatusTarefa;
  usuarioId: number;
}

export type NovaTarefa = Omit<Tarefa, 'id'>;