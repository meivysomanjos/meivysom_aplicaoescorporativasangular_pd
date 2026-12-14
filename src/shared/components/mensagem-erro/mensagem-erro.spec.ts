import { TestBed } from '@angular/core/testing';
import { MensagemErro } from './mensagem-erro';

describe('MensagemErro', () => {
  it('deve exibir a mensagem e emitir ao tentar novamente', async () => {
    await TestBed.configureTestingModule({ imports: [MensagemErro] }).compileComponents();
    const fixture = TestBed.createComponent(MensagemErro);
    fixture.componentRef.setInput('mensagem', 'Falhou');
    await fixture.whenStable();

    let emitido = false;
    fixture.componentInstance.tentarNovamente.subscribe(() => (emitido = true));
    const elemento = fixture.nativeElement as HTMLElement;
    elemento.querySelector('button')!.click();

    expect(elemento.querySelector('[role=alert]')?.textContent).toContain('Falhou');
    expect(emitido).toBe(true);
  });
});