import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vazio',
  template: '<p class="p-4 text-center" role="status">{{ mensagem() }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoVazio {
  readonly mensagem = input.required<string>();
}