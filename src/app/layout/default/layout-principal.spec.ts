import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { URL_API } from '@app/core/config/api.config';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';
import { LayoutPrincipal } from './layout-principal';

describe('LayoutPrincipal', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LayoutPrincipal],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
  });

  it('deve exibir o título e os links de navegação', async () => {
    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('mat-toolbar')?.textContent).toContain('Painel Administrativo');
    expect(elemento.querySelectorAll('nav a').length).toBe(3);
  });

  it('deve mostrar o usuário logado e permitir sair', async () => {
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(AutenticacaoServico).entrar('ana@exemplo.com', '123456').subscribe();
    http.expectOne((r) => r.url === `${URL_API}/credentials`).flush([{ id: 1, email: 'ana@exemplo.com', senha: '123456', usuarioId: 1 }]);
    http.expectOne(`${URL_API}/users/1`).flush({ id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true });

    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Ana Souza');

    elemento.querySelector<HTMLButtonElement>('mat-toolbar button')!.click();
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });
});