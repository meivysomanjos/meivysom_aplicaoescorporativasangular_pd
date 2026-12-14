import { TestBed } from '@angular/core/testing';
import { EstadoVazio } from './estado-vazio';

describe('EstadoVazio', () => {
  it('deve exibir a mensagem recebida', async () => {
    await TestBed.configureTestingModule({ imports: [EstadoVazio] }).compileComponents();
    const fixture = TestBed.createComponent(EstadoVazio);
    fixture.componentRef.setInput('mensagem', 'Nada por aqui');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nada por aqui');
  });
});