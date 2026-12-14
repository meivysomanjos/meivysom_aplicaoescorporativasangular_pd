import { Injectable, computed, inject, signal } from '@angular/core';
import { TAREFAS_INICIAIS } from '@app/core/data/dados-iniciais';
import { StatusTarefa, Tarefa } from '@app/core/models/tarefa.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { UsuarioServico } from './usuario.servico';

function proximoStatus(status: StatusTarefa): StatusTarefa {
  switch (status) {
    case 'pendente':
      return 'em-andamento';
    case 'em-andamento':
    case 'concluida':
      return 'concluida';
  }
}

@Injectable({ providedIn: 'root' })
export class TarefaServico {
  private readonly usuarioServico = inject(UsuarioServico);
  private readonly dados = signal<readonly Tarefa[]>(TAREFAS_INICIAIS);

  readonly tarefas = this.dados.asReadonly();

  readonly tarefasExibidas = computed<readonly TarefaExibida[]>(() =>
    this.dados().map((tarefa) => ({
      tarefa,
      responsavel: this.usuarioServico.nomePorId(tarefa.usuarioId),
    })),
  );

  readonly totais = computed<Record<StatusTarefa, number>>(() => {
    const totais: Record<StatusTarefa, number> = { pendente: 0, 'em-andamento': 0, concluida: 0 };
    for (const tarefa of this.dados()) {
      totais[tarefa.status] += 1;
    }
    return totais;
  });

  avancarStatus(id: number): void {
    this.dados.update((lista) =>
      lista.map((tarefa) =>
        tarefa.id === id ? { ...tarefa, status: proximoStatus(tarefa.status) } : tarefa,
      ),
    );
  }
}