import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-campo-busca',
  imports: [MatFormField, MatLabel, MatInput],
  templateUrl: './campo-busca.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoBusca {
  readonly rotulo = input.required<string>();
  readonly valor = input('');

  readonly buscar = output<string>();

  protected aoDigitar(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.buscar.emit(campo.value);
  }
}