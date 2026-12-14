import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const semEspacosVazios: ValidatorFn = (controle: AbstractControl): ValidationErrors | null => {
  const valor: unknown = controle.value;
  const soEspacos = typeof valor === 'string' && valor.length > 0 && valor.trim().length === 0;
  return soEspacos ? { espacosVazios: true } : null;
};