import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Usuario } from '@app/core/models/usuario.modelo';
import { UsuarioServico } from '@app/core/services/usuario.servico';
import { CampoBusca } from '@shared/components/campo-busca/campo-busca';
import { EstadoVazio } from '@shared/components/estado-vazio/estado-vazio';

@Component({
  selector: 'app-page-lista-usuarios',
  imports: [CampoBusca, EstadoVazio],
  templateUrl: './page-lista-usuarios.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageListaUsuarios {
  private readonly usuarioServico = inject(UsuarioServico);

  protected readonly filtro = signal('');

  protected readonly usuariosFiltrados = computed<readonly Usuario[]>(() => {
    const termo = this.filtro().trim().toLowerCase();
    return this.usuarioServico
      .usuarios()
      .filter((usuario) => usuario.nome.toLowerCase().includes(termo));
  });

  protected atualizarFiltro(texto: string): void {
    this.filtro.set(texto);
  }
}