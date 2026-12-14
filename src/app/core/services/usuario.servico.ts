import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';
import { NovoUsuario, Usuario } from '@app/core/models/usuario.modelo';
import { UsuarioApiServico } from './usuario-api.servico';

@Injectable({ providedIn: 'root' })
export class UsuarioServico {
  private readonly api = inject(UsuarioApiServico);
  private readonly dados = signal<readonly Usuario[]>([]);
  private readonly estaCarregando = signal(false);

  readonly usuarios = this.dados.asReadonly();
  readonly carregando = this.estaCarregando.asReadonly();
  readonly totalAtivos = computed<number>(
    () => this.dados().filter((usuario) => usuario.ativo).length,
  );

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

  buscarPorId(id: number): Observable<Usuario> {
    return this.api.buscarPorId(id);
  }

  criar(novo: NovoUsuario): Observable<Usuario> {
    return this.api
      .criar(novo)
      .pipe(tap((criado) => this.dados.update((lista) => [...lista, criado])));
  }

  atualizar(id: number, dados: NovoUsuario): Observable<Usuario> {
    return this.api
      .atualizar(id, dados)
      .pipe(
        tap((atualizado) =>
          this.dados.update((lista) => lista.map((item) => (item.id === id ? atualizado : item))),
        ),
      );
  }

  excluir(id: number): Observable<void> {
    return this.api
      .excluir(id)
      .pipe(tap(() => this.dados.update((lista) => lista.filter((item) => item.id !== id))));
  }

  nomePorId(id: number): string {
    return this.dados().find((usuario) => usuario.id === id)?.nome ?? 'Sem responsável';
  }
}