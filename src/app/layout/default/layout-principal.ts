import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-layout-principal',
  imports: [MatToolbar, MatAnchor, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout-principal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutPrincipal {
  protected readonly titulo = 'Painel Administrativo';
}