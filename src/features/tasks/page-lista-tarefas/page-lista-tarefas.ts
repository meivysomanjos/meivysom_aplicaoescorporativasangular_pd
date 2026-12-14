import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Tarefa } from '@app/core/models/tarefa.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefaServico } from '@app/core/services/tarefa.servico';
import { UsuarioServico } from '@app/core/services/usuario.servico';
import { DialogoConfirmacao } from '@shared/components/dialogo-confirmacao/dialogo-confirmacao';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { ItemTarefa } from '@shared/components/item-tarefa/item-tarefa';

@Component({
  selector: 'app-page-lista-tarefas',
  imports: [MatButton, RouterLink, EstadoVazio, IndicadorCarregando, ItemTarefa],
  templateUrl: './page-lista-tarefas.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageListaTarefas implements OnInit {
  private readonly tarefaServico = inject(TarefaServico);
  private readonly usuarioServico = inject(UsuarioServico);
  private readonly notificacao = inject(NotificacaoServico);
  private readonly dialogo = inject(MatDialog);

  protected readonly tarefasExibidas = this.tarefaServico.tarefasExibidas;
  protected readonly carregando = this.tarefaServico.carregando;

  ngOnInit(): void {
    this.usuarioServico.carregar();
    this.tarefaServico.carregar();
  }

  protected avancarStatus(id: number): void {
    this.tarefaServico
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
        switchMap(() => this.tarefaServico.excluir(tarefa.id)),
      )
      .subscribe({
        next: () => this.notificacao.avisar('Tarefa excluída.'),
        error: () => undefined, // o interceptor já avisou o usuário
      });
  }
}