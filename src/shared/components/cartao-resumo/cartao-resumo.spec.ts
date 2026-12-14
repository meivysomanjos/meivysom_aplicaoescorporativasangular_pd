import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CartaoResumo } from './cartao-resumo';

describe('CartaoResumo', () => {
  let fixture: ComponentFixture<CartaoResumo>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CartaoResumo] }).compileComponents();
    fixture = TestBed.createComponent(CartaoResumo);
    fixture.componentRef.setInput('rotulo', 'Tarefas pendentes');
    fixture.componentRef.setInput('valor', 7);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  it('deve exibir rótulo e valor', () => {
    expect(elemento.textContent).toContain('Tarefas pendentes');
    expect(elemento.textContent).toContain('7');
  });

  it('deve emitir o evento ao clicar', () => {
    let emitido = false;
    fixture.componentInstance.clicado.subscribe(() => (emitido = true));
    elemento.querySelector('button')!.click();
    expect(emitido).toBe(true);
  });

  it('deve refletir a seleção em aria-pressed', async () => {
    const botao = elemento.querySelector('button')!;
    expect(botao.getAttribute('aria-pressed')).toBe('false');
    fixture.componentRef.setInput('selecionado', true);
    await fixture.whenStable();
    expect(botao.getAttribute('aria-pressed')).toBe('true');
  });
});