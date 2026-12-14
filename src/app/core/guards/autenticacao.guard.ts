import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';

export const guardaAutenticacao: CanActivateFn = () => {
  const autenticacao = inject(AutenticacaoServico);
  const router = inject(Router);
  return autenticacao.estaAutenticado() ? true : router.createUrlTree(['/login']);
};

export const guardaNaoAutenticado: CanActivateFn = () => {
  const autenticacao = inject(AutenticacaoServico);
  const router = inject(Router);
  return autenticacao.estaAutenticado() ? router.createUrlTree(['/']) : true;
};