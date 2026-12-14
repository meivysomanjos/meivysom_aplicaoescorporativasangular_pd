import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { URL_TAREFAS, URL_USUARIOS, USUARIOS_TESTE } from '@app/core/testing/dados-teste';
import { guardaTarefaExistente, guardaUsuarioExistente } from './registro-existente.guard';

describe('guardas de registro existente', () => {
  let http: HttpTestingController;
  let router: Router;
  const estado = {} as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  function rotaComId(id: string): ActivatedRouteSnapshot {
    return { paramMap: convertToParamMap({ id }) } as ActivatedRouteSnapshot;
  }

  function executar(guarda: typeof guardaUsuarioExistente, id: string): Observable<boolean | UrlTree> {
    return TestBed.runInInjectionContext(
      () => guarda(rotaComId(id), estado) as Observable<boolean | UrlTree>,
    );
  }

  it('deve liberar quando o usuário existe', async () => {
    const resultado = firstValueFrom(executar(guardaUsuarioExistente, '1'));
    http.expectOne(`${URL_USUARIOS}/1`).flush(USUARIOS_TESTE[0]!);
    expect(await resultado).toBe(true);
  });

  it('deve mandar para /404 quando a API responde 404', async () => {
    const resultado = firstValueFrom(executar(guardaUsuarioExistente, '999'));
    http.expectOne(`${URL_USUARIOS}/999`).flush('não existe', { status: 404, statusText: 'Not Found' });
    expect(router.serializeUrl((await resultado) as UrlTree)).toBe('/404');
  });

  it('deve mandar para /404 quando o id não é um número válido, sem chamar a API', async () => {
    const resultado = await firstValueFrom(executar(guardaTarefaExistente, 'abc'));
    http.expectNone(`${URL_TAREFAS}/abc`);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/404');
  });

  it('deve liberar a página quando a API está fora do ar (a página mostra o erro)', async () => {
    const resultado = firstValueFrom(executar(guardaTarefaExistente, '3'));
    http.expectOne(`${URL_TAREFAS}/3`).flush('erro', { status: 500, statusText: 'Erro' });
    expect(await resultado).toBe(true);
  });
});