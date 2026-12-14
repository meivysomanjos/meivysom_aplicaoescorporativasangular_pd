import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CanDeactivateFn } from '@angular/router';
import { Observable, map } from 'rxjs';
import { DialogoConfirmacao } from '@shared/components/dialogo-confirmacao/dialogo-confirmacao';

export interface FormularioProtegido {
  formularioAlterado(): boolean;
}

export const guardaFormularioAlterado: CanDeactivateFn<FormularioProtegido> = (
  componente,
): boolean | Observable<boolean> => {
  if (!componente.formularioAlterado()) {
    return true;
  }
  return inject(MatDialog)
    .open<DialogoConfirmacao, unknown, boolean>(DialogoConfirmacao, {
      data: {
        titulo: 'Descartar alterações?',
        mensagem: 'Há alterações não salvas. Deseja sair mesmo assim?',
      },
    })
    .afterClosed()
    .pipe(map((confirmado) => confirmado === true));
};