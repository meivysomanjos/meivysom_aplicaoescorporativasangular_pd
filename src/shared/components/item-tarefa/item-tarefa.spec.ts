import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TarefaExibida } from '@app/core/models/tarefa-exibida.modelo';
import { ItemTarefa } from './item-tarefa';

const ITEM: TarefaExibida = {
  tarefa: { id: 7, titulo: 'Revisar código', descricao: '', status: 'pendente', usuarioId: 1 },
  responsavel: 'Ana Souza',
};

describe('ItemTarefa', () => {
  let fixture: ComponentFixture<ItemTarefa>;
  let elemento: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ItemTarefa] }).compileComponents();
    fixture = TestBed.createComponent(ItemTarefa);
    fixture.componentRef.setInput('item', ITEM);
    await fixture.whenStable();
    elemento = fixture.nativeElement as HTMLElement;
  });

  it('deve exibir título e responsável', () => {
    expect(elemento.textContent).toContain('Revisar código');
    expect(elemento.textContent).toContain('Ana Souza');
  });

  it('deve emitir o id ao avançar', () => {
    const ids: number[] = [];
    fixture.componentInstance.avancar.subscribe((id) => ids.push(id));
    elemento.querySelector('button')!.click();
    expect(ids).toEqual([7]);
  });

  it('deve ocultar o botão quando a tarefa está concluída', async () => {
    fixture.componentRef.setInput('item', { ...ITEM, tarefa: { ...ITEM.tarefa, status: 'concluida' } });
    await fixture.whenStable();
    expect(elemento.querySelector('button')).toBeNull();
  });
});