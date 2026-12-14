import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { URL_API } from '@app/core/config/api.config';
import { PageLogin } from './page-login';

describe('PageLogin', () => {
  let fixture: ComponentFixture<PageLogin>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PageLogin],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PageLogin);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  function preencher(seletor: string, valor: string): void {
    const campo = elemento.querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  async function enviar(): Promise<void> {
    elemento.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  it('deve mostrar os usuários de teste disponíveis', () => {
    const dicas = elemento.querySelector('aside')?.textContent ?? '';
    expect(dicas).toContain('ana@exemplo.com / 123456');
    expect(dicas).toContain('bruno@exemplo.com / 123456');
  });

  it('deve validar os campos obrigatórios sem chamar a API', async () => {
    await enviar();
    expect(elemento.textContent).toContain('Informe o e-mail.');
    expect(elemento.textContent).toContain('Informe a senha.');
    http.expectNone((r) => r.url.startsWith(URL_API));
  });

  it('deve exigir senha com ao menos 6 caracteres', async () => {
    preencher('input[type=email]', 'ana@exemplo.com');
    preencher('input[type=password]', '123');
    await enviar();
    expect(elemento.textContent).toContain('ao menos 6 caracteres');
  });

  it('deve mostrar erro quando as credenciais são inválidas', async () => {
    preencher('input[type=email]', 'ana@exemplo.com');
    preencher('input[type=password]', 'errada1');
    await enviar();
    http.expectOne((r) => r.url === `${URL_API}/credentials`).flush([]);
    await fixture.whenStable();

    expect(elemento.querySelector('[role=alert]')?.textContent).toContain('E-mail ou senha inválidos.');
  });

  it('deve ir para o dashboard quando o login dá certo', async () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    preencher('input[type=email]', 'ana@exemplo.com');
    preencher('input[type=password]', '123456');
    await enviar();
    http
      .expectOne((r) => r.url === `${URL_API}/credentials`)
      .flush([{ id: 1, email: 'ana@exemplo.com', senha: '123456', usuarioId: 1 }]);
    http.expectOne(`${URL_API}/users/1`).flush({ id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith(['/']);
  });
});