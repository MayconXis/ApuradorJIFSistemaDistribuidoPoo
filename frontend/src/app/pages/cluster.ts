import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, inject, signal } from '@angular/core';

import { ApiService, mensagemDeErro } from '../api.service';
import { Cluster as Painel, Consistencia } from '../modelos';

@Component({
  selector: 'app-cluster',
  templateUrl: './cluster.html',
})
export class Cluster implements OnDestroy {
  private api = inject(ApiService);
  private temporizador = setInterval(() => this.atualizar(), 2000);

  painel = signal<Painel | null>(null);
  consistencia = signal<Consistencia | null>(null);
  erro = signal('');

  constructor() {
    this.atualizar();
  }

  ngOnDestroy(): void {
    clearInterval(this.temporizador);
  }

  atualizar(): void {
    this.api.cluster().subscribe({
      next: (painel) => {
        this.painel.set(painel);
        this.erro.set('');
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  conferir(): void {
    this.api.consistencia().subscribe({
      next: (resultado) => this.consistencia.set(resultado),
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  vivos(painel: Painel): number {
    return painel.workers.filter((w) => w.estado === 'VIVO').length;
  }

  corDoEstado(estado: string): string {
    if (estado === 'VIVO') {
      return 'ok';
    }
    if (estado === 'SUSPEITO') {
      return 'warn';
    }
    return 'bad';
  }

  segundos(ms: number): string {
    return (ms / 1000).toFixed(1).replace('.', ',') + ' s';
  }
}
