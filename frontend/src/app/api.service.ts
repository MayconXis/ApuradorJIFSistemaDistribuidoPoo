import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Chave, Classificacao, Cluster, Consistencia, Evento, Partida, Recibo } from './modelos';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  listarChaves(): Observable<Chave[]> {
    return this.http.get<Chave[]>('/api/chaves');
  }

  criarChave(nome: string, modalidade: string, equipes: string[]): Observable<Chave> {
    return this.http.post<Chave>('/api/chaves', { nome, modalidade, equipes });
  }

  partidas(chaveId: string): Observable<Partida[]> {
    return this.http.get<Partida[]>(`/api/chaves/${chaveId}/partidas`);
  }

  classificacao(chaveId: string): Observable<Classificacao> {
    return this.http.get<Classificacao>(`/api/chaves/${chaveId}/classificacao`);
  }

  registrar(partidaId: string, placarMandante: number, placarVisitante: number): Observable<Recibo> {
    const eventoId = 'evt-' + Date.now() + '-' + Math.floor(Math.random() * 1000000000);
    return this.http.post<Recibo>('/api/resultados', { eventoId, partidaId, placarMandante, placarVisitante });
  }

  evento(eventoId: string): Observable<Evento> {
    return this.http.get<Evento>(`/api/eventos/${eventoId}`);
  }

  cluster(): Observable<Cluster> {
    return this.http.get<Cluster>('/api/cluster');
  }

  consistencia(): Observable<Consistencia> {
    return this.http.get<Consistencia>('/api/consistencia');
  }
}

export function mensagemDeErro(erro: HttpErrorResponse): string {
  if (erro.error && erro.error.erro) {
    return erro.error.erro;
  }
  return 'Não consegui falar com o servidor (erro ' + erro.status + ').';
}
