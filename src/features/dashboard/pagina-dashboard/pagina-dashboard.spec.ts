import { TestBed } from '@angular/core/testing';
import { PaginaDashboard } from './pagina-dashboard';

describe('PaginaDashboard', () => {
  async function criar() {
    await TestBed.configureTestingModule({ imports: [PaginaDashboard] }).compileComponents();
    const fixture = TestBed.createComponent(PaginaDashboard);
    await fixture.whenStable();
    return fixture;
  }

  it('deve listar todos os indicadores inicialmente', async () => {
    const fixture = await criar();
    const itens = (fixture.nativeElement as HTMLElement).querySelectorAll('li');
    expect(itens.length).toBe(4);
  });

  it('deve filtrar os indicadores ao digitar', async () => {
    const fixture = await criar();
    const elemento = fixture.nativeElement as HTMLElement;
    const campo = elemento.querySelector<HTMLInputElement>('#filtro-resumo')!;
    campo.value = 'concluídas';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(elemento.querySelectorAll('li').length).toBe(1);
  });

  it('deve mostrar mensagem quando nada for encontrado', async () => {
    const fixture = await criar();
    const elemento = fixture.nativeElement as HTMLElement;
    const campo = elemento.querySelector<HTMLInputElement>('#filtro-resumo')!;
    campo.value = 'xyz';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(elemento.textContent).toContain('Nenhum indicador encontrado');
  });
});