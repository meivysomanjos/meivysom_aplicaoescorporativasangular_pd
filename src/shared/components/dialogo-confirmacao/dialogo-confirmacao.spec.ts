import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { DialogoConfirmacao } from './dialogo-confirmacao';

describe('DialogoConfirmacao', () => {
  async function abrir(): Promise<MatDialogRef<DialogoConfirmacao, boolean>> {
    const referencia = TestBed.inject(MatDialog).open<DialogoConfirmacao, unknown, boolean>(
      DialogoConfirmacao,
      { data: { titulo: 'Excluir', mensagem: 'Deseja excluir?' } },
    );
    await firstValueFrom(referencia.afterOpened());
    return referencia;
  }

  function botao(texto: string): HTMLButtonElement {
    const botoes = Array.from(document.querySelectorAll<HTMLButtonElement>('mat-dialog-actions button'));
    return botoes.find((item) => item.textContent?.includes(texto))!;
  }

  it('deve exibir título e mensagem', async () => {
    const referencia = await abrir();
    expect(document.body.textContent).toContain('Excluir');
    expect(document.body.textContent).toContain('Deseja excluir?');
    referencia.close(false);
  });

  it('deve retornar true ao confirmar', async () => {
    const referencia = await abrir();
    const resultado = firstValueFrom(referencia.afterClosed());
    botao('Confirmar').click();
    expect(await resultado).toBe(true);
  });

  it('deve retornar false ao cancelar', async () => {
    const referencia = await abrir();
    const resultado = firstValueFrom(referencia.afterClosed());
    botao('Cancelar').click();
    expect(await resultado).toBe(false);
  });
});