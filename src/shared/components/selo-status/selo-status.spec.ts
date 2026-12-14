import { TestBed } from '@angular/core/testing';
import { StatusTarefa } from '@app/core/models/tarefa.modelo';
import { SeloStatus } from './selo-status';

describe('SeloStatus', () => {
  async function renderizar(status: StatusTarefa): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [SeloStatus] }).compileComponents();
    const fixture = TestBed.createComponent(SeloStatus);
    fixture.componentRef.setInput('status', status);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('deve exibir "Pendente"', async () => {
    expect((await renderizar('pendente')).textContent).toContain('Pendente');
  });

  it('deve exibir "Em andamento"', async () => {
    expect((await renderizar('em-andamento')).textContent).toContain('Em andamento');
  });

  it('deve exibir "Concluída" com cor verde', async () => {
    const elemento = await renderizar('concluida');
    expect(elemento.textContent).toContain('Concluída');
    expect(elemento.querySelector('span')?.classList.contains('bg-green-100')).toBe(true);
  });
});