import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { URL_API } from '@app/core/config/api.config';
import { Credencial } from '@app/core/models/sessao.modelo';
import { Tarefa } from '@app/core/models/tarefa.modelo';
import { Usuario } from '@app/core/models/usuario.modelo';
import { TAREFAS_TESTE, USUARIOS_TESTE } from './dados-teste';

export interface BackendFalso {
  interceptor: HttpInterceptorFn;
  requisicoes: HttpRequest<unknown>[];
  usuarios: Usuario[];
  tarefas: Tarefa[];
  falhando: boolean;
}

const CREDENCIAIS: readonly Credencial[] = [
  { id: 1, email: 'ana@exemplo.com', senha: '123456', usuarioId: 1 },
  { id: 2, email: 'bruno@exemplo.com', senha: '123456', usuarioId: 2 },
];

function sucesso(requisicao: HttpRequest<unknown>, corpo: unknown): Observable<HttpEvent<unknown>> {
  return of(new HttpResponse({ status: 200, url: requisicao.url, body: corpo }));
}

function falha(requisicao: HttpRequest<unknown>, status: number): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status, url: requisicao.url }));
}

function tratarColecao<T extends { id: number }>(
  lista: T[],
  requisicao: HttpRequest<unknown>,
  idTexto: string | undefined,
): Observable<HttpEvent<unknown>> {
  const id = idTexto === undefined ? null : Number(idTexto);
  const indice = id === null ? -1 : lista.findIndex((item) => item.id === id);

  switch (requisicao.method) {
    case 'GET': {
      if (id === null) {
        return sucesso(requisicao, [...lista]);
      }
      const encontrado = lista[indice];
      return encontrado ? sucesso(requisicao, encontrado) : falha(requisicao, 404);
    }
    case 'POST': {
      const novoId = lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
      const criado = { ...(requisicao.body as object), id: novoId } as T;
      lista.push(criado);
      return sucesso(requisicao, criado);
    }
    case 'PUT':
    case 'PATCH': {
      const atual = lista[indice];
      if (!atual) {
        return falha(requisicao, 404);
      }
      const corpo = requisicao.body as object;
      const alterado =
        requisicao.method === 'PUT' ? ({ ...corpo, id: atual.id } as T) : ({ ...atual, ...corpo } as T);
      lista[indice] = alterado;
      return sucesso(requisicao, alterado);
    }
    case 'DELETE': {
      if (indice < 0) {
        return falha(requisicao, 404);
      }
      lista.splice(indice, 1);
      return sucesso(requisicao, {});
    }
    default:
      return falha(requisicao, 405);
  }
}

export function criarBackendFalso(): BackendFalso {
  const backend: BackendFalso = {
    requisicoes: [],
    usuarios: USUARIOS_TESTE.map((usuario) => ({ ...usuario })),
    tarefas: TAREFAS_TESTE.map((tarefa) => ({ ...tarefa })),
    falhando: false,
    interceptor: (requisicao) => {
      backend.requisicoes.push(requisicao);

      const caminho = requisicao.url.replace(`${URL_API}/`, '');
      const [recurso, idTexto] = caminho.split('/');

      if (recurso === 'credentials') {
        const email = requisicao.params.get('email');
        const senha = requisicao.params.get('senha');
        return sucesso(
          requisicao,
          CREDENCIAIS.filter((item) => item.email === email && item.senha === senha),
        );
      }
      if (backend.falhando) {
        return falha(requisicao, 500);
      }
      if (recurso === 'users') {
        return tratarColecao(backend.usuarios, requisicao, idTexto);
      }
      if (recurso === 'tasks') {
        return tratarColecao(backend.tarefas, requisicao, idTexto);
      }
      return falha(requisicao, 404);
    },
  };
  return backend;
}