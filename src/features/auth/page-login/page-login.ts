import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Router } from '@angular/router';
import {
  AutenticacaoServico,
  CredenciaisInvalidasErro,
} from '@app/core/services/autenticacao.servico';

@Component({
  selector: 'app-page-login',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
  ],
  templateUrl: './page-login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageLogin {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly autenticacao = inject(AutenticacaoServico);
  private readonly router = inject(Router);

  protected readonly formulario = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly enviando = signal(false);
  protected readonly mensagemErro = signal<string | null>(null);

  protected entrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { email, senha } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.mensagemErro.set(null);

    this.autenticacao.entrar(email, senha).subscribe({
      next: () => void this.router.navigate(['/']),
      error: (erro: unknown) => {
        this.enviando.set(false);
        this.mensagemErro.set(
          erro instanceof CredenciaisInvalidasErro ? erro.message : 'Não foi possível entrar agora.',
        );
      },
    });
  }
}