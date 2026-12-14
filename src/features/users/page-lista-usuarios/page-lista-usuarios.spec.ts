import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { URL_USUARIOS, esperarDebounce, responderUsuarios } from '@app/core/testing/dados-teste';
import { PageListaUsuarios } from './page-lista-usuarios';

describe('PageListaUsuarios', () => {
  let fixture: ComponentFixture<PageListaUsuarios>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageListaUsuarios],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageListaUsuarios);
    fixture.detectChanges();
    elemento = fixture.nativeElement as HTMLElement;
  });

  async function buscar(texto: string): Promise<void> {
    const campo = elemento.querySelector('input')!;
    campo.value = texto;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    await esperarDebounce();
    await fixture.whenStable();
  }

  it('deve mostrar o indicador enquanto carrega e listar depois da resposta', async () => {
    expect(elemento.querySelector('app-indicador-carregando')).not.toBeNull();
    responderUsuarios(http);
    await fixture.whenStable();
    expect(elemento.querySelector('app-indicador-carregando')).toBeNull();
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(3);
  });

  it('deve filtrar por nome', async () => {
    responderUsuarios(http);
    await fixture.whenStable();
    await buscar('bruno');
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(1);
  });

  it('deve mostrar estado vazio sem resultados', async () => {
    responderUsuarios(http);
    await fixture.whenStable();
    await buscar('xyz');
    expect(elemento.textContent).toContain('Nenhum usuário encontrado.');
  });

  it('deve mostrar erro e permitir tentar novamente', async () => {
    http.expectOne(URL_USUARIOS).flush('erro', { status: 500, statusText: 'Erro' });
    await fixture.whenStable();
    expect(elemento.querySelector('[role=alert]')?.textContent).toContain('Não foi possível carregar os usuários.');

    elemento.querySelector<HTMLButtonElement>('app-mensagem-erro button')!.click();
    responderUsuarios(http);
    await fixture.whenStable();
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(3);
  });

  it('deve excluir via DELETE depois de confirmar', async () => {
    responderUsuarios(http);
    await fixture.whenStable();
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({ afterClosed: () => of(true) } as never);

    const excluir = Array.from(elemento.querySelectorAll<HTMLButtonElement>('tr[mat-row] button'))[0]!;
    excluir.click();
    http.expectOne({ method: 'DELETE', url: `${URL_USUARIOS}/1` }).flush(null);
    await fixture.whenStable();

    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(2);
  });
});