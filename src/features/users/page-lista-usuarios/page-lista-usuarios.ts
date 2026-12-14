import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Usuario } from '@app/core/models/usuario.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { TabelaUsuarios } from '../tabela-usuarios/tabela-usuarios';
import { CampoBusca } from '@shared/components/campo-busca/campo-busca';
import { DialogoConfirmacao } from '@shared/components/dialogo-confirmacao/dialogo-confirmacao';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';
import { IndicadorCarregando } from '@shared/components/indicador-carregando/indicador-carregando';
import { MensagemErro } from '@shared/components/mensagem-erro/mensagem-erro';
import { criarFiltroComAtraso } from '@shared/utils/filtro-com-atraso';

@Component({
  selector: 'app-page-lista-usuarios',
  imports: [MatButton, RouterLink, CampoBusca, EstadoVazio, IndicadorCarregando, MensagemErro, TabelaUsuarios],
  templateUrl: './page-lista-usuarios.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageListaUsuarios implements OnInit {
  protected readonly store = inject(UsuariosStore);
  private readonly notificacao = inject(NotificacaoServico);
  private readonly dialogo = inject(MatDialog);

  protected readonly filtro = criarFiltroComAtraso();

  protected readonly usuariosFiltrados = computed<readonly Usuario[]>(() => {
    const termo = this.filtro.aplicado().trim().toLowerCase();
    return this.store.itens().filter((usuario) => usuario.nome.toLowerCase().includes(termo));
  });

  ngOnInit(): void {
    this.store.carregar();
  }

  protected excluir(usuario: Usuario): void {
    this.dialogo
      .open<DialogoConfirmacao, unknown, boolean>(DialogoConfirmacao, {
        data: { titulo: 'Excluir usuário', mensagem: `Deseja excluir ${usuario.nome}?` },
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => this.store.excluir(usuario.id)),
      )
      .subscribe({
        next: () => this.notificacao.avisar('Usuário excluído.'),
        error: () => undefined,
      });
  }
}