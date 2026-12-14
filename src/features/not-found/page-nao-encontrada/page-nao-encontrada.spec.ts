import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageNaoEncontrada } from './page-nao-encontrada';

describe('PageNaoEncontrada', () => {
  it('deve avisar e oferecer o caminho de volta', async () => {
    await TestBed.configureTestingModule({
      imports: [PageNaoEncontrada],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(PageNaoEncontrada);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('h1')?.textContent).toContain('Página não encontrada');
    expect(elemento.querySelector('a')?.getAttribute('href')).toBe('/');
  });
});