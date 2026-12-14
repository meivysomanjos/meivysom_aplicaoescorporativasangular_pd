import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, Observable, catchError, pipe, switchMap, tap } from 'rxjs';
import { NovaTarefa, StatusTarefa, Tarefa } from '@app/core/models/tarefa.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { TarefaApiServico } from '@app/core/services/tarefa-api.servico';
import { UsuariosStore } from './usuarios.store';

interface EstadoTarefas {
  itens: readonly Tarefa[];
  carregando: boolean;
  erro: string | null;
}

const estadoInicial: EstadoTarefas = { itens: [], carregando: false, erro: null };

function proximoStatus(status: StatusTarefa): StatusTarefa {
  switch (status) {
    case 'pendente':
      return 'em-andamento';
    case 'em-andamento':
    case 'concluida':
      return 'concluida';
  }
}

export const TarefasStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ itens }) => {
    const usuarios = inject(UsuariosStore);

    return {
      tarefasExibidas: computed<readonly TarefaExibida[]>(() =>
        itens().map((tarefa) => ({
          tarefa,
          responsavel: usuarios.nomePorId(tarefa.usuarioId),
        })),
      ),
      totais: computed<Record<StatusTarefa, number>>(() => {
        const totais: Record<StatusTarefa, number> = {
          pendente: 0,
          'em-andamento': 0,
          concluida: 0,
        };
        for (const tarefa of itens()) {
          totais[tarefa.status] += 1;
        }
        return totais;
      }),
    };
  }),
  withMethods((store) => {
    const api = inject(TarefaApiServico);

    return {
      carregar: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { carregando: true, erro: null })),
          switchMap(() =>
            api.listar().pipe(
              tap((itens) => patchState(store, { itens, carregando: false })),
              catchError(() => {
                patchState(store, {
                  carregando: false,
                  erro: 'Não foi possível carregar as tarefas.',
                });
                return EMPTY;
              }),
            ),
          ),
        ),
      ),

      buscarPorId(id: number): Observable<Tarefa> {
        return api.buscarPorId(id);
      },

      criar(nova: NovaTarefa): Observable<Tarefa> {
        return api
          .criar(nova)
          .pipe(tap((criada) => patchState(store, { itens: [...store.itens(), criada] })));
      },

      atualizar(id: number, dados: NovaTarefa): Observable<Tarefa> {
        return api.atualizar(id, dados).pipe(
          tap((atualizada) =>
            patchState(store, {
              itens: store.itens().map((item) => (item.id === id ? atualizada : item)),
            }),
          ),
        );
      },

      excluir(id: number): Observable<void> {
        return api
          .excluir(id)
          .pipe(
            tap(() =>
              patchState(store, { itens: store.itens().filter((item) => item.id !== id) }),
            ),
          );
      },

      avancarStatus(id: number): Observable<Tarefa> {
        const tarefa = store.itens().find((item) => item.id === id);
        if (!tarefa) {
          return EMPTY;
        }
        return api.atualizarStatus(id, proximoStatus(tarefa.status)).pipe(
          tap((atualizada) =>
            patchState(store, {
              itens: store.itens().map((item) => (item.id === id ? atualizada : item)),
            }),
          ),
          catchError(() => EMPTY),
        );
      },
    };
  }),
);