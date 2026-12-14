import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import {
  TAREFAS_TESTE,
  URL_TAREFAS,
  responderTarefas,
  responderUsuarios,
} from '@app/core/testing/dados-teste';
import { PageListaTarefas } from './page-lista-tarefas';

describe('PageListaTarefas', () => {
  let fixture: ComponentFixture<PageListaTarefas>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageListaTarefas],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageListaTarefas);
    fixture.detectChanges();
    responderUsuarios(http);
    responderTarefas(http);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  it('deve listar as tarefas vindas da API com o nome do responsável', () => {
    expect(elemento.querySelectorAll('li').length).toBe(4);
    expect(elemento.textContent).toContain('Responsável: Ana Souza');
  });

  it('deve avançar o status via PATCH e atualizar a lista', async () => {
    const quantidadeAntes = elemento.querySelectorAll('app-item-tarefa button').length;
    expect(quantidadeAntes).toBe(3);

    const [primeiroBotao] = Array.from(elemento.querySelectorAll<HTMLButtonElement>('app-item-tarefa button'));
    primeiroBotao!.click();
    http
      .expectOne({ method: 'PATCH', url: `${URL_TAREFAS}/2` })
      .flush({ ...TAREFAS_TESTE[1], status: 'concluida' });
    await fixture.whenStable();

    expect(elemento.querySelectorAll('app-item-tarefa button').length).toBe(2);
  });

  it('deve excluir via DELETE depois de confirmar', async () => {
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({ afterClosed: () => of(true) } as never);
    const excluir = Array.from(elemento.querySelectorAll<HTMLButtonElement>('li > div button'))[0]!;
    excluir.click();
    http.expectOne({ method: 'DELETE', url: `${URL_TAREFAS}/1` }).flush(null);
    await fixture.whenStable();

    expect(elemento.querySelectorAll('li').length).toBe(3);
  });
});