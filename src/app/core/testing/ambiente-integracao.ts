import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '@app/app.routes';
import { erroHttpInterceptor } from '@app/core/interceptors/erro-http.interceptor';
import { tokenInterceptor } from '@app/core/interceptors/token.interceptor';
import { BackendFalso, criarBackendFalso } from './backend-falso';

const SESSAO_ANA = {
  token: 'token-1',
  usuario: { id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true },
};

export interface AmbienteIntegracao {
  harness: RouterTestingHarness;
  fixture: ComponentFixture<unknown>;
  router: Router;
  backend: BackendFalso;
  loader: HarnessLoader;
  /** Elemento raiz da aplicação renderizada. */
  tela(): HTMLElement;
  navegar(url: string): Promise<void>;
  preencher(seletor: string, valor: string): Promise<void>;
  clicar(seletor: string, texto?: string): Promise<void>;
  clicarNoItem(seletorItem: string, textoDoItem: string, seletorAlvo: string, textoAlvo?: string): Promise<void>;
  clicarNoDialogo(texto: string): Promise<void>;
  estabilizar(): Promise<void>;
}

export async function iniciarAplicacao(opcoes: { logado: boolean }): Promise<AmbienteIntegracao> {
  localStorage.clear();
  if (opcoes.logado) {
    localStorage.setItem('painel.sessao', JSON.stringify(SESSAO_ANA));
  }

  const backend = criarBackendFalso();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      provideHttpClient(withInterceptors([tokenInterceptor, erroHttpInterceptor, backend.interceptor])),
    ],
  });

  const harness = await RouterTestingHarness.create();
  const fixture = harness.fixture;
  const router = TestBed.inject(Router);
  const loader = TestbedHarnessEnvironment.loader(fixture);

  const estabilizar = async (): Promise<void> => {
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const tela = (): HTMLElement => fixture.nativeElement as HTMLElement;

  return {
    harness,
    fixture,
    router,
    backend,
    loader,
    tela,
    estabilizar,
    async navegar(url) {
      await harness.navigateByUrl(url);
      await estabilizar();
    },
    async preencher(seletor, valor) {
      const campo = tela().querySelector<HTMLInputElement | HTMLTextAreaElement>(seletor);
      if (!campo) {
        throw new Error(`Campo não encontrado: ${seletor}`);
      }
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
      await estabilizar();
    },
    async clicar(seletor, texto) {
      const candidatos = Array.from(tela().querySelectorAll<HTMLElement>(seletor));
      const alvo = texto === undefined ? candidatos[0] : candidatos.find((el) => el.textContent?.includes(texto));
      if (!alvo) {
        throw new Error(`Elemento não encontrado: ${seletor} ${texto ?? ''}`);
      }
      alvo.click();
      await estabilizar();
    },
    async clicarNoItem(seletorItem, textoDoItem, seletorAlvo, textoAlvo) {
      const item = Array.from(tela().querySelectorAll<HTMLElement>(seletorItem)).find((el) =>
        el.textContent?.includes(textoDoItem),
      );
      const alvos = Array.from(item?.querySelectorAll<HTMLElement>(seletorAlvo) ?? []);
      const alvo = textoAlvo === undefined ? alvos[0] : alvos.find((el) => el.textContent?.includes(textoAlvo));
      if (!alvo) {
        throw new Error(`Não encontrei ${seletorAlvo} no item "${textoDoItem}"`);
      }
      alvo.click();
      await estabilizar();
    },
    async clicarNoDialogo(texto) {
      // O diálogo abre e fecha de forma assíncrona (animação); por isso esperamos os dois momentos.
      const ultimoDialogo = (): HTMLElement | undefined =>
        Array.from(document.querySelectorAll<HTMLElement>('mat-dialog-container')).at(-1);

      const alvo = await vi.waitFor(() => {
        const botao = Array.from(ultimoDialogo()?.querySelectorAll<HTMLButtonElement>('mat-dialog-actions button') ?? []).find(
          (el) => el.textContent?.includes(texto),
        );
        if (!botao) {
          throw new Error(`Botão do diálogo não encontrado: ${texto}`);
        }
        return botao;
      });
      alvo.click();

      await vi.waitFor(() => {
        if (ultimoDialogo()) {
          throw new Error('O diálogo ainda está aberto');
        }
      });
      await estabilizar();
    },
  };
}