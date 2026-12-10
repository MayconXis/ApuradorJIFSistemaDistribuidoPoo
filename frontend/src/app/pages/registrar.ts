import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { ApiService, mensagemDeErro } from '../api.service';
import { Chave, Partida, Recibo } from '../modelos';

@Component({
  selector: 'app-registrar',
  imports: [FormsModule],
  templateUrl: './registrar.html',
})
export class Registrar {
  private api = inject(ApiService);

  chaves = signal<Chave[]>([]);
  partidas = signal<Partida[]>([]);
  chaveId = signal('');
  partidaId = signal('');
  placarMandante = signal<number | null>(null);
  placarVisitante = signal<number | null>(null);
  mensagem = signal('');
  erro = signal('');

  novoNome = signal('');
  novaModalidade = signal('FUTSAL');
  novasEquipes = signal('');

  partidaAtual = computed(() => this.partidas().find((p) => p.id === this.partidaId()));
  ehVolei = computed(() => this.chaves().find((c) => c.id === this.chaveId())?.modalidade === 'VOLEIBOL');

  constructor() {
    this.carregarChaves('');
  }

  carregarChaves(selecionar: string): void {
    this.api.listarChaves().subscribe({
      next: (lista) => {
        this.chaves.set(lista);
        let id = selecionar;
        if (id === '' && lista.length > 0) {
          id = lista[0].id;
        }
        if (id !== '') {
          this.escolherChave(id);
        }
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  escolherChave(id: string): void {
    this.chaveId.set(id);
    this.api.partidas(id).subscribe({
      next: (lista) => {
        this.partidas.set(lista);
        const semResultado = lista.find((p) => p.estado === 'AGENDADA');
        this.partidaId.set(semResultado ? semResultado.id : lista[0].id);
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  registrar(): void {
    this.erro.set('');
    this.mensagem.set('');
    const pm = this.placarMandante();
    const pv = this.placarVisitante();
    if (pm === null || pv === null) {
      this.erro.set('Informe o placar das duas equipes.');
      return;
    }
    this.api.registrar(this.partidaId(), pm, pv).subscribe({
      next: (recibo) => this.acompanhar(recibo),
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  acompanhar(recibo: Recibo): void {
    const inicio = 'Resultado aceito e gravado. Evento ' + recibo.seq + ', enviado ao worker ' + (recibo.worker ?? 'nenhum') + '.';
    this.mensagem.set(inicio + ' Situação: ' + recibo.estado);
    let tentativas = 0;
    const temporizador = setInterval(() => {
      tentativas++;
      this.api.evento(recibo.eventoId).subscribe((evento) => {
        this.mensagem.set(inicio + ' Situação: ' + evento.estado);
        if (evento.estado !== 'PENDENTE' || tentativas >= 15) {
          clearInterval(temporizador);
          this.escolherChave(this.chaveId());
        }
      });
    }, 1000);
  }

  criarChave(): void {
    this.erro.set('');
    const equipes = this.novasEquipes().split(',');
    this.api.criarChave(this.novoNome(), this.novaModalidade(), equipes).subscribe({
      next: (chave) => {
        this.mensagem.set('Chave criada: ' + chave.nome + ', com ' + chave.equipes.length + ' equipes.');
        this.novoNome.set('');
        this.novasEquipes.set('');
        this.carregarChaves(chave.id);
      },
      error: (e: HttpErrorResponse) => this.erro.set(mensagemDeErro(e)),
    });
  }

  async carregarExemplo(): Promise<void> {
    this.erro.set('');
    try {
      const chave = await firstValueFrom(this.api.criarChave('Chave A (exemplo)', 'FUTSAL', ['IFCE', 'IFG', 'IFSP']));
      await firstValueFrom(this.api.registrar(chave.id + '-J1', 4, 1));
      await firstValueFrom(this.api.registrar(chave.id + '-J3', 3, 1));
      await firstValueFrom(this.api.registrar(chave.id + '-J2', 3, 4));
      this.mensagem.set('Exemplo carregado. Veja a tela Classificação.');
      this.carregarChaves(chave.id);
    } catch (e) {
      this.erro.set(mensagemDeErro(e as HttpErrorResponse));
    }
  }
}
