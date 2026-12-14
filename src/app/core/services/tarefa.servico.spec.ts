import { TestBed } from '@angular/core/testing';
import { TarefaServico } from './tarefa.servico';

describe('TarefaServico', () => {
  let servico: TarefaServico;

  beforeEach(() => {
    servico = TestBed.inject(TarefaServico);
  });

  it('deve calcular os totais por status', () => {
    expect(servico.totais()).toEqual({ pendente: 2, 'em-andamento': 1, concluida: 1 });
  });

  it('deve incluir o nome do responsável nas tarefas exibidas', () => {
    expect(servico.tarefasExibidas()[0]?.responsavel).toBe('Ana Souza');
  });

  it('deve avançar de pendente para em andamento', () => {
    servico.avancarStatus(3);
    expect(servico.tarefas().find((tarefa) => tarefa.id === 3)?.status).toBe('em-andamento');
    expect(servico.totais().pendente).toBe(1);
  });

  it('deve manter concluída ao avançar uma tarefa já concluída', () => {
    servico.avancarStatus(1);
    expect(servico.tarefas().find((tarefa) => tarefa.id === 1)?.status).toBe('concluida');
  });
});