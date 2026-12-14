import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, switchMap, tap, throwError } from 'rxjs';
import { URL_API } from '@app/core/config/api.config';
import { Credencial, Sessao } from '@app/core/models/sessao.modelo';
import { Usuario } from '@app/core/models/usuario.modelo';

const CHAVE_SESSAO = 'painel.sessao';

export class CredenciaisInvalidasErro extends Error {
  constructor() {
    super('E-mail ou senha inválidos.');
    this.name = 'CredenciaisInvalidasErro';
  }
}

function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }
  const candidato = valor as Record<string, unknown>;
  return (
    typeof candidato['token'] === 'string' &&
    typeof candidato['usuario'] === 'object' &&
    candidato['usuario'] !== null
  );
}

function lerSessaoSalva(): Sessao | null {
  const texto = localStorage.getItem(CHAVE_SESSAO);
  if (texto === null) {
    return null;
  }
  try {
    const bruto: unknown = JSON.parse(texto);
    return ehSessao(bruto) ? bruto : null;
  } catch {
    return null;
  }
}

/**
 * Login simulado: e-mail e senha no json-server que guarda um token fictício.
 * Os dados para login estao no arquivo db.json
 */
@Injectable({ providedIn: 'root' })
export class AutenticacaoServico {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly sessao = signal<Sessao | null>(lerSessaoSalva());

  readonly usuarioLogado = computed<Usuario | null>(() => this.sessao()?.usuario ?? null);
  readonly estaAutenticado = computed<boolean>(() => this.sessao() !== null);
  readonly token = computed<string | null>(() => this.sessao()?.token ?? null);

  entrar(email: string, senha: string): Observable<Usuario> {
    const params = new HttpParams().set('email', email).set('senha', senha);

    return this.http.get<Credencial[]>(`${URL_API}/credentials`, { params }).pipe(
      switchMap((credenciais) => {
        const credencial = credenciais[0];
        if (credencial === undefined) {
          return throwError(() => new CredenciaisInvalidasErro());
        }
        return this.http.get<Usuario>(`${URL_API}/users/${credencial.usuarioId}`);
      }),
      tap((usuario) => this.iniciarSessao(usuario)),
    );
  }

  sair(): void {
    this.sessao.set(null);
    localStorage.removeItem(CHAVE_SESSAO);
    void this.router.navigate(['/login']);
  }

  private iniciarSessao(usuario: Usuario): void {
    const sessao: Sessao = { token: `token-${usuario.id}`, usuario };
    this.sessao.set(sessao);
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  }
}