import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { URL_API } from '@app/core/config/api.config';
import { AutenticacaoServico, CredenciaisInvalidasErro } from './autenticacao.servico';

const USUARIO = { id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true };

describe('AutenticacaoServico', () => {
  let servico: AutenticacaoServico;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    servico = TestBed.inject(AutenticacaoServico);
    http = TestBed.inject(HttpTestingController);
  });

  function responderCredencial(encontrada: boolean): void {
    const requisicao = http.expectOne((r) => r.url === `${URL_API}/credentials`);
    expect(requisicao.request.params.get('email')).toBe('ana@exemplo.com');
    requisicao.flush(
      encontrada ? [{ id: 1, email: 'ana@exemplo.com', senha: '123456', usuarioId: 1 }] : [],
    );
  }

  it('deve iniciar sem sessão', () => {
    expect(servico.estaAutenticado()).toBe(false);
    expect(servico.usuarioLogado()).toBeNull();
  });

  it('deve entrar com credenciais válidas e guardar a sessão', () => {
    servico.entrar('ana@exemplo.com', '123456').subscribe();
    responderCredencial(true);
    http.expectOne(`${URL_API}/users/1`).flush(USUARIO);

    expect(servico.estaAutenticado()).toBe(true);
    expect(servico.usuarioLogado()?.nome).toBe('Ana Souza');
    expect(localStorage.getItem('painel.sessao')).toContain('token-1');
  });

  it('deve falhar com credenciais inválidas e não criar sessão', () => {
    let erro: unknown;
    servico.entrar('ana@exemplo.com', 'errada').subscribe({ error: (e: unknown) => (erro = e) });
    responderCredencial(false);

    expect(erro).toBeInstanceOf(CredenciaisInvalidasErro);
    expect(servico.estaAutenticado()).toBe(false);
  });

  it('deve limpar a sessão e ir para o login ao sair', () => {
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    servico.entrar('ana@exemplo.com', '123456').subscribe();
    responderCredencial(true);
    http.expectOne(`${URL_API}/users/1`).flush(USUARIO);

    servico.sair();

    expect(servico.estaAutenticado()).toBe(false);
    expect(localStorage.getItem('painel.sessao')).toBeNull();
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });
});