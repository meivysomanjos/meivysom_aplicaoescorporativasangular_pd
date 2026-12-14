import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Resumo } from '../models/resumo.modelo';

const RESUMOS_INICIAIS: readonly Resumo[] = [
  { id: 1, rotulo: 'Usuários ativos', valor: 12 },
  { id: 2, rotulo: 'Tarefas pendentes', valor: 7 },
  { id: 3, rotulo: 'Tarefas em andamento', valor: 4 },
  { id: 4, rotulo: 'Tarefas concluídas', valor: 25 },
];

@Component({
  selector: 'app-pagina-dashboard',
  templateUrl: './pagina-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDashboard {
  protected readonly titulo = 'Visão geral';

  private readonly resumos = signal<readonly Resumo[]>(RESUMOS_INICIAIS);
  protected readonly filtro = signal('');
  protected readonly destacar = signal(false);

  protected readonly resumosFiltrados = computed<readonly Resumo[]>(() => {
    const termo = this.filtro().trim().toLowerCase();
    return this.resumos().filter((resumo) => resumo.rotulo.toLowerCase().includes(termo));
  });

  protected atualizarFiltro(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.filtro.set(campo.value);
  }

  protected alternarDestaque(): void {
    this.destacar.update((valor) => !valor);
  }
}