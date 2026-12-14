import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  TAREFAS_TESTE,
  URL_TAREFAS,
  responderTarefas,
  responderUsuarios,
} from '@app/core/testing/dados-teste';
import { TarefaServico } from './tarefa.servico';
import { UsuarioServico } from './usuario.servico';

describe('TarefaServico', () => {
  let servico: TarefaServico;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(TarefaServico);
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(UsuarioServico).carregar();
    responderUsuarios(http);
    servico.carregar();
    responderTarefas(http);
  });

  it('deve calcular os totais por status', () => {
    expect(servico.totais()).toEqual({ pendente: 2, 'em-andamento': 1, concluida: 1 });
  });

  it('deve incluir o nome do responsável nas tarefas exibidas', () => {
    expect(servico.tarefasExibidas()[0]?.responsavel).toBe('Ana Souza');
  });

  it('deve avançar de pendente para em andamento via PATCH', () => {
    servico.avancarStatus(3).subscribe();
    const requisicao = http.expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/3` });
    expect(requisicao.request.body).toEqual({ status: 'em-andamento' });
    requisicao.flush({ ...TAREFAS_TESTE[2], status: 'em-andamento' });
    expect(servico.totais().pendente).toBe(1);
    expect(servico.totais()['em-andamento']).toBe(2);
  });

  it('deve manter a lista quando o avanço falha', () => {
    servico.avancarStatus(3).subscribe();
    http.expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/3` }).flush('erro', { status: 500, statusText: 'Erro' });
    expect(servico.totais().pendente).toBe(2);
  });

  it('não deve chamar a API para uma tarefa inexistente', () => {
    servico.avancarStatus(999).subscribe();
    http.expectNone(`${URL_TAREFAS}/999`);
  });

  it('deve criar, atualizar e excluir mantendo a lista coerente', () => {
    servico.criar({ titulo: 'Nova', descricao: '', status: 'pendente', usuarioId: 1 }).subscribe();
    http.expectOne({ method: 'POST', url: URL_TAREFAS }).flush({ id: 9, titulo: 'Nova', descricao: '', status: 'pendente', usuarioId: 1 });
    expect(servico.tarefas().length).toBe(5);

    servico.excluir(9).subscribe();
    http.expectOne({ method: 'DELETE', url: `${URL_TAREFAS}/9` }).flush(null);
    expect(servico.tarefas().length).toBe(4);
  });
});