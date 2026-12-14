import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificacaoServico } from './notificacao.servico';

describe('NotificacaoServico', () => {
  it('deve abrir o snackbar com a mensagem', () => {
    const open = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: MatSnackBar, useValue: { open } }] });

    TestBed.inject(NotificacaoServico).avisar('Salvo');

    expect(open).toHaveBeenCalledWith('Salvo', 'Fechar', { duration: 3000 });
  });
});