import { HttpTestingController } from '@angular/common/http/testing';
import { URL_API } from '@app/core/config/api.config';
import { Tarefa } from '@app/core/models/tarefa.modelo';
import { Usuario } from '@app/core/models/usuario.modelo';

export const URL_USUARIOS = `${URL_API}/users`;
export const URL_TAREFAS = `${URL_API}/tasks`;

export const USUARIOS_TESTE: readonly Usuario[] = [
  { id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true },
  { id: 2, nome: 'Bruno Lima', email: 'bruno@exemplo.com', ativo: true },
  { id: 3, nome: 'Carla Dias', email: 'carla@exemplo.com', ativo: false },
];

export const TAREFAS_TESTE: readonly Tarefa[] = [
  { id: 1, titulo: 'Configurar o projeto', descricao: 'Criar com Angular CLI', status: 'concluida', usuarioId: 1 },
  { id: 2, titulo: 'Criar componentes', descricao: 'Componentes reutilizáveis', status: 'em-andamento', usuarioId: 2 },
  { id: 3, titulo: 'Integrar API', descricao: 'Usar HttpClient', status: 'pendente', usuarioId: 1 },
  { id: 4, titulo: 'Escrever testes', descricao: 'Vitest', status: 'pendente', usuarioId: 3 },
];

export function esperarDebounce(): Promise<void> {
  return new Promise((resolver) => setTimeout(resolver, 350));
}

export function responderUsuarios(http: HttpTestingController): void {
  http.expectOne({ method: 'GET', url: URL_USUARIOS }).flush(USUARIOS_TESTE);
}

export function responderTarefas(http: HttpTestingController): void {
  http.expectOne({ method: 'GET', url: URL_TAREFAS }).flush(TAREFAS_TESTE);
}