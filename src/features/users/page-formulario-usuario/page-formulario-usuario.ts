import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { FormularioProtegido } from '@app/core/guards/formulario-alterado.guard';
import { NovoUsuario } from '@app/core/models/usuario.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { UsuariosStore } from '@app/core/stores/usuarios.store';
import { semEspacosVazios } from '@shared/validators/sem-espacos-vazios';

@Component({
  selector: 'app-page-formulario-usuario',
  imports: [ReactiveFormsModule, MatButton, MatCheckbox, MatFormField, MatLabel, MatInput, MatError, RouterLink],
  templateUrl: './page-formulario-usuario.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageFormularioUsuario implements OnInit, FormularioProtegido {
  readonly id = input<string>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly usuarios = inject(UsuariosStore);
  private readonly notificacao = inject(NotificacaoServico);
  private readonly router = inject(Router);

  protected readonly formulario = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(3), semEspacosVazios]],
    email: ['', [Validators.required, Validators.email]],
    ativo: [true],
  });

  protected readonly enviando = signal(false);
  protected readonly titulo = computed(() => (this.id() === undefined ? 'Novo usuário' : 'Editar usuário'));

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    this.usuarios.buscarPorId(Number(id)).subscribe({
      next: (usuario) => this.formulario.patchValue(usuario),
      error: () => void this.router.navigate(['/users']),
    });
  }

  formularioAlterado(): boolean {
    return this.formulario.dirty;
  }

  protected salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const dados: NovoUsuario = this.formulario.getRawValue();
    const id = this.id();
    const requisicao =
      id === undefined ? this.usuarios.criar(dados) : this.usuarios.atualizar(Number(id), dados);

    this.enviando.set(true);
    requisicao.subscribe({
      next: () => {
        this.formulario.markAsPristine(); // evita o aviso de alterações ao sair depois de salvar
        this.notificacao.avisar('Usuário salvo com sucesso.');
        void this.router.navigate(['/users']);
      },
      error: () => this.enviando.set(false),
    });
  }
}