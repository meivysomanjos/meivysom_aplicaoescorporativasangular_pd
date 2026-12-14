import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatCard, MatCardContent } from '@angular/material/card';

@Component({
  selector: 'app-cartao-resumo',
  imports: [MatCard, MatCardContent],
  templateUrl: './cartao-resumo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartaoResumo {
  readonly rotulo = input.required<string>();
  readonly valor = input.required<number>();
  readonly selecionado = input(false);

  readonly clicado = output<void>();
}