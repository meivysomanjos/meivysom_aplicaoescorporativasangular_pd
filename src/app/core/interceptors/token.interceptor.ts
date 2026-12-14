import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { URL_API } from '@app/core/config/api.config';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';

export const tokenInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const token = inject(AutenticacaoServico).token();

  if (token === null || !requisicao.url.startsWith(URL_API)) {
    return proximo(requisicao);
  }
  return proximo(requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};