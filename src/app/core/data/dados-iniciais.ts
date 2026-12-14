import { Tarefa } from '@app/core/models/tarefa.modelo';
import { Usuario } from '@app/core/models/usuario.modelo';

export const USUARIOS_INICIAIS: readonly Usuario[] = [
  { id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true },
  { id: 2, nome: 'Bruno Lima', email: 'bruno@exemplo.com', ativo: true },
  { id: 3, nome: 'Carla Dias', email: 'carla@exemplo.com', ativo: false },
];

export const TAREFAS_INICIAIS: readonly Tarefa[] = [
  { id: 1, titulo: 'Configurar o projeto', descricao: 'Criar com Angular CLI', status: 'concluida', usuarioId: 1 },
  { id: 2, titulo: 'Criar componentes', descricao: 'Componentes reutilizáveis', status: 'em-andamento', usuarioId: 2 },
  { id: 3, titulo: 'Integrar API', descricao: 'Usar HttpClient', status: 'pendente', usuarioId: 1 },
  { id: 4, titulo: 'Escrever testes', descricao: 'Vitest', status: 'pendente', usuarioId: 3 },
];