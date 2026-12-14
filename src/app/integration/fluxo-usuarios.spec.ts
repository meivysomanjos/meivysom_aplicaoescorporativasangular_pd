import { AmbienteIntegracao, iniciarAplicacao } from '@app/core/testing/ambiente-integracao';
import { esperarDebounce } from '@app/core/testing/dados-teste';

describe('Fluxo de usuários', () => {
  let app: AmbienteIntegracao;

  beforeEach(async () => {
    app = await iniciarAplicacao({ logado: true });
  });

  it('deve cadastrar um usuário e mostrá-lo na tabela', async () => {
    await app.navegar('/users/novo');
    await app.preencher('input[formControlName=nome]', 'Daniel Rocha');
    await app.preencher('input[formControlName=email]', 'daniel@exemplo.com');
    await app.clicar('button[type=submit]');

    expect(app.router.url).toBe('/users');
    expect(app.backend.usuarios.at(-1)).toMatchObject({ nome: 'Daniel Rocha', ativo: true });
    expect(app.tela().querySelectorAll('tr[mat-row]').length).toBe(4);
  });

  it('deve recusar e-mail inválido sem chamar a API', async () => {
    await app.navegar('/users/novo');
    await app.preencher('input[formControlName=nome]', 'Daniel Rocha');
    await app.preencher('input[formControlName=email]', 'sem-arroba');
    await app.clicar('button[type=submit]');

    expect(app.tela().textContent).toContain('E-mail inválido.');
    expect(app.backend.requisicoes.some((r) => r.method === 'POST')).toBe(false);
  });

  it('deve filtrar a tabela pela busca, com atraso', async () => {
    await app.navegar('/users');
    await app.preencher('input[type=search]', 'carla');
    expect(app.tela().querySelectorAll('tr[mat-row]').length).toBe(3);

    await esperarDebounce();
    await app.estabilizar();
    expect(app.tela().querySelectorAll('tr[mat-row]').length).toBe(1);
  });

  it('deve mostrar no detalhe as tarefas do usuário e navegar até uma delas', async () => {
    await app.navegar('/users/1');
    expect(app.tela().querySelector('h1')?.textContent).toContain('Ana Souza');
    expect(app.tela().querySelectorAll('li').length).toBe(2);

    await app.clicarNoItem('li', 'Integrar API', 'a');
    expect(app.router.url).toBe('/tasks/3');
  });

  it('deve excluir o usuário depois de confirmar e refletir isso nas tarefas', async () => {
    await app.navegar('/users');
    await app.clicarNoItem('tr[mat-row]', 'Carla Dias', 'button', 'Excluir');
    await app.clicarNoDialogo('Confirmar');
    expect(app.backend.usuarios.length).toBe(2);

    await app.navegar('/tasks');
    const linha = Array.from(app.tela().querySelectorAll('li')).find((li) => li.textContent?.includes('Escrever testes'));
    expect(linha?.textContent).toContain('Sem responsável');
  });

  it('deve levar à página 404 quando o usuário não existe', async () => {
    await app.navegar('/users/999');
    expect(app.router.url).toBe('/404');
  });

  it('deve mostrar a falha da API e carregar depois de "Tentar novamente"', async () => {
    app.backend.falhando = true;
    await app.navegar('/users');
    expect(app.tela().querySelector('[role=alert]')?.textContent).toContain('Não foi possível carregar os usuários.');
    expect(app.tela().querySelectorAll('tr[mat-row]').length).toBe(0);

    app.backend.falhando = false;
    await app.clicar('app-mensagem-erro button', 'Tentar novamente');
    expect(app.tela().querySelectorAll('tr[mat-row]').length).toBe(3);
  });
});
