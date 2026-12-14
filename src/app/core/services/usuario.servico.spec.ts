import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { URL_USUARIOS, responderUsuarios } from '@app/core/testing/dados-teste';
import { UsuarioServico } from './usuario.servico';

describe('UsuarioServico', () => {
  let servico: UsuarioServico;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(UsuarioServico);
    http = TestBed.inject(HttpTestingController);
  });

  it('deve carregar a lista da API e controlar o estado de carregamento', () => {
    servico.carregar();
    expect(servico.carregando()).toBe(true);
    responderUsuarios(http);
    expect(servico.carregando()).toBe(false);
    expect(servico.usuarios().length).toBe(3);
    expect(servico.totalAtivos()).toBe(2);
  });

  it('deve encerrar o carregamento mesmo quando a API falha', () => {
    servico.carregar();
    http.expectOne(URL_USUARIOS).flush('erro', { status: 500, statusText: 'Erro' });
    expect(servico.carregando()).toBe(false);
    expect(servico.usuarios()).toEqual([]);
  });

  it('deve retornar o nome pelo id e texto padrão quando não existe', () => {
    servico.carregar();
    responderUsuarios(http);
    expect(servico.nomePorId(1)).toBe('Ana Souza');
    expect(servico.nomePorId(999)).toBe('Sem responsável');
  });

  it('deve incluir o usuário criado na lista', () => {
    servico.criar({ nome: 'Daniel', email: 'daniel@exemplo.com', ativo: true }).subscribe();
    http.expectOne({ method: 'POST', url: URL_USUARIOS }).flush({ id: 9, nome: 'Daniel', email: 'daniel@exemplo.com', ativo: true });
    expect(servico.usuarios().map((usuario) => usuario.id)).toEqual([9]);
  });

  it('deve atualizar e excluir mantendo a lista coerente', () => {
    servico.carregar();
    responderUsuarios(http);

    servico.atualizar(1, { nome: 'Ana S.', email: 'ana@exemplo.com', ativo: true }).subscribe();
    http.expectOne({ method: 'PUT', url: `${URL_USUARIOS}/1` }).flush({ id: 1, nome: 'Ana S.', email: 'ana@exemplo.com', ativo: true });
    expect(servico.nomePorId(1)).toBe('Ana S.');

    servico.excluir(2).subscribe();
    http.expectOne({ method: 'DELETE', url: `${URL_USUARIOS}/2` }).flush(null);
    expect(servico.usuarios().length).toBe(2);
  });
});