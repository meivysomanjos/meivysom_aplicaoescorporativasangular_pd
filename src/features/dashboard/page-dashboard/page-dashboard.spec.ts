import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TAREFAS_TESTE,
  URL_TAREFAS,
  URL_USUARIOS,
  esperarDebounce,
  responderTarefas,
  responderUsuarios,
} from '@app/core/testing/dados-teste';
import { PageDashboard } from './page-dashboard';

describe('PageDashboard', () => {
  let fixture: ComponentFixture<PageDashboard>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageDashboard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageDashboard);
    fixture.detectChanges();
    elemento = fixture.nativeElement as HTMLElement;
  });

  async function responderApi(): Promise<void> {
    responderUsuarios(http);
    responderTarefas(http);
    await fixture.whenStable();
  }

  function valorDoCartao(rotulo: string): string {
    const cartoes = Array.from(elemento.querySelectorAll('app-cartao-resumo'));
    const cartao = cartoes.find((item) => item.textContent?.includes(rotulo));
    return cartao?.querySelector('span.text-3xl')?.textContent?.trim() ?? '';
  }

  it('deve mostrar o indicador enquanto a API não responde', () => {
    expect(elemento.querySelector('app-indicador-carregando')).not.toBeNull();
    http.match(() => true);
  });

  it('deve listar as tarefas depois que a API responde', async () => {
    await responderApi();
    expect(elemento.querySelector('app-indicador-carregando')).toBeNull();
    expect(elemento.querySelectorAll('li').length).toBe(4);
  });

  it('deve calcular os cartões de resumo', async () => {
    await responderApi();
    expect(valorDoCartao('Usuários ativos')).toBe('2');
    expect(valorDoCartao('Tarefas pendentes')).toBe('2');
    expect(valorDoCartao('Tarefas em andamento')).toBe('1');
    expect(valorDoCartao('Tarefas concluídas')).toBe('1');
  });

  it('deve filtrar as tarefas pelo título', async () => {
    await responderApi();
    const campo = elemento.querySelector<HTMLInputElement>('input')!;
    campo.value = 'testes';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(elemento.querySelectorAll('li').length).toBe(4); // ainda dentro do atraso
    await esperarDebounce();
    await fixture.whenStable();
    expect(elemento.querySelectorAll('li').length).toBe(1);
  });

  it('deve mostrar estado vazio quando nada for encontrado', async () => {
    await responderApi();
    const campo = elemento.querySelector<HTMLInputElement>('input')!;
    campo.value = 'xyz';
    campo.dispatchEvent(new Event('input'));
    await esperarDebounce();
    await fixture.whenStable();
    expect(elemento.textContent).toContain('Nenhuma tarefa encontrada.');
  });

  it('deve atualizar os cartões ao avançar o status de uma tarefa', async () => {
    await responderApi();
    const botoes = elemento.querySelectorAll<HTMLButtonElement>('li button');
    botoes[1]!.click();
    http
      .expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/3` })
      .flush({ ...TAREFAS_TESTE[2], status: 'em-andamento' });
    await fixture.whenStable();

    expect(valorDoCartao('Tarefas pendentes')).toBe('1');
    expect(valorDoCartao('Tarefas em andamento')).toBe('2');
  });

  it('deve mostrar a mensagem de erro e recarregar ao tentar novamente', async () => {
    http.expectOne({ method: 'GET', url: URL_USUARIOS }).flush([]);
    http.expectOne({ method: 'GET', url: URL_TAREFAS }).flush('erro', { status: 500, statusText: 'Erro' });
    await fixture.whenStable();

    expect(elemento.querySelector('[role=alert]')?.textContent).toContain('Não foi possível carregar as tarefas.');

    elemento.querySelector<HTMLButtonElement>('app-mensagem-erro button')!.click();
    await responderApi();
    expect(elemento.querySelector('app-mensagem-erro')).toBeNull();
    expect(elemento.querySelectorAll('li').length).toBe(4);
  });

  it('deve alternar a seleção do cartão', async () => {
    await responderApi();
    const botao = elemento.querySelector<HTMLButtonElement>('app-cartao-resumo button')!;
    botao.click();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-pressed')).toBe('true');
    botao.click();
    await fixture.whenStable();
    expect(botao.getAttribute('aria-pressed')).toBe('false');
  });
});