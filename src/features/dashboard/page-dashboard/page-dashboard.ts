import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefaServico } from '@app/core/services/tarefa.servico';
import { UsuarioServico } from '@app/core/services/usuario.servico';
import { StatusTarefa } from '@app/core/models/tarefa.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { CampoBusca } from '@shared/components/campo-busca/campo-busca';
import { CartaoResumo } from '@shared/components/cartao-resumo/cartao-resumo';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { ItemTarefa } from '@shared/components/item-tarefa/item-tarefa';

type IndicadorSelecionavel = 'usuarios' | StatusTarefa;

@Component({
  selector: 'app-page-dashboard',
  imports: [CartaoResumo, CampoBusca, EstadoVazio, ItemTarefa],
  templateUrl: './page-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageDashboard {
  private readonly usuarioServico = inject(UsuarioServico);
  private readonly tarefaServico = inject(TarefaServico);
  private readonly notificacao = inject(NotificacaoServico);

  protected readonly titulo = 'Visão geral';

  protected readonly filtro = signal('');
  protected readonly selecionado = signal<IndicadorSelecionavel | null>(null);

  protected readonly totalUsuariosAtivos = this.usuarioServico.totalAtivos;
  protected readonly totais = this.tarefaServico.totais;

  protected readonly tarefasExibidas = computed<readonly TarefaExibida[]>(() => {
    const termo = this.filtro().trim().toLowerCase();
    return this.tarefaServico
      .tarefasExibidas()
      .filter((item) => item.tarefa.titulo.toLowerCase().includes(termo));
  });

  protected atualizarFiltro(texto: string): void {
    this.filtro.set(texto);
  }

  protected alternarSelecao(indicador: IndicadorSelecionavel): void {
    this.selecionado.update((atual) => (atual === indicador ? null : indicador));
  }

  protected avancarStatus(id: number): void {
    this.tarefaServico.avancarStatus(id);
    this.notificacao.avisar('Status da tarefa atualizado.');
  }
}