import { iniciarAplicacao } from '@app/core/testing/ambiente-integracao';

describe('Fluxo de login e logout', () => {
  it('deve redirecionar para o login quem não está autenticado', async () => {
    const app = await iniciarAplicacao({ logado: false });
    await app.navegar('/users');
    expect(app.router.url).toBe('/login');
    expect(app.tela().textContent).toContain('Entrar');
  });

  it('deve recusar senha errada e continuar no login', async () => {
    const app = await iniciarAplicacao({ logado: false });
    await app.navegar('/login');

    await app.preencher('input[type=email]', 'ana@exemplo.com');
    await app.preencher('input[type=password]', 'senhaerrada');
    await app.clicar('button[type=submit]');

    expect(app.router.url).toBe('/login');
    expect(app.tela().querySelector('[role=alert]')?.textContent).toContain('E-mail ou senha inválidos.');
    expect(localStorage.getItem('painel.sessao')).toBeNull();
  });

  it('deve entrar, mostrar o dashboard com dados da API e enviar o token', async () => {
    const app = await iniciarAplicacao({ logado: false });
    await app.navegar('/login');

    await app.preencher('input[type=email]', 'ana@exemplo.com');
    await app.preencher('input[type=password]', '123456');
    await app.clicar('button[type=submit]');
    await app.estabilizar();

    expect(app.router.url).toBe('/');
    expect(app.tela().querySelector('h1')?.textContent).toContain('Visão geral');
    expect(app.tela().querySelector('mat-toolbar')?.textContent).toContain('Ana Souza');
    expect(app.tela().querySelectorAll('app-item-tarefa').length).toBe(4);

    const aposLogin = app.backend.requisicoes.filter((r) => r.url.endsWith('/tasks'));
    expect(aposLogin[0]?.headers.get('Authorization')).toBe('Bearer token-1');
  });

  it('deve sair, limpar a sessão e voltar a exigir login', async () => {
    const app = await iniciarAplicacao({ logado: true });
    await app.navegar('/');

    await app.clicar('mat-toolbar button', 'Sair');
    expect(app.router.url).toBe('/login');
    expect(localStorage.getItem('painel.sessao')).toBeNull();

    await app.navegar('/tasks');
    expect(app.router.url).toBe('/login');
  });

  it('deve mandar quem já está logado de /login para o dashboard', async () => {
    const app = await iniciarAplicacao({ logado: true });
    await app.navegar('/login');
    expect(app.router.url).toBe('/');
  });
});