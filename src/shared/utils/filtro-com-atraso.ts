import { Signal, signal, WritableSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

export interface FiltroComAtraso {
  digitado: WritableSignal<string>;
  aplicado: Signal<string>;
}

export function criarFiltroComAtraso(atrasoMs = 300): FiltroComAtraso {
  const digitado = signal('');
  const aplicado = toSignal(
    toObservable(digitado).pipe(debounceTime(atrasoMs), distinctUntilChanged()),
    { initialValue: '' },
  );
  return { digitado, aplicado };
}