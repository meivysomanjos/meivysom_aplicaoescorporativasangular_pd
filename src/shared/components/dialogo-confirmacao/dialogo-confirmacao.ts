import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';

export interface DadosDialogoConfirmacao {
  titulo: string;
  mensagem: string;
}

@Component({
  selector: 'app-dialogo-confirmacao',
  imports: [MatButton, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose],
  templateUrl: './dialogo-confirmacao.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoConfirmacao {
  protected readonly dados = inject<DadosDialogoConfirmacao>(MAT_DIALOG_DATA);
}