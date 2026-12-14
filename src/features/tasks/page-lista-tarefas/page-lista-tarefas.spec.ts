import { TestBed } from '@angular/core/testing';
import { TarefaServico } from '@app/core/services/tarefa.servico';
import { PageListaTarefas } from './page-lista-tarefas';

describe('PageListaTarefas', () => {
  it('deve listar as tarefas e refletir mudanças feitas no serviço', async () => {
    await TestBed.configureTestingModule({ imports: [PageListaTarefas] }).compileComponents();
    const fixture = TestBed.createComponent(PageListaTarefas);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelectorAll('li').length).toBe(4);
    expect(elemento.querySelectorAll('li button').length).toBe(3);

    // Mudança feita por outra tela (via serviço compartilhado) aparece aqui.
    TestBed.inject(TarefaServico).avancarStatus(2);
    await fixture.whenStable();

    expect(elemento.querySelectorAll('li button').length).toBe(2);
  });
});