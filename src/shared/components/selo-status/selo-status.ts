import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { StatusTarefa } from '@app/core/models/tarefa.modelo';

const CLASSES_POR_STATUS: Record<StatusTarefa, string> = {
  pendente: 'bg-yellow-100 text-yellow-900',
  'em-andamento': 'bg-blue-100 text-blue-900',
  concluida: 'bg-green-100 text-green-900',
};

@Component({
  selector: 'app-selo-status',
  templateUrl: './selo-status.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeloStatus {
  readonly status = input.required<StatusTarefa>();

  protected readonly classes = computed<string>(
    () => `inline-block rounded-full px-2 py-0.5 text-sm ${CLASSES_POR_STATUS[this.status()]}`,
  );
}