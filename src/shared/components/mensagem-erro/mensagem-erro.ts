import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-mensagem-erro',
  imports: [MatButton],
  template: `
    <div class="flex flex-col items-center gap-2 p-4" role="alert">
      <p class="text-red-800">{{ mensagem() }}</p>
      <button type="button" matButton="outlined" (click)="tentarNovamente.emit()">
        Tentar novamente
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MensagemErro {
  readonly mensagem = input.required<string>();

  readonly tentarNovamente = output<void>();
}