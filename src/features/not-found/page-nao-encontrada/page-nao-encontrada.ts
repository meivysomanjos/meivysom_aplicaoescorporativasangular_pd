import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-nao-encontrada',
  imports: [MatButton, RouterLink],
  template: `
    <section class="flex flex-col items-center gap-3 p-8 text-center">
      <h1 class="text-2xl font-medium">Página não encontrada</h1>
      <p>O endereço acessado não existe ou o registro foi removido.</p>
      <a matButton="filled" routerLink="/">Voltar ao dashboard</a>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageNaoEncontrada {}