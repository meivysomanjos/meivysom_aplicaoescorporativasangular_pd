import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { responderTarefas, responderUsuarios } from '@app/core/testing/dados-teste';
import { PageDetalheUsuario } from './page-detalhe-usuario';

describe('PageDetalheUsuario', () => {
  let fixture: ComponentFixture<PageDetalheUsuario>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  async function abrir(id: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [PageDetalheUsuario],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageDetalheUsuario);
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    responderUsuarios(http);
    responderTarefas(http);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  }

  it('deve mostrar os dados do usuário e as tarefas dele', async () => {
    await abrir('1');
    expect(elemento.querySelector('h1')?.textContent).toContain('Ana Souza');
    expect(elemento.textContent).toContain('ana@exemplo.com');
    expect(elemento.querySelectorAll('li').length).toBe(2); // tarefas 1 e 3
  });

  it('deve listar só as tarefas do próprio usuário', async () => {
    await abrir('2');
    expect(elemento.querySelectorAll('li').length).toBe(1); // tarefa 2
    expect(elemento.textContent).toContain('Criar componentes');
  });

  it('deve avisar quando o usuário não existe mais', async () => {
    await abrir('999');
    expect(elemento.textContent).toContain('Usuário não encontrado.');
  });
});