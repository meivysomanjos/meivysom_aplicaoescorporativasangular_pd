import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_API } from '@app/core/config/api.config';
import { NovaTarefa, StatusTarefa, Tarefa } from '@app/core/models/tarefa.modelo';

@Injectable({ providedIn: 'root' })
export class TarefaApiServico {
  private readonly http = inject(HttpClient);
  private readonly url = `${URL_API}/tasks`;

  listar(): Observable<Tarefa[]> {
    return this.http.get<Tarefa[]>(this.url);
  }

  buscarPorId(id: number): Observable<Tarefa> {
    return this.http.get<Tarefa>(`${this.url}/${id}`);
  }

  criar(dados: NovaTarefa): Observable<Tarefa> {
    return this.http.post<Tarefa>(this.url, dados);
  }

  atualizar(id: number, dados: NovaTarefa): Observable<Tarefa> {
    return this.http.put<Tarefa>(`${this.url}/${id}`, dados);
  }

  atualizarStatus(id: number, status: StatusTarefa): Observable<Tarefa> {
    return this.http.patch<Tarefa>(`${this.url}/${id}`, { status });
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}