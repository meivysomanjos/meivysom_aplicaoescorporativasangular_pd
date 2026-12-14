import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { Usuario } from '@app/core/models/usuario.modelo';

@Component({
  selector: 'app-tabela-usuarios',
  imports: [MatTableModule, MatButton, RouterLink],
  templateUrl: './tabela-usuarios.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabelaUsuarios {
  readonly usuarios = input.required<readonly Usuario[]>();

  readonly excluir = output<Usuario>();

  protected readonly colunas: readonly string[] = ['nome', 'email', 'situacao', 'acoes'];
}