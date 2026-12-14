import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Tarefa } from '@app/core/models/tarefa.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefasStore } from '@app/core/stores/tarefas.store';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { DialogoConfirmacao } from '@shared/components/dialogo-confirmacao/dialogo-confirmacao';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { ItemTarefa } from '@shared/components/item-tarefa/item-tarefa';
import { MensagemErro } from '@shared/components/mensagem-erro/mensagem-erro';

@Component({
  selector: 'app-page-lista-tarefas',
  imports: [MatButton, RouterLink, EstadoVazio, IndicadorCarregando, ItemTarefa, MensagemErro],
  templateUrl: './page-lista-tarefas.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageListaTarefas implements OnInit {
  protected readonly store = inject(TarefasStore);
  private readonly usuarios = inject(UsuariosStore);
  private readonly notificacao = inject(NotificacaoServico);
  private readonly dialogo = inject(MatDialog);

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.usuarios.carregar();
    this.store.carregar();
  }

  protected avancarStatus(id: number): void {
    this.store
      .avancarStatus(id)
      .subscribe(() => this.notificacao.avisar('Status da tarefa atualizado.'));
  }

  protected excluir(tarefa: Tarefa): void {
    this.dialogo
      .open<DialogoConfirmacao, unknown, boolean>(DialogoConfirmacao, {
        data: { titulo: 'Excluir tarefa', mensagem: `Deseja excluir "${tarefa.titulo}"?` },
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => this.store.excluir(tarefa.id)),
      )
      .subscribe({
        next: () => this.notificacao.avisar('Tarefa excluída.'),
        error: () => undefined, // o interceptor já avisou o usuário
      });
  }
}