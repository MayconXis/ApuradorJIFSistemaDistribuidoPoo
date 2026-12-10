export interface Chave {
  id: string;
  nome: string;
  modalidade: string;
  equipes: string[];
  versao: number;
}

export interface Partida {
  id: string;
  mandante: string;
  visitante: string;
  estado: string;
  placarMandante: number;
  placarVisitante: number;
}

export interface Posicao {
  colocacao: number;
  equipe: string;
  pontos: number;
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  pro: number;
  contra: number;
  saldo: number;
  criterio: string;
}

export interface Classificacao {
  chaveId: string;
  nome: string;
  versao: number;
  posicoes: Posicao[];
}

export interface Recibo {
  eventoId: string;
  seq: number;
  novo: boolean;
  worker: string | null;
  estado: string;
}

export interface Evento {
  eventoId: string;
  estado: string;
  worker: string | null;
  motivo: string | null;
}

export interface Worker {
  id: string;
  estado: string;
  silencioMs: number;
  chaves: string[];
}

export interface Cluster {
  workers: Worker[];
  teto: number;
  totalDeChaves: number;
  pontosPorWorker: number;
  folga: number;
  tempoLimiteMs: number;
  mudancas: string[];
}

export interface Consistencia {
  eventos: number;
  pendentes: number;
  aplicados: number;
  superados: number;
  aplicadosMaisDeUmaVez: number;
  chaves: number;
  chavesInconsistentes: number;
}
