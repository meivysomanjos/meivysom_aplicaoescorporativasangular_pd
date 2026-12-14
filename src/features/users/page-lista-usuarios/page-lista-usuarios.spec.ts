import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageListaUsuarios } from './page-lista-usuarios';

describe('PageListaUsuarios', () => {
  let fixture: ComponentFixture<PageListaUsuarios>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PageListaUsuarios] }).compileComponents();
    fixture = TestBed.createComponent(PageListaUsuarios);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  async function buscar(texto: string): Promise<void> {
    const campo = elemento.querySelector('input')!;
    campo.value = texto;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('deve listar os usuários do serviço', () => {
    expect(elemento.querySelectorAll('li').length).toBe(3);
  });

  it('deve filtrar por nome', async () => {
    await buscar('bruno');
    expect(elemento.querySelectorAll('li').length).toBe(1);
  });

  it('deve mostrar estado vazio sem resultados', async () => {
    await buscar('xyz');
    expect(elemento.textContent).toContain('Nenhum usuário encontrado.');
  });
});