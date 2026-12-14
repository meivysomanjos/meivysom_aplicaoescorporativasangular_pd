import { Injectable, computed, signal } from '@angular/core';
import { Usuario } from '@app/core/models/usuario.modelo';
import { USUARIOS_INICIAIS } from '@app/core/data/dados-iniciais';

@Injectable({ providedIn: 'root' })
export class UsuarioServico {
  private readonly dados = signal<readonly Usuario[]>(USUARIOS_INICIAIS);

  readonly usuarios = this.dados.asReadonly();
  readonly totalAtivos = computed<number>(
    () => this.dados().filter((usuario) => usuario.ativo).length,
  );

  nomePorId(id: number): string {
    return this.dados().find((usuario) => usuario.id === id)?.nome ?? 'Sem responsável';
  }
}