import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { TarefasStore } from '@app/core/stores/tarefas.store';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { SeloStatus } from '@shared/components/selo-status/selo-status';

@Component({
  selector: 'app-page-detalhe-tarefa',
  imports: [MatButton, RouterLink, EstadoVazio, IndicadorCarregando, SeloStatus],
  templateUrl: './page-detalhe-tarefa.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageDetalheTarefa implements OnInit {
  readonly id = input.required<string>();

  protected readonly tarefas = inject(TarefasStore);
  private readonly usuarios = inject(UsuariosStore);

  protected readonly item = computed<TarefaExibida | null>(
    () => this.tarefas.tarefasExibidas().find((exibida) => exibida.tarefa.id === Number(this.id())) ?? null,
  );

  ngOnInit(): void {
    this.usuarios.carregar();
    this.tarefas.carregar();
  }
}