import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { responderTarefas, responderUsuarios } from '@app/core/testing/dados-teste';
import { PageDetalheTarefa } from './page-detalhe-tarefa';

describe('PageDetalheTarefa', () => {
  async function abrir(id: string): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [PageDetalheTarefa],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(PageDetalheTarefa);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    responderUsuarios(http);
    responderTarefas(http);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('deve mostrar título, status, responsável e descrição', async () => {
    const elemento = await abrir('3');
    expect(elemento.querySelector('h1')?.textContent).toContain('Integrar API');
    expect(elemento.textContent).toContain('Pendente');
    expect(elemento.textContent).toContain('Ana Souza');
    expect(elemento.textContent).toContain('Usar HttpClient');
  });

  it('deve avisar quando a tarefa não existe mais', async () => {
    const elemento = await abrir('999');
    expect(elemento.textContent).toContain('Tarefa não encontrada.');
  });
});