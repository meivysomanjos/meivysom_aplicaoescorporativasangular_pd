import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Usuario } from '@app/core/models/usuario.modelo';
import { USUARIOS_TESTE } from '@app/core/testing/dados-teste';
import { TabelaUsuarios } from './tabela-usuarios';

describe('TabelaUsuarios', () => {
  let fixture: ComponentFixture<TabelaUsuarios>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabelaUsuarios],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TabelaUsuarios);
    fixture.componentRef.setInput('usuarios', USUARIOS_TESTE);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  it('deve mostrar uma linha por usuário e os cabeçalhos', () => {
    expect(elemento.querySelectorAll('tr[mat-row]').length).toBe(3);
    expect(elemento.querySelector('tr[mat-header-row]')?.textContent).toContain('Nome');
    expect(elemento.querySelector('caption')?.textContent).toContain('Lista de usuários');
  });

  it('deve exibir a situação do usuário', () => {
    expect(elemento.textContent).toContain('Inativo');
  });

  it('deve emitir o usuário ao clicar em excluir', () => {
    const emitidos: Usuario[] = [];
    fixture.componentInstance.excluir.subscribe((usuario) => emitidos.push(usuario));
    elemento.querySelector<HTMLButtonElement>('tr[mat-row] button')!.click();
    expect(emitidos).toEqual([USUARIOS_TESTE[0]]);
  });
});