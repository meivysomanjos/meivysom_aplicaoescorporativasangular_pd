import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { NovaTarefa, StatusTarefa } from '@app/core/models/tarefa.modelo';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { TarefaServico } from '@app/core/services/tarefa.servico';
import { UsuarioServico } from '@app/core/services/usuario.servico';
import { semEspacosVazios } from '@shared/validators/sem-espacos-vazios';

interface OpcaoStatus {
  valor: StatusTarefa;
  rotulo: string;
}

@Component({
  selector: 'app-page-formulario-tarefa',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatSelect,
    MatOption,
    RouterLink,
  ],
  templateUrl: './page-formulario-tarefa.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageFormularioTarefa implements OnInit {
  readonly id = input<string>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly tarefaServico = inject(TarefaServico);
  private readonly usuarioServico = inject(UsuarioServico);
  private readonly notificacao = inject(NotificacaoServico);
  private readonly router = inject(Router);

  protected readonly opcoesStatus: readonly OpcaoStatus[] = [
    { valor: 'pendente', rotulo: 'Pendente' },
    { valor: 'em-andamento', rotulo: 'Em andamento' },
    { valor: 'concluida', rotulo: 'Concluída' },
  ];
  protected readonly usuarios = this.usuarioServico.usuarios;

  protected readonly formulario = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3), semEspacosVazios]],
    descricao: ['', [Validators.maxLength(200)]],
    status: this.fb.control<StatusTarefa>('pendente'),
    usuarioId: this.fb.control<number | null>(null, Validators.required),
  });

  protected readonly enviando = signal(false);
  protected readonly titulo = computed(() => (this.id() === undefined ? 'Nova tarefa' : 'Editar tarefa'));

  ngOnInit(): void {
    this.usuarioServico.carregar();

    const id = this.id();
    if (id === undefined) {
      return;
    }
    this.tarefaServico.buscarPorId(Number(id)).subscribe({
      next: (tarefa) => this.formulario.patchValue(tarefa),
      error: () => void this.router.navigate(['/tasks']),
    });
  }

  protected salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { titulo, descricao, status, usuarioId } = this.formulario.getRawValue();
    if (usuarioId === null) {
      return;
    }

    const dados: NovaTarefa = { titulo, descricao, status, usuarioId };
    const id = this.id();
    const requisicao =
      id === undefined ? this.tarefaServico.criar(dados) : this.tarefaServico.atualizar(Number(id), dados);

    this.enviando.set(true);
    requisicao.subscribe({
      next: () => {
        this.notificacao.avisar('Tarefa salva com sucesso.');
        void this.router.navigate(['/tasks']);
      },
      error: () => this.enviando.set(false),
    });
  }
}