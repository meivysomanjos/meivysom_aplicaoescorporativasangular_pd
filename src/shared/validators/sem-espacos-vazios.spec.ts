import { FormControl } from '@angular/forms';
import { semEspacosVazios } from './sem-espacos-vazios';

describe('semEspacosVazios', () => {
  it('deve rejeitar texto só com espaços', () => {
    expect(semEspacosVazios(new FormControl('   '))).toEqual({ espacosVazios: true });
  });

  it('deve aceitar texto com conteúdo', () => {
    expect(semEspacosVazios(new FormControl(' Ana '))).toBeNull();
  });

  it('deve aceitar campo vazio (quem exige preenchimento é o required)', () => {
    expect(semEspacosVazios(new FormControl(''))).toBeNull();
  });
});