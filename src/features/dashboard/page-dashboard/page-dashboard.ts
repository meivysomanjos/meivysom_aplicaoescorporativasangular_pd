import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { StatusTarefa } from '@app/core/models/tarefa.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefasStore } from '@app/core/stores/tarefas.store';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { CampoBusca } from '@shared/components/campo-busca/campo-busca';
import { CartaoResumo } from '@shared/components/cartao-resumo/cartao-resumo';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { ItemTarefa } from '@shared/components/item-tarefa/item-tarefa';
import { MensagemErro } from '@shared/components/mensagem-erro/mensagem-erro';
import { criarFiltroComAtraso } from '@shared/utils/filtro-com-atraso';

type IndicadorSelecionavel = 'usuarios' | StatusTarefa;

@Component({
  selector: 'app-page-dashboard',
  imports: [CartaoResumo, CampoBusca, EstadoVazio, IndicadorCarregando, ItemTarefa, MensagemErro],
  templateUrl: './page-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageDashboard implements OnInit {
  protected readonly usuarios = inject(UsuariosStore);
  protected readonly tarefas = inject(TarefasStore);
  private readonly notificacao = inject(NotificacaoServico);

  protected readonly titulo = 'Visão geral';

  protected readonly filtro = criarFiltroComAtraso();
  protected readonly selecionado = signal<IndicadorSelecionavel | null>(null);

  protected readonly tarefasExibidas = computed<readonly TarefaExibida[]>(() => {
    const termo = this.filtro.aplicado().trim().toLowerCase();
    return this.tarefas
      .tarefasExibidas()
      .filter((item) => item.tarefa.titulo.toLowerCase().includes(termo));
  });

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.usuarios.carregar();
    this.tarefas.carregar();
  }

  protected alternarSelecao(indicador: IndicadorSelecionavel): void {
    this.selecionado.update((atual) => (atual === indicador ? null : indicador));
  }

  protected avancarStatus(id: number): void {
    this.tarefas
      .avancarStatus(id)
      .subscribe(() => this.notificacao.avisar('Status da tarefa atualizado.'));
  }
}