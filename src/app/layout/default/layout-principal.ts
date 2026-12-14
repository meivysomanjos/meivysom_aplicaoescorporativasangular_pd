import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';

@Component({
  selector: 'app-layout-principal',
  imports: [MatToolbar, MatAnchor, MatButton, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout-principal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutPrincipal {
  private readonly autenticacao = inject(AutenticacaoServico);

  protected readonly titulo = 'Painel Administrativo';
  protected readonly usuarioLogado = this.autenticacao.usuarioLogado;

  protected sair(): void {
    this.autenticacao.sair();
  }
}