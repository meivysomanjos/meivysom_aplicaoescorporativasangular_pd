import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { URL_USUARIOS, responderUsuarios } from '@app/core/testing/dados-teste';
import { UsuariosStore } from './usuarios.store';

describe('UsuariosStore', () => {
  let store: InstanceType<typeof UsuariosStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(UsuariosStore);
    http = TestBed.inject(HttpTestingController);
  });

  it('deve começar vazio, sem carregar e sem erro', () => {
    expect(store.itens()).toEqual([]);
    expect(store.carregando()).toBe(false);
    expect(store.erro()).toBeNull();
  });

  it('deve carregar a lista e controlar o estado de carregamento', () => {
    store.carregar();
    expect(store.carregando()).toBe(true);
    responderUsuarios(http);
    expect(store.carregando()).toBe(false);
    expect(store.itens().length).toBe(3);
    expect(store.totalAtivos()).toBe(2);
  });

  it('deve registrar o erro quando a API falha', () => {
    store.carregar();
    http.expectOne(URL_USUARIOS).flush('erro', { status: 500, statusText: 'Erro' });
    expect(store.carregando()).toBe(false);
    expect(store.erro()).toBe('Não foi possível carregar os usuários.');
    expect(store.itens()).toEqual([]);
  });

  it('deve limpar o erro ao tentar carregar de novo', () => {
    store.carregar();
    http.expectOne(URL_USUARIOS).flush('erro', { status: 500, statusText: 'Erro' });
    store.carregar();
    expect(store.erro()).toBeNull();
    responderUsuarios(http);
    expect(store.itens().length).toBe(3);
  });

  it('deve cancelar a carga anterior ao carregar de novo (switchMap)', () => {
    store.carregar();
    store.carregar();
    const requisicoes = http.match(URL_USUARIOS);
    expect(requisicoes.length).toBe(2);
    expect(requisicoes[0]?.cancelled).toBe(true);
  });

  it('deve retornar o nome pelo id e texto padrão quando não existe', () => {
    store.carregar();
    responderUsuarios(http);
    expect(store.nomePorId(1)).toBe('Ana Souza');
    expect(store.nomePorId(999)).toBe('Sem responsável');
  });

  it('deve incluir, atualizar e excluir mantendo o estado coerente', () => {
    store.criar({ nome: 'Daniel', email: 'daniel@exemplo.com', ativo: true }).subscribe();
    http
      .expectOne({ method: 'POST', url: URL_USUARIOS })
      .flush({ id: 9, nome: 'Daniel', email: 'daniel@exemplo.com', ativo: true });
    expect(store.itens().map((usuario) => usuario.id)).toEqual([9]);

    store.atualizar(9, { nome: 'Daniel R.', email: 'daniel@exemplo.com', ativo: true }).subscribe();
    http
      .expectOne({ method: 'PUT', url: `${URL_USUARIOS}/9` })
      .flush({ id: 9, nome: 'Daniel R.', email: 'daniel@exemplo.com', ativo: true });
    expect(store.nomePorId(9)).toBe('Daniel R.');

    store.excluir(9).subscribe();
    http.expectOne({ method: 'DELETE', url: `${URL_USUARIOS}/9` }).flush(null);
    expect(store.itens()).toEqual([]);
  });
});