import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefaServico } from '@app/core/services/tarefa.servico';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { ItemTarefa } from '@shared/components/item-tarefa/item-tarefa';

@Component({
  selector: 'app-page-lista-tarefas',
  imports: [EstadoVazio, ItemTarefa],
  templateUrl: './page-lista-tarefas.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageListaTarefas {
  private readonly tarefaServico = inject(TarefaServico);
  private readonly notificacao = inject(NotificacaoServico);

  protected readonly tarefasExibidas = this.tarefaServico.tarefasExibidas;

  protected avancarStatus(id: number): void {
    this.tarefaServico.avancarStatus(id);
    this.notificacao.avisar('Status da tarefa atualizado.');
  }
}