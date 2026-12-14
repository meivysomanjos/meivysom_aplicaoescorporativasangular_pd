import { TestBed } from '@angular/core/testing';
import { criarFiltroComAtraso } from './filtro-com-atraso';

describe('criarFiltroComAtraso', () => {
  afterEach(() => vi.useRealTimers());

  it('deve aplicar o texto só depois do atraso', () => {
    vi.useFakeTimers();
    const filtro = TestBed.runInInjectionContext(() => criarFiltroComAtraso(300));

    filtro.digitado.set('an');
    TestBed.tick();
    vi.advanceTimersByTime(299);
    expect(filtro.aplicado()).toBe('');

    vi.advanceTimersByTime(1);
    expect(filtro.aplicado()).toBe('an');
  });

  it('deve considerar apenas o último texto digitado', () => {
    vi.useFakeTimers();
    const filtro = TestBed.runInInjectionContext(() => criarFiltroComAtraso(300));

    filtro.digitado.set('a');
    TestBed.tick();
    vi.advanceTimersByTime(100);
    filtro.digitado.set('ana');
    TestBed.tick();
    vi.advanceTimersByTime(300);

    expect(filtro.aplicado()).toBe('ana');
  });
});