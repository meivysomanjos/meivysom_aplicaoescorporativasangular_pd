import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Usuario } from '@app/core/models/usuario.modelo';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { TarefasStore } from '@app/core/stores/tarefas.store';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { SeloStatus } from '@shared/components/selo-status/selo-status';

@Component({
  selector: 'app-page-detalhe-usuario',
  imports: [MatButton, RouterLink, EstadoVazio, IndicadorCarregando, SeloStatus],
  templateUrl: './page-detalhe-usuario.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageDetalheUsuario implements OnInit {
  readonly id = input.required<string>();

  protected readonly usuarios = inject(UsuariosStore);
  protected readonly tarefas = inject(TarefasStore);

  protected readonly usuario = computed<Usuario | null>(
    () => this.usuarios.itens().find((item) => item.id === Number(this.id())) ?? null,
  );

  protected readonly tarefasDoUsuario = computed<readonly TarefaExibida[]>(() =>
    this.tarefas.tarefasExibidas().filter((item) => item.tarefa.usuarioId === Number(this.id())),
  );

  ngOnInit(): void {
    this.usuarios.carregar();
    this.tarefas.carregar();
  }
}