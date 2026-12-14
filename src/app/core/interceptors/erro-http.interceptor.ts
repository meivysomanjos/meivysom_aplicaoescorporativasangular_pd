import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';

export function mensagemDoErro(erro: HttpErrorResponse): string {
  if (erro.status === 0) {
    return 'Não foi possível conectar à API. Verifique se o json-server está em execução.';
  }
  if (erro.status === 404) {
    return 'Registro não encontrado.';
  }
  if (erro.status >= 500) {
    return 'Erro no servidor. Tente novamente mais tarde.';
  }
  return 'Ocorreu um erro na requisição.';
}

export const erroHttpInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const notificacao = inject(NotificacaoServico);

  return proximo(requisicao).pipe(
    catchError((erro: unknown) => {
      if (erro instanceof HttpErrorResponse) {
        notificacao.avisar(mensagemDoErro(erro));
      }
      return throwError(() => erro);
    }),
  );
};