import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-indicador-carregando',
  imports: [MatProgressSpinner],
  template: `
    <div class="flex justify-center p-4" role="status">
      <mat-progress-spinner mode="indeterminate" [diameter]="32" aria-label="Carregando" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IndicadorCarregando {}