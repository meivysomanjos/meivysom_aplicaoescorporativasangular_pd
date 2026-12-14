import { BreakpointObserver } from '@angular/cdk/layout';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { URL_API } from '@app/core/config/api.config';
import { AutenticacaoServico } from '@app/core/services/autenticacao.servico';
import { LayoutPrincipal } from './layout-principal';

describe('LayoutPrincipal', () => {
  async function configurar(celular: boolean): Promise<void> {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LayoutPrincipal],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: BreakpointObserver,
          useValue: { observe: () => of({ matches: celular, breakpoints: {} }) },
        },
      ],
    }).compileComponents();
  }

  it('deve exibir o título e os links de navegação', async () => {
    await configurar(false);
    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('mat-toolbar')?.textContent).toContain('Painel Administrativo');
    expect(elemento.querySelectorAll('nav a').length).toBe(3);
  });

  it('deve oferecer o link para pular direto ao conteúdo', async () => {
    await configurar(false);
    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('a[href="#conteudo"]')).not.toBeNull();
    expect(elemento.querySelector('main#conteudo')).not.toBeNull();
  });

  it('no desktop, deve mostrar o menu lateral fixo e não mostrar o botão de menu', async () => {
    await configurar(false);
    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('button[aria-label="Abrir menu"]')).toBeNull();
    expect(elemento.querySelector('mat-sidenav')?.classList.contains('mat-drawer-side')).toBe(true);
  });

  it('no celular, deve mostrar o botão de menu e a gaveta sobreposta', async () => {
    await configurar(true);
    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('button[aria-label="Abrir menu"]')).not.toBeNull();
    expect(elemento.querySelector('mat-sidenav')?.classList.contains('mat-drawer-over')).toBe(true);
  });

  it('deve mostrar o usuário logado e permitir sair', async () => {
    await configurar(false);
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(AutenticacaoServico).entrar('ana@exemplo.com', '123456').subscribe();
    http
      .expectOne((r) => r.url === `${URL_API}/credentials`)
      .flush([{ id: 1, email: 'ana@exemplo.com', senha: '123456', usuarioId: 1 }]);
    http.expectOne(`${URL_API}/users/1`).flush({ id: 1, nome: 'Ana Souza', email: 'ana@exemplo.com', ativo: true });

    const fixture = TestBed.createComponent(LayoutPrincipal);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Ana Souza');

    const sair = Array.from(elemento.querySelectorAll<HTMLButtonElement>('mat-toolbar button')).find((b) =>
      b.textContent?.includes('Sair'),
    )!;
    sair.click();
    expect(navegar).toHaveBeenCalledWith(['/login']);
  });
});