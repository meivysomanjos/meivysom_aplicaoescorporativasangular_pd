import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { FormularioProtegido, guardaFormularioAlterado } from './formulario-alterado.guard';

describe('guardaFormularioAlterado', () => {
  const rota = {} as ActivatedRouteSnapshot;
  const estado = {} as RouterStateSnapshot;

  function executar(alterado: boolean, confirmado?: boolean) {
    const open = vi.fn().mockReturnValue({ afterClosed: () => of(confirmado) });
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: { open } }] });
    const componente: FormularioProtegido = { formularioAlterado: () => alterado };
    const resultado = TestBed.runInInjectionContext(() =>
      guardaFormularioAlterado(componente, rota, estado, estado),
    );
    return { resultado, open };
  }

  it('deve liberar a saída sem perguntar quando o formulário não foi alterado', () => {
    const { resultado, open } = executar(false);
    expect(resultado).toBe(true);
    expect(open).not.toHaveBeenCalled();
  });

  it('deve perguntar e liberar quando o usuário confirma', async () => {
    const { resultado, open } = executar(true, true);
    expect(open).toHaveBeenCalled();
    expect(await firstValueFrom(resultado as Observable<boolean>)).toBe(true);
  });

  it('deve perguntar e bloquear quando o usuário cancela', async () => {
    const { resultado } = executar(true, false);
    expect(await firstValueFrom(resultado as Observable<boolean>)).toBe(false);
  });

  it('deve bloquear quando o diálogo é fechado sem resposta', async () => {
    const { resultado } = executar(true, undefined);
    expect(await firstValueFrom(resultado as Observable<boolean>)).toBe(false);
  });
});