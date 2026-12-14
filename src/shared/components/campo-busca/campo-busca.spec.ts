import { TestBed } from '@angular/core/testing';
import { CampoBusca } from './campo-busca';

describe('CampoBusca', () => {
  it('deve emitir o texto digitado', async () => {
    await TestBed.configureTestingModule({ imports: [CampoBusca] }).compileComponents();
    const fixture = TestBed.createComponent(CampoBusca);
    fixture.componentRef.setInput('rotulo', 'Buscar');
    await fixture.whenStable();

    const textos: string[] = [];
    fixture.componentInstance.buscar.subscribe((texto) => textos.push(texto));

    const campo = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    campo.value = 'api';
    campo.dispatchEvent(new Event('input'));

    expect(textos).toEqual(['api']);
  });
});