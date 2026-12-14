export interface Usuario {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

export type NovoUsuario = Omit<Usuario, 'id'>;