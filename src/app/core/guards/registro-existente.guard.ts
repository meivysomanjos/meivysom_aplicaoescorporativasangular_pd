import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { TarefaApiServico } from '@app/core/services/tarefa-api.servico';
import { UsuarioApiServico } from '@app/core/services/usuario-api.servico';

function verificarExistencia(
  rota: ActivatedRouteSnapshot,
  buscar: (id: number) => Observable<unknown>,
  naoEncontrado: UrlTree,
): Observable<boolean | UrlTree> {
  const id = Number(rota.paramMap.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return of(naoEncontrado);
  }
  return buscar(id).pipe(
    map(() => true),
    catchError((erro: unknown) =>
      of(erro instanceof HttpErrorResponse && erro.status === 404 ? naoEncontrado : true),
    ),
  );
}

export const guardaUsuarioExistente: CanActivateFn = (rota) => {
  const api = inject(UsuarioApiServico);
  const naoEncontrado = inject(Router).createUrlTree(['/404']);
  return verificarExistencia(rota, (id) => api.buscarPorId(id), naoEncontrado);
};

export const guardaTarefaExistente: CanActivateFn = (rota) => {
  const api = inject(TarefaApiServico);
  const naoEncontrado = inject(Router).createUrlTree(['/404']);
  return verificarExistencia(rota, (id) => api.buscarPorId(id), naoEncontrado);
};