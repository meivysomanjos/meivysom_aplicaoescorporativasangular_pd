import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { SeloStatus } from '../selo-status/selo-status';

@Component({
  selector: 'app-item-tarefa',
  imports: [MatButton, SeloStatus],
  templateUrl: './item-tarefa.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemTarefa {
  readonly item = input.required<TarefaExibida>();

  readonly avancar = output<number>();
}