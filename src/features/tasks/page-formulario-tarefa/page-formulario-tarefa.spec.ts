import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TAREFAS_TESTE, URL_TAREFAS, responderUsuarios } from '@app/core/testing/dados-teste';
import { PageFormularioTarefa } from './page-formulario-tarefa';

describe('PageFormularioTarefa', () => {
  let fixture: ComponentFixture<PageFormularioTarefa>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  async function criar(id?: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [PageFormularioTarefa],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageFormularioTarefa);
    if (id !== undefined) {
      fixture.componentRef.setInput('id', id);
    }
    fixture.detectChanges();
    responderUsuarios(http);
    elemento = fixture.nativeElement as HTMLElement;
  }

  function preencher(seletor: string, valor: string): void {
    const campo = elemento.querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  it('deve exigir título e responsável', async () => {
    await criar();
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    http.expectNone(URL_TAREFAS);
    expect(elemento.textContent).toContain('Informe o título.');
    expect(elemento.textContent).toContain('Selecione o responsável.');
  });

  it('deve rejeitar título só com espaços', async () => {
    await criar();
    preencher('input[formControlName=titulo]', '     ');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(elemento.textContent).toContain('O título não pode conter só espaços.');
  });

  it('deve carregar a tarefa e atualizar via PUT na edição', async () => {
    await criar('3');
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.expectOne({ method: 'GET', url: `${URL_TAREFAS}/3` }).flush(TAREFAS_TESTE[2]!);
    await fixture.whenStable();

    expect(elemento.querySelector<HTMLInputElement>('input[formControlName=titulo]')!.value).toBe('Integrar API');

    preencher('input[formControlName=titulo]', 'Integrar a API');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    const requisicao = http.expectOne({ method: 'PUT', url: `${URL_TAREFAS}/3` });
    expect(requisicao.request.body).toMatchObject({ titulo: 'Integrar a API', usuarioId: 1 });
    requisicao.flush({ ...TAREFAS_TESTE[2], titulo: 'Integrar a API' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/tasks']);
  });
});