import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NotificacaoServico } from '@app/core/services/notificacao.servico';
import { erroHttpInterceptor } from './erro-http.interceptor';

describe('erroHttpInterceptor', () => {
  const avisar = vi.fn();
  let http: HttpClient;
  let controle: HttpTestingController;

  beforeEach(() => {
    avisar.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([erroHttpInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificacaoServico, useValue: { avisar } },
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  it('deve avisar o usuário e repassar o erro', () => {
    let repassado = false;
    http.get('/x').subscribe({ error: () => (repassado = true) });
    controle.expectOne('/x').flush('erro', { status: 500, statusText: 'Erro' });

    expect(avisar).toHaveBeenCalledWith('Erro no servidor. Tente novamente mais tarde.');
    expect(repassado).toBe(true);
  });

  it('deve avisar quando a API está fora do ar', () => {
    http.get('/x').subscribe({ error: () => undefined });
    controle.expectOne('/x').error(new ProgressEvent('error'));

    expect(avisar).toHaveBeenCalledWith(expect.stringContaining('json-server'));
  });

  it('não deve avisar quando a requisição dá certo', () => {
    http.get('/x').subscribe();
    controle.expectOne('/x').flush({});
    expect(avisar).not.toHaveBeenCalled();
  });
});