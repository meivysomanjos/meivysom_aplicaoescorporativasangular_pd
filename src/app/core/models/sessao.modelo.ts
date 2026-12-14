import { Usuario } from './usuario.modelo';

export interface Credencial {
  id: number;
  email: string;
  senha: string;
  usuarioId: number;
}

export interface Sessao {
  token: string;
  usuario: Usuario;
}