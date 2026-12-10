import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE || 'http://localhost:8080';
const SAIDA = __ENV.SAIDA || 'carga/resultados';
const USUARIOS = parseInt(__ENV.USUARIOS || '200');

export const options = {
  scenarios: {
    consultas: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '20s', target: USUARIOS },
        { duration: '60s', target: USUARIOS },
        { duration: '10s', target: 0 },
      ],
    },
  },
  thresholds: {
    'http_req_failed{tipo:consulta}': ['rate<0.01'],
    'http_req_duration{tipo:consulta}': ['p(95)<300'],
  },
};

export function setup() {
  const chaves = http.get(`${BASE}/api/chaves`).json();
  if (chaves.length === 0) {
    throw new Error('Nenhuma chave cadastrada. Rode antes a rajada ou crie uma chave pela interface.');
  }
  return { ids: chaves.map((c) => c.id) };
}

export default function (dados) {
  const id = dados.ids[Math.floor(Math.random() * dados.ids.length)];
  const r = http.get(`${BASE}/api/chaves/${id}/classificacao`, { tags: { tipo: 'consulta' } });
  check(r, { 'consulta respondida': (x) => x.status === 200 });
  sleep(2);
}

export function handleSummary(data) {
  const v = (n) => (data.metrics[n] ? data.metrics[n].values : {});
  const linhas = [
    'Consultas simultâneas',
    `base: ${BASE}  usuários virtuais no pico: ${USUARIOS}`,
    `consultas: ${v('http_reqs').count || 0}`,
    `latência p50: ${(v('http_req_duration{tipo:consulta}').med || 0).toFixed(1)} ms`,
    `latência p95: ${(v('http_req_duration{tipo:consulta}')['p(95)'] || 0).toFixed(1)} ms`,
    `falhas: ${((v('http_req_failed{tipo:consulta}').rate || 0) * 100).toFixed(2)}%`,
  ];
  const marca = Date.now();
  return {
    stdout: linhas.join('\n') + '\n',
    [`${SAIDA}/consultas-${marca}.txt`]: linhas.join('\n') + '\n',
  };
}
