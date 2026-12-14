import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';
import { NovaTarefa, StatusTarefa, Tarefa } from '@app/core/models/tarefa.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { TarefaApiServico } from './tarefa-api.servico';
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
  private readonly api = inject(TarefaApiServico);
  private readonly usuarioServico = inject(UsuarioServico);
  private readonly dados = signal<readonly Tarefa[]>([]);
  private readonly estaCarregando = signal(false);

  readonly tarefas = this.dados.asReadonly();
  readonly carregando = this.estaCarregando.asReadonly();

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

  carregar(): void {
    this.estaCarregando.set(true);
    this.api
      .listar()
      .pipe(
        catchError(() => EMPTY),
        finalize(() => this.estaCarregando.set(false)),
      )
      .subscribe((lista) => this.dados.set(lista));
  }

  buscarPorId(id: number): Observable<Tarefa> {
    return this.api.buscarPorId(id);
  }

  criar(nova: NovaTarefa): Observable<Tarefa> {
    return this.api
      .criar(nova)
      .pipe(tap((criada) => this.dados.update((lista) => [...lista, criada])));
  }

  atualizar(id: number, dados: NovaTarefa): Observable<Tarefa> {
    return this.api
      .atualizar(id, dados)
      .pipe(
        tap((atualizada) =>
          this.dados.update((lista) => lista.map((item) => (item.id === id ? atualizada : item))),
        ),
      );
  }

  excluir(id: number): Observable<void> {
    return this.api
      .excluir(id)
      .pipe(tap(() => this.dados.update((lista) => lista.filter((item) => item.id !== id))));
  }

  avancarStatus(id: number): Observable<Tarefa> {
    const tarefa = this.dados().find((item) => item.id === id);
    if (!tarefa) {
      return EMPTY;
    }
    return this.api.atualizarStatus(id, proximoStatus(tarefa.status)).pipe(
      tap((atualizada) =>
        this.dados.update((lista) => lista.map((item) => (item.id === id ? atualizada : item))),
      ),
      catchError(() => EMPTY),
    );
  }
}