import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiService, mensagemDeErro } from '../api.service';
import { Chave, Classificacao as Tabela, Partida } from '../modelos';

@Component({
  selector: 'app-classificacao',
  imports: [FormsModule],
  templateUrl: './classificacao.html',
})
export class Classificacao implements OnDestroy {
  private api = inject(ApiService);
  private temporizador = setInterval(() => this.atualizar(), 2000);

  chaves = signal<Chave[]>([]);
  chaveId = signal('');
  tabela = signal<Tabela | null>(null);
  partidas = signal<Partida[]>([]);
  erro = signal('');

  constructor() {
    this.api.listarChaves().subscribe({
      next: (lista) => {
        this.chaves.set(lista);
        if (lista.length > 0) {
          this.escolherChave(lista[0].id);
        }
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.temporizador);
  }

  escolherChave(id: string): void {
    this.chaveId.set(id);
    this.tabela.set(null);
    this.atualizar();
  }

  atualizar(): void {
    if (this.chaveId() === '') {
      return;
    }
    this.api.classificacao(this.chaveId()).subscribe({
      next: (tabela) => {
        this.tabela.set(tabela);
        this.erro.set('');
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
    this.api.partidas(this.chaveId()).subscribe((lista) => this.partidas.set(lista));
  }

  saldo(valor: number): string {
    return valor > 0 ? '+' + valor : '' + valor;
  }
}
