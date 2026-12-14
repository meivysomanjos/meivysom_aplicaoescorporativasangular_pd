import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { URL_USUARIOS, USUARIOS_TESTE } from '@app/core/testing/dados-teste';
import { PageFormularioUsuario } from './page-formulario-usuario';

describe('PageFormularioUsuario', () => {
  let fixture: ComponentFixture<PageFormularioUsuario>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  async function criar(id?: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [PageFormularioUsuario],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageFormularioUsuario);
    if (id !== undefined) {
      fixture.componentRef.setInput('id', id);
    }
    fixture.detectChanges();
    elemento = fixture.nativeElement as HTMLElement;
  }

  function preencher(seletor: string, valor: string): void {
    const campo = elemento.querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  it('deve indicar alterações só depois que o usuário digita', async () => {
    await criar();
    expect(fixture.componentInstance.formularioAlterado()).toBe(false);
    preencher('input[formControlName=nome]', 'Daniel');
    expect(fixture.componentInstance.formularioAlterado()).toBe(true);
  });

  it('deve marcar o formulário como não alterado depois de salvar', async () => {
    await criar();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    preencher('input[formControlName=nome]', 'Daniel Rocha');
    preencher('input[formControlName=email]', 'daniel@exemplo.com');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    http.expectOne({ method: 'POST', url: URL_USUARIOS }).flush({ id: 9, nome: 'Daniel Rocha', email: 'daniel@exemplo.com', ativo: true });
    await fixture.whenStable();

    expect(fixture.componentInstance.formularioAlterado()).toBe(false);
  });

  it('não deve enviar quando o formulário é inválido', async () => {
    await criar();
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    http.expectNone(URL_USUARIOS);
    expect(elemento.textContent).toContain('Informe o nome.');
    expect(elemento.textContent).toContain('Informe o e-mail.');
  });

  it('deve validar o formato do e-mail', async () => {
    await criar();
    preencher('input[formControlName=nome]', 'Daniel Rocha');
    preencher('input[formControlName=email]', 'invalido');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(elemento.textContent).toContain('E-mail inválido.');
    http.expectNone(URL_USUARIOS);
  });

  it('deve criar o usuário via POST e voltar para a lista', async () => {
    await criar();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    preencher('input[formControlName=nome]', 'Daniel Rocha');
    preencher('input[formControlName=email]', 'daniel@exemplo.com');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();

    const requisicao = http.expectOne({ method: 'POST', url: URL_USUARIOS });
    expect(requisicao.request.body).toEqual({ nome: 'Daniel Rocha', email: 'daniel@exemplo.com', ativo: true });
    requisicao.flush({ id: 9, nome: 'Daniel Rocha', email: 'daniel@exemplo.com', ativo: true });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/users']);
  });

  it('deve carregar o usuário e atualizar via PUT na edição', async () => {
    await criar('1');
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.expectOne({ method: 'GET', url: `${URL_USUARIOS}/1` }).flush(USUARIOS_TESTE[0]!);
    await fixture.whenStable();

    expect(elemento.querySelector<HTMLInputElement>('input[formControlName=nome]')!.value).toBe('Ana Souza');

    preencher('input[formControlName=nome]', 'Ana Souza Lima');
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    http
      .expectOne({ method: 'PUT', url: `${URL_USUARIOS}/1` })
      .flush({ ...USUARIOS_TESTE[0], nome: 'Ana Souza Lima' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/users']);
  });
});