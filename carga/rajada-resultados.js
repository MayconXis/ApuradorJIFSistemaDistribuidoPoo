import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';
import { Counter } from 'k6/metrics';

const BASE = __ENV.BASE || 'http://localhost:8080';
const SAIDA = __ENV.SAIDA || 'carga/resultados';
const CHAVES = parseInt(__ENV.CHAVES || '30');
const TAXA = parseInt(__ENV.TAXA || '40');
const DURACAO = __ENV.DURACAO || '60s';
const REPETIR = parseFloat(__ENV.REPETIR || '0.10');
const MODALIDADES = ['FUTSAL', 'HANDEBOL', 'VOLEIBOL'];
const JSON_H = { headers: { 'Content-Type': 'application/json' } };

const novos = new Counter('eventos_novos');
const reenvios = new Counter('reenvios');
const reenviosReconhecidos = new Counter('reenvios_reconhecidos');

export const options = {
  scenarios: {
    rajada: {
      executor: 'constant-arrival-rate',
      rate: TAXA,
      timeUnit: '1s',
      duration: DURACAO,
      preAllocatedVUs: 50,
      maxVUs: 300,
    },
  },
  teardownTimeout: '300s',
  thresholds: {
    'http_reqs{tipo:registro}': ['count>0'],
    'http_req_failed{tipo:registro}': ['rate<0.01'],
    'http_req_duration{tipo:registro}': ['p(95)<500'],
    'checks{fase:consistencia}': ['rate==1'],
  },
};

function placarAleatorio(modalidade) {
  if (modalidade === 'VOLEIBOL') {
    const perdedor = Math.random() < 0.5 ? 0 : 1;
    return Math.random() < 0.5
      ? { placarMandante: 2, placarVisitante: perdedor }
      : { placarMandante: perdedor, placarVisitante: 2 };
  }
  const maximo = modalidade === 'HANDEBOL' ? 35 : 8;
  return {
    placarMandante: Math.floor(Math.random() * maximo),
    placarVisitante: Math.floor(Math.random() * maximo),
  };
}

export function setup() {
  const rodada = __ENV.RODADA || String(Date.now());
  const partidas = [];
  for (let i = 0; i < CHAVES; i++) {
    const modalidade = MODALIDADES[i % MODALIDADES.length];
    const equipes = [];
    for (let e = 0; e < 3 + (i % 3); e++) {
      equipes.push(`IF${String.fromCharCode(65 + e)}${i}`);
    }
    const r = http.post(`${BASE}/api/chaves`, JSON.stringify({
      id: `k6-${rodada}-${i}`, nome: `Carga ${i}`, modalidade, equipes,
    }), JSON_H);
    check(r, { 'chave criada': (x) => x.status === 201 });
    for (const jogo of http.get(`${BASE}/api/chaves/k6-${rodada}-${i}/partidas`).json()) {
      partidas.push({ id: jogo.id, modalidade });
    }
  }
  return { partidas, rodada };
}

export default function (dados) {
  const iteracao = exec.scenario.iterationInTest;
  const repetir = iteracao > 0 && Math.random() < REPETIR;
  const numero = repetir ? Math.floor(Math.random() * iteracao) : iteracao;
  const partida = dados.partidas[numero % dados.partidas.length];
  const corpo = Object.assign({ eventoId: `k6-${dados.rodada}-e${numero}`, partidaId: partida.id }, placarAleatorio(partida.modalidade));

  const r = http.post(`${BASE}/api/resultados`, JSON.stringify(corpo), Object.assign({ tags: { tipo: 'registro' } }, JSON_H));
  if (!check(r, { 'resultado aceito (202)': (x) => x.status === 202 })) {
    return;
  }
  const recibo = r.json();
  if (repetir) {
    reenvios.add(1);
    if (recibo.novo === false) {
      reenviosReconhecidos.add(1);
    }
  } else if (recibo.novo === true) {
    novos.add(1);
  }
}

export function teardown() {
  let conferencia = null;
  for (let i = 0; i < 120; i++) {
    conferencia = http.get(`${BASE}/api/consistencia`).json();
    if (conferencia.pendentes === 0) {
      break;
    }
    sleep(1);
  }
  console.log(`conferência no fim: ${JSON.stringify(conferencia)}`);
  check(conferencia, {
    'nenhum evento pendente': (k) => k.pendentes === 0,
    'nenhum evento aplicado duas vezes': (k) => k.aplicadosMaisDeUmaVez === 0,
    'nenhuma tabela divergente': (k) => k.chavesInconsistentes === 0,
  }, { fase: 'consistencia' });
}

export function handleSummary(data) {
  const m = (nome) => (data.metrics[nome] ? data.metrics[nome].values : {});
  const linhas = [
    'Rajada de resultados',
    `base: ${BASE}  taxa: ${TAXA}/s  duração: ${DURACAO}  chaves: ${CHAVES}`,
    `registros enviados: ${m('http_reqs{tipo:registro}').count || 0}`,
    `eventos novos aceitos: ${m('eventos_novos').count || 0}`,
    `reenvios: ${m('reenvios').count || 0}, reconhecidos como repetidos: ${m('reenvios_reconhecidos').count || 0}`,
    `latência do registro p95: ${(m('http_req_duration{tipo:registro}')['p(95)'] || 0).toFixed(1)} ms`,
    `falhas no registro: ${((m('http_req_failed{tipo:registro}').rate || 0) * 100).toFixed(2)}%`,
    `checks de consistência: ${((m('checks{fase:consistencia}').rate || 0) * 100).toFixed(0)}%`,
  ];
  return {
    stdout: linhas.join('\n') + '\n',
    [`${SAIDA}/rajada-${Date.now()}.txt`]: linhas.join('\n') + '\n',
  };
}
