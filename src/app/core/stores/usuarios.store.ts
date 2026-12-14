import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, Observable, catchError, pipe, switchMap, tap } from 'rxjs';
import { NovoUsuario, Usuario } from '@app/core/models/usuario.modelo';
import { UsuarioApiServico } from '@app/core/services/usuario-api.servico';

interface EstadoUsuarios {
  itens: readonly Usuario[];
  carregando: boolean;
  erro: string | null;
}

const estadoInicial: EstadoUsuarios = { itens: [], carregando: false, erro: null };

export const UsuariosStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ itens }) => ({
    totalAtivos: computed<number>(() => itens().filter((usuario) => usuario.ativo).length),
  })),
  withMethods((store) => {
    const api = inject(UsuarioApiServico);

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
                  erro: 'Não foi possível carregar os usuários.',
                });
                return EMPTY;
              }),
            ),
          ),
        ),
      ),

      buscarPorId(id: number): Observable<Usuario> {
        return api.buscarPorId(id);
      },

      criar(novo: NovoUsuario): Observable<Usuario> {
        return api
          .criar(novo)
          .pipe(tap((criado) => patchState(store, { itens: [...store.itens(), criado] })));
      },

      atualizar(id: number, dados: NovoUsuario): Observable<Usuario> {
        return api.atualizar(id, dados).pipe(
          tap((atualizado) =>
            patchState(store, {
              itens: store.itens().map((item) => (item.id === id ? atualizado : item)),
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

      nomePorId(id: number): string {
        return store.itens().find((usuario) => usuario.id === id)?.nome ?? 'Sem responsável';
      },
    };
  }),
);