import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { StatusTarefa, Tarefa } from '@app/core/models/tarefa.modelo';
import { CampoBusca } from '@shared/components/campo-busca/campo-busca';
import { CartaoResumo } from '@shared/components/cartao-resumo/cartao-resumo';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { SeloStatus } from '@shared/components/selo-status/selo-status';
import { TAREFAS_INICIAIS, USUARIOS_INICIAIS } from '../data/dados-iniciais';
import { TarefaExibida } from '../models/tarefa-exibida.modelo';

type IndicadorSelecionavel = 'usuarios' | StatusTarefa;

function proximoStatus(status: StatusTarefa): StatusTarefa {
  switch (status) {
    case 'pendente':
      return 'em-andamento';
    case 'em-andamento':
    case 'concluida':
      return 'concluida';
  }
}

@Component({
  selector: 'app-page-dashboard',
  imports: [MatButton, CartaoResumo, SeloStatus, CampoBusca, EstadoVazio],
  templateUrl: './page-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageDashboard {
  protected readonly titulo = 'Visão geral';

  private readonly usuarios = signal(USUARIOS_INICIAIS);
  private readonly tarefas = signal<readonly Tarefa[]>(TAREFAS_INICIAIS);

  protected readonly filtro = signal('');
  protected readonly selecionado = signal<IndicadorSelecionavel | null>(null);

  protected readonly totalUsuariosAtivos = computed(
    () => this.usuarios().filter((usuario) => usuario.ativo).length,
  );
  protected readonly totalPendentes = computed(() => this.contar('pendente'));
  protected readonly totalEmAndamento = computed(() => this.contar('em-andamento'));
  protected readonly totalConcluidas = computed(() => this.contar('concluida'));

  protected readonly tarefasExibidas = computed<readonly TarefaExibida[]>(() => {
    const termo = this.filtro().trim().toLowerCase();
    return this.tarefas()
      .filter((tarefa) => tarefa.titulo.toLowerCase().includes(termo))
      .map((tarefa) => ({ tarefa, responsavel: this.nomeDoResponsavel(tarefa.usuarioId) }));
  });

  protected atualizarFiltro(texto: string): void {
    this.filtro.set(texto);
  }

  protected alternarSelecao(indicador: IndicadorSelecionavel): void {
    this.selecionado.update((atual) => (atual === indicador ? null : indicador));
  }

  protected avancarStatus(id: number): void {
    this.tarefas.update((lista) =>
      lista.map((tarefa) =>
        tarefa.id === id ? { ...tarefa, status: proximoStatus(tarefa.status) } : tarefa,
      ),
    );
  }

  private contar(status: StatusTarefa): number {
    return this.tarefas().filter((tarefa) => tarefa.status === status).length;
  }

  private nomeDoResponsavel(usuarioId: number): string {
    return this.usuarios().find((usuario) => usuario.id === usuarioId)?.nome ?? 'Sem responsável';
  }
}