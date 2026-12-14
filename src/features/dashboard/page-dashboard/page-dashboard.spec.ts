import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageDashboard } from './page-dashboard';

describe('PageDashboard', () => {
  let fixture: ComponentFixture<PageDashboard>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PageDashboard] }).compileComponents();
    fixture = TestBed.createComponent(PageDashboard);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  function valorDoCartao(rotulo: string): string {
    const cartoes = Array.from(elemento.querySelectorAll('app-cartao-resumo'));
    const cartao = cartoes.find((item) => item.textContent?.includes(rotulo));
    return cartao?.querySelector('span.text-3xl')?.textContent?.trim() ?? '';
  }

  it('deve listar todas as tarefas inicialmente', () => {
    expect(elemento.querySelectorAll('li').length).toBe(4);
  });

  it('deve calcular os cartões de resumo', () => {
    expect(valorDoCartao('Usuários ativos')).toBe('2');
    expect(valorDoCartao('Tarefas pendentes')).toBe('2');
    expect(valorDoCartao('Tarefas em andamento')).toBe('1');
    expect(valorDoCartao('Tarefas concluídas')).toBe('1');
  });

  it('deve filtrar as tarefas pelo título', async () => {
    const campo = elemento.querySelector<HTMLInputElement>('input')!;
    campo.value = 'testes';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(elemento.querySelectorAll('li').length).toBe(1);
  });

  it('deve mostrar estado vazio quando nada for encontrado', async () => {
    const campo = elemento.querySelector<HTMLInputElement>('input')!;
    campo.value = 'xyz';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(elemento.textContent).toContain('Nenhuma tarefa encontrada.');
  });

  it('deve atualizar os cartões ao avançar o status de uma tarefa', async () => {
    // O primeiro botão é da tarefa em andamento; o segundo, da primeira tarefa pendente.
    const botoes = elemento.querySelectorAll<HTMLButtonElement>('li button');
    botoes[1]!.click();
    await fixture.whenStable();
    expect(valorDoCartao('Tarefas pendentes')).toBe('1');
    expect(valorDoCartao('Tarefas em andamento')).toBe('2');
  });

  it('deve alternar a seleção do cartão', async () => {
    const botao = elemento.querySelector<HTMLButtonElement>('app-cartao-resumo button')!;
    botao.click();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    botao.click();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-pressed')).toBe('false');
  });
});