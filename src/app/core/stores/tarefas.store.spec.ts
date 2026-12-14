import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  TAREFAS_TESTE,
  URL_TAREFAS,
  responderTarefas,
  responderUsuarios,
} from '@app/core/testing/dados-teste';
import { TarefasStore } from './tarefas.store';
import { UsuariosStore } from './usuarios.store';

describe('TarefasStore', () => {
  let store: InstanceType<typeof TarefasStore>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(TarefasStore);
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(UsuariosStore).carregar();
    responderUsuarios(http);
    store.carregar();
    responderTarefas(http);
  });

  it('deve calcular os totais por status', () => {
    expect(store.totais()).toEqual({ pendente: 2, 'em-andamento': 1, concluida: 1 });
  });

  it('deve incluir o nome do responsável vindo da UsuariosStore', () => {
    expect(store.tarefasExibidas()[0]?.responsavel).toBe('Ana Souza');
  });

  it('deve registrar o erro quando a API falha', () => {
    store.carregar();
    http.expectOne(URL_TAREFAS).flush('erro', { status: 500, statusText: 'Erro' });
    expect(store.erro()).toBe('Não foi possível carregar as tarefas.');
    expect(store.carregando()).toBe(false);
  });

  it('deve avançar de pendente para em andamento via PATCH', () => {
    store.avancarStatus(3).subscribe();
    const requisicao = http.expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/3` });
    expect(requisicao.request.body).toEqual({ status: 'em-andamento' });
    requisicao.flush({ ...TAREFAS_TESTE[2], status: 'em-andamento' });
    expect(store.totais().pendente).toBe(1);
    expect(store.totais()['em-andamento']).toBe(2);
  });

  it('deve manter o estado quando o avanço falha', () => {
    store.avancarStatus(3).subscribe();
    http
      .expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/3` })
      .flush('erro', { status: 500, statusText: 'Erro' });
    expect(store.totais().pendente).toBe(2);
  });

  it('não deve chamar a API para uma tarefa inexistente', () => {
    store.avancarStatus(999).subscribe();
    http.expectNone(`${URL_TAREFAS}/999`);
  });

  it('deve criar e excluir mantendo o estado coerente', () => {
    store.criar({ titulo: 'Nova', descricao: '', status: 'pendente', usuarioId: 1 }).subscribe();
    http
      .expectOne({ method: 'POST', url: URL_TAREFAS })
      .flush({ id: 9, titulo: 'Nova', descricao: '', status: 'pendente', usuarioId: 1 });
    expect(store.itens().length).toBe(5);

    store.excluir(9).subscribe();
    http.expectOne({ method: 'DELETE', url: `${URL_TAREFAS}/9` }).flush(null);
    expect(store.itens().length).toBe(4);
  });
});