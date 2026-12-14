import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, provideRouter } from '@angular/router';
import { guardaAutenticacao, guardaNaoAutenticado } from './autenticacao.guard';

const SESSAO = { token: 'token-1', usuario: { id: 1, nome: 'Ana', email: 'ana@exemplo.com', ativo: true } };

describe('guardas de autenticação', () => {
  const rota = {} as ActivatedRouteSnapshot;
  const estado = {} as RouterStateSnapshot;

  function configurar(logado: boolean): Router {
    localStorage.clear();
    if (logado) {
      localStorage.setItem('painel.sessao', JSON.stringify(SESSAO));
    }
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    return TestBed.inject(Router);
  }

  it('guardaAutenticacao deve liberar quem está logado', () => {
    configurar(true);
    expect(TestBed.runInInjectionContext(() => guardaAutenticacao(rota, estado))).toBe(true);
  });

  it('guardaAutenticacao deve mandar quem não está logado para /login', () => {
    const router = configurar(false);
    const resultado = TestBed.runInInjectionContext(() => guardaAutenticacao(rota, estado));
    expect(router.serializeUrl(resultado as ReturnType<Router['createUrlTree']>)).toBe('/login');
  });

  it('guardaNaoAutenticado deve liberar quem não está logado', () => {
    configurar(false);
    expect(TestBed.runInInjectionContext(() => guardaNaoAutenticado(rota, estado))).toBe(true);
  });

  it('guardaNaoAutenticado deve mandar quem já está logado para o dashboard', () => {
    const router = configurar(true);
    const resultado = TestBed.runInInjectionContext(() => guardaNaoAutenticado(rota, estado));
    expect(router.serializeUrl(resultado as ReturnType<Router['createUrlTree']>)).toBe('/');
  });
});