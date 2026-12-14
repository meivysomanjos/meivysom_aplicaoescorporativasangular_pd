import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { URL_API } from '@app/core/config/api.config';
import { tokenInterceptor } from './token.interceptor';

describe('tokenInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;

  function configurar(sessao: object | null): void {
    localStorage.clear();
    if (sessao) {
      localStorage.setItem('painel.sessao', JSON.stringify(sessao));
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  }

  it('deve anexar o token nas requisições para a API quando há sessão', () => {
    configurar({ token: 'token-1', usuario: { id: 1, nome: 'Ana', email: 'a@a.com', ativo: true } });
    http.get(`${URL_API}/users`).subscribe();
    const requisicao = controle.expectOne(`${URL_API}/users`);
    expect(requisicao.request.headers.get('Authorization')).toBe('Bearer token-1');
    requisicao.flush([]);
  });

  it('não deve anexar o token sem sessão', () => {
    configurar(null);
    http.get(`${URL_API}/users`).subscribe();
    const requisicao = controle.expectOne(`${URL_API}/users`);
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush([]);
  });

  it('não deve enviar o token para outros endereços', () => {
    configurar({ token: 'token-1', usuario: { id: 1, nome: 'Ana', email: 'a@a.com', ativo: true } });
    http.get('https://outro-site.com/dados').subscribe();
    const requisicao = controle.expectOne('https://outro-site.com/dados');
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush({});
  });
});