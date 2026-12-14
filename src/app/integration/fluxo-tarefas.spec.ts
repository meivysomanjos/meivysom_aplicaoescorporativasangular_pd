import { MatSelectHarness } from '@angular/material/select/testing';
import { AmbienteIntegracao, iniciarAplicacao } from '@app/core/testing/ambiente-integracao';

describe('Fluxo de tarefas', () => {
  let app: AmbienteIntegracao;

  beforeEach(async () => {
    app = await iniciarAplicacao({ logado: true });
  });

  async function escolherResponsavel(nome: string): Promise<void> {
    const select = await app.loader.getHarness(MatSelectHarness.with({ selector: '[formControlName=usuarioId]' }));
    await select.open();
    await select.clickOptions({ text: nome });
    await app.estabilizar();
  }

  it('deve criar uma tarefa pelo formulário e mostrá-la na lista', async () => {
    await app.navegar('/tasks/novo');
    await app.preencher('input[formControlName=titulo]', 'Escrever o README');
    await app.preencher('textarea[formControlName=descricao]', 'Documentar a arquitetura');
    await escolherResponsavel('Bruno Lima');
    await app.clicar('button[type=submit]');

    expect(app.router.url).toBe('/tasks');
    expect(app.backend.tarefas.length).toBe(5);
    expect(app.backend.tarefas.at(-1)).toMatchObject({
      titulo: 'Escrever o README',
      status: 'pendente',
      usuarioId: 2,
    });
    expect(app.tela().textContent).toContain('Escrever o README');
    expect(app.tela().textContent).toContain('Responsável: Bruno Lima');
  });

  it('não deve enviar o formulário inválido e deve mostrar os erros', async () => {
    await app.navegar('/tasks/novo');
    await app.clicar('button[type=submit]');

    expect(app.router.url).toBe('/tasks/novo');
    expect(app.backend.requisicoes.some((r) => r.method === 'POST')).toBe(false);
    expect(app.tela().textContent).toContain('Informe o título.');
    expect(app.tela().textContent).toContain('Selecione o responsável.');
  });

  it('deve editar uma tarefa existente carregando os valores atuais', async () => {
    await app.navegar('/tasks/3/editar');
    expect(app.tela().querySelector<HTMLInputElement>('input[formControlName=titulo]')?.value).toBe('Integrar API');

    await app.preencher('input[formControlName=titulo]', 'Integrar a API REST');
    await app.clicar('button[type=submit]');

    expect(app.router.url).toBe('/tasks');
    expect(app.backend.tarefas.find((t) => t.id === 3)?.titulo).toBe('Integrar a API REST');
    expect(app.tela().textContent).toContain('Integrar a API REST');
  });

  it('deve refletir o status avançado no dashboard e manter o dado ao trocar de tela', async () => {
    await app.navegar('/');
    await app.clicarNoItem('li', 'Integrar API', 'button', 'Avançar status');
    expect(app.backend.tarefas.find((t) => t.id === 3)?.status).toBe('em-andamento');

    await app.navegar('/tasks');
    const linha = Array.from(app.tela().querySelectorAll('li')).find((li) => li.textContent?.includes('Integrar API'));
    expect(linha?.textContent).toContain('Em andamento');
  });

  it('deve excluir uma tarefa depois de confirmar no diálogo', async () => {
    await app.navegar('/tasks');
    await app.clicarNoItem('li', 'Escrever testes', 'button', 'Excluir');
    await app.clicarNoDialogo('Confirmar');

    expect(app.backend.tarefas.some((t) => t.id === 4)).toBe(false);
    expect(app.tela().textContent).not.toContain('Escrever testes');
  });

  it('deve manter a tarefa quando o usuário cancela a exclusão', async () => {
    await app.navegar('/tasks');
    await app.clicarNoItem('li', 'Escrever testes', 'button', 'Excluir');
    await app.clicarNoDialogo('Cancelar');

    expect(app.backend.tarefas.length).toBe(4);
    expect(app.tela().textContent).toContain('Escrever testes');
  });

  it('deve abrir o detalhe de uma tarefa pela lista', async () => {
    await app.navegar('/tasks');
    await app.clicarNoItem('li', 'Integrar API', 'a', 'Detalhes');
    expect(app.router.url).toBe('/tasks/3');
    expect(app.tela().querySelector('h1')?.textContent).toContain('Integrar API');
  });

  it('deve levar à página 404 quando a tarefa não existe', async () => {
    await app.navegar('/tasks/999');
    expect(app.router.url).toBe('/404');
    expect(app.tela().textContent).toContain('Página não encontrada');
  });

  it('deve pedir confirmação ao sair do formulário alterado e permitir ficar', async () => {
    await app.navegar('/tasks/novo');
    await app.preencher('input[formControlName=titulo]', 'Rascunho');

    const saida = app.router.navigateByUrl('/tasks');
    await app.clicarNoDialogo('Cancelar');
    await saida;

    expect(app.router.url).toBe('/tasks/novo');
    expect(app.tela().querySelector<HTMLInputElement>('input[formControlName=titulo]')?.value).toBe('Rascunho');

    const segundaSaida = app.router.navigateByUrl('/tasks');
    await app.clicarNoDialogo('Confirmar');
    await segundaSaida;
    expect(app.router.url).toBe('/tasks');
  });
});
