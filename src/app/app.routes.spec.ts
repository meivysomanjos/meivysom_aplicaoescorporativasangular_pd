import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { URL_USUARIOS } from '@app/core/testing/dados-teste';
import { routes } from './app.routes';

const SESSAO = { token: 'token-1', usuario: { id: 1, nome: 'Ana', email: 'ana@exemplo.com', ativo: true } };

describe('rotas da aplicação', () => {
  let http: HttpTestingController;
  let router: Router;

  async function iniciar(logado: boolean): Promise<RouterTestingHarness> {
    localStorage.clear();
    if (logado) {
      localStorage.setItem('painel.sessao', JSON.stringify(SESSAO));
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    return RouterTestingHarness.create();
  }

  it('deve mandar para /login quem não está logado', async () => {
    const harness = await iniciar(false);
    await harness.navigateByUrl('/users');
    expect(router.url).toBe('/login');
  });

  it('deve abrir o dashboard para quem está logado', async () => {
    const harness = await iniciar(true);
    await harness.navigateByUrl('/');
    http.match(() => true); 
    expect(router.url).toBe('/');
  });

  it('deve mandar quem já está logado de /login para o dashboard', async () => {
    const harness = await iniciar(true);
    await harness.navigateByUrl('/login');
    http.match(() => true);
    expect(router.url).toBe('/');
  });

  it('deve mostrar a página 404 para um endereço desconhecido', async () => {
    const harness = await iniciar(true);
    await harness.navigateByUrl('/qualquer-coisa');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Página não encontrada');
  });

  it('deve redirecionar para 404 quando o usuário da rota dinâmica não existe', async () => {
    const harness = await iniciar(true);
    const navegacao = harness.navigateByUrl('/users/999');
    await vi.waitFor(() => http.expectOne(`${URL_USUARIOS}/999`).flush('x', { status: 404, statusText: 'Not Found' }));
    await navegacao;
    expect(router.url).toBe('/404');
  });
});