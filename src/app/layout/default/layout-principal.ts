import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatListItem, MatNavList } from '@angular/material/list';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';

interface ItemMenu {
  rotulo: string;
  rota: string;
  exato: boolean;
}

@Component({
  selector: 'app-layout-principal',
  imports: [
    MatToolbar,
    MatButton,
    MatIconButton,
    MatIcon,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MatNavList,
    MatListItem,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './layout-principal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutPrincipal {
  private readonly autenticacao = inject(AutenticacaoServico);
  private readonly breakpoints = inject(BreakpointObserver);

  protected readonly titulo = 'Painel Administrativo';
  protected readonly usuarioLogado = this.autenticacao.usuarioLogado;

  protected readonly itensMenu: readonly ItemMenu[] = [
    { rotulo: 'Dashboard', rota: '/', exato: true },
    { rotulo: 'Usuários', rota: '/users', exato: false },
    { rotulo: 'Tarefas', rota: '/tasks', exato: false },
  ];

  protected readonly ehCelular = toSignal(
    this.breakpoints.observe(Breakpoints.Handset).pipe(map((estado) => estado.matches)),
    { initialValue: false },
  );

  protected sair(): void {
    this.autenticacao.sair();
  }
}