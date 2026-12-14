import { TestBed } from '@angular/core/testing';
import { UsuarioServico } from './usuario.servico';

describe('UsuarioServico', () => {
  let servico: UsuarioServico;

  beforeEach(() => {
    servico = TestBed.inject(UsuarioServico);
  });

  it('deve contar apenas usuários ativos', () => {
    expect(servico.totalAtivos()).toBe(2);
  });

  it('deve retornar o nome pelo id', () => {
    expect(servico.nomePorId(1)).toBe('Ana Souza');
  });

  it('deve retornar texto padrão para id inexistente', () => {
    expect(servico.nomePorId(999)).toBe('Sem responsável');
  });
});