const { notas } = require("./notas.js");
const D = require("./comum.js").novoDeck({ titulo: "Apuração de competições do JIF: Sistemas Distribuídos", notas, disciplina: "Sistemas Distribuídos" });
const { pres, S, REG, MONO, INK, MUTED, LINE, ACCENT, AMBER, RED, GREENFILL, GRAYFILL, WHITE } = D;
const { tx, linha, lista, tabela, comp, codigo, lamina, proximaNota, salvar } = D;

const OUT = process.argv[2] || "apresentacao-sd.pptx";
const b = (text) => ({ text, options: { bold: true } });
const n = (text) => ({ text });

pres.addSection({ title: "Abertura" });
D.capa({ secao: "Abertura", kicker: "Sistemas Distribuídos · Projeto final",
  subtitulo: "Apuração distribuída, com balanceamento e tolerância a falhas",
  pergunta: "As três terminaram com 3 pontos. Quem fica em 1º?" });

pres.addSection({ title: "Proposta" });
{
  const s = lamina("CONTEUDO", "Proposta", "", "Por que distribuir a apuração",
    "Fonte: " + REG + ", Art. 135, parágrafo único.");
  const y0 = 2.95, xa = 0.7, xb = 12.6;
  linha(s, xa, y0, xb, y0, { color: MUTED, width: 1.5, seta: true });
  linha(s, 6.6, y0, 11.4, y0, { color: ACCENT, width: 5 });
  tx(s, "2 horas para protestar", 6.6, y0 - 0.45, 4.8, 0.32, { fontSize: 14, bold: true, color: ACCENT });
  const marcos = [
    { x: 0.9, w: 2.5, t: "Fim da rodada", rot: "Pico de escrita", d: "Vários resultados chegam juntos" },
    { x: 3.7, w: 2.5, t: "Tabela publicada", rot: "Pico de leitura", d: "Muita gente consulta ao mesmo tempo" },
    { x: 6.6, w: 2.7, t: "Prazo de protesto", rot: "Art. 135", d: "Até 2 h depois da partida coletiva" },
    { x: 9.6, w: 3.1, t: "Protesto aceito", rot: "Recálculo", d: "Retifica o placar e recalcula a chave" },
  ];
  marcos.forEach((m) => {
    s.addShape(S.OVAL, { x: m.x - 0.09, y: y0 - 0.09, w: 0.18, h: 0.18, fill: { color: INK }, line: { color: WHITE, width: 1 } });
    tx(s, m.t, m.x - 0.09, 1.75, m.w, 0.4, { fontSize: 19, bold: true, valign: "bottom" });
    tx(s, m.rot, m.x - 0.09, y0 + 0.3, m.w, 0.3, { fontSize: 13, italic: true, color: MUTED });
    tx(s, m.d, m.x - 0.09, y0 + 0.65, m.w, 0.9, { fontSize: 16 });
  });
  tx(s, "O regulamento não define o efeito do protesto", 9.51, y0 + 1.5, 3.1, 0.5, { fontSize: 12, color: MUTED });
  linha(s, 0.6, 5.5, 12.73, 5.5, { color: LINE, width: 1 });
  tx(s, [{ text: "O objetivo é a tabela continuar disponível e correta quando um processo cai.", options: { bold: true, breakLine: true } }, { text: "A conta de uma chave é leve." }], 0.6, 5.65, 12.13, 0.9, { fontSize: 21 });
}

{
  const s = lamina("CONTEUDO", "Proposta", "", "O caminho de um resultado",
    "Fluxo implementado nos módulos dispatcher e worker. Diagrama de sequência: docs/diagramas/06.");
  const passos = [
    ["Mesário", "Registra o placar na tela"],
    ["Gateway", "Valida pela regra e grava no banco"],
    ["Dispatcher", "Escolhe o worker dono da chave"],
    ["RabbitMQ", "Entrega um aviso na fila desse worker"],
    ["Worker", "Trava a chave, aplica e recalcula"],
    ["Tela", "Mostra a posição e o critério decisivo"],
  ];
  const x0 = 0.6, passo = 2.05;
  linha(s, 0.6, 1.75, 12.73, 1.75, { color: INK, width: 1.5 });
  passos.forEach(([quem, oque], i) => {
    const x = x0 + i * passo;
    tx(s, String(i + 1), x, 1.9, 1.8, 0.45, { fontSize: 22, bold: true, color: ACCENT });
    tx(s, quem, x, 2.45, 1.9, 0.45, { fontSize: 20, bold: true });
    tx(s, oque, x, 2.95, 1.85, 1.3, { fontSize: 16 });
  });
  linha(s, 0.6, 4.7, 12.73, 4.7, { color: LINE, width: 1 });
  tx(s, "O Gateway só responde (HTTP 202) depois do passo 2", 0.6, 4.9, 12.13, 0.55, { fontSize: 24, bold: true });
  tx(s, "Se fila ou worker falharem, o resultado já está gravado.", 0.6, 5.55, 12.13, 0.5, { fontSize: 18 });
}

pres.addSection({ title: "Arquitetura" });
{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Arquitetura",
    "Verde: código da equipe. Cinza: infraestrutura. Diagramas de componentes e implantação: docs/diagramas/04 e 05.");
  s.addShape(S.RECTANGLE, { x: 3.0, y: 1.6, w: 9.75, h: 5.05, fill: { color: WHITE }, line: { color: MUTED, width: 1.25, dashType: "dash" } });
  tx(s, "k3s (VIM)", 3.2, 1.68, 2.5, 0.3, { fontSize: 13, bold: true, color: MUTED });
  comp(s, "nosso", 0.6, 3.35, 1.95, 1.2, "Angular", ["navegador"]);
  comp(s, "nosso", 3.6, 3.2, 2.55, 1.5, "Gateway e Dispatcher", ["Spring Boot", "anel e detector"]);
  s.addShape(S.RECTANGLE, { x: 7.0, y: 2.3, w: 2.3, h: 3.3, fill: { color: GRAYFILL }, line: { color: "9E9E9E", width: 1.25 } });
  tx(s, "RabbitMQ", 7.0, 2.4, 2.3, 0.35, { fontSize: 16, bold: true, align: "center" });
  ["worker-0", "worker-1", "worker-2"].forEach((q, i) => {
    s.addText(q, { shape: S.RECTANGLE, x: 7.25, y: 2.95 + i * 0.75, w: 1.8, h: 0.5, fill: { color: WHITE }, line: { color: "9E9E9E", width: 1 }, fontSize: 12, color: INK, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: "Calibri" });
  });
  tx(s, "uma fila por worker", 7.0, 5.15, 2.3, 0.35, { fontSize: 11, color: MUTED, align: "center" });
  [0, 1, 2].forEach((i) => comp(s, "nosso", 10.1, 2.3 + i * 1.12, 2.35, 0.9, "worker-" + i, ["Spring Boot + core"]));
  comp(s, "infra", 6.95, 5.85, 2.4, 0.68, "PostgreSQL", []);
  tx(s, "eventos, partidas, posições", 9.45, 5.95, 2.6, 0.5, { fontSize: 12, color: MUTED, valign: "middle" });
  linha(s, 2.55, 3.95, 3.6, 3.95, { seta: true });
  tx(s, "REST", 2.62, 3.6, 0.9, 0.3, { fontSize: 11, color: MUTED });
  linha(s, 6.15, 3.7, 7.0, 3.7, { seta: true });
  tx(s, "publica aviso", 5.85, 3.35, 1.1, 0.3, { fontSize: 11, color: MUTED, align: "center" });
  [0, 1, 2].forEach((i) => linha(s, 9.05, 3.2 + i * 0.75, 10.1, 2.75 + i * 1.12, { seta: true }));
  tx(s, "ack manual", 9.45, 5.4, 1.1, 0.3, { fontSize: 11, color: MUTED });
  linha(s, 4.87, 4.7, 6.95, 6.05, { seta: true });
  tx(s, "grava evento", 4.45, 5.55, 1.3, 0.3, { fontSize: 11, color: MUTED });
  linha(s, 11.27, 5.44, 9.35, 6.15, { seta: true });
  linha(s, 11.27, 2.3, 11.27, 2.05, { dash: true, color: AMBER, width: 1.75 });
  linha(s, 11.27, 2.05, 4.87, 2.05, { dash: true, color: AMBER, width: 1.75 });
  linha(s, 4.87, 2.05, 4.87, 3.2, { dash: true, color: AMBER, width: 1.75, seta: true });
  tx(s, "heartbeat a cada 1 s", 6.6, 1.76, 2.8, 0.26, { fontSize: 12, bold: true, color: INK, align: "center", valign: "middle" });
}

{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Infraestrutura",
    "Comparação da equipe. Detalhes no relatório técnico, seção 4.");
  const desc = (nome, motivo) => ({ runs: [{ text: nome + ": ", options: { bold: true } }, { text: motivo }] });
  tabela(s, [{ text: "Peça" }, { text: "Escolha" }, { text: "Por quê" }, { text: "Alternativa descartada" }], [
    [{ text: "Middleware", color: MUTED }, { text: "RabbitMQ", bold: true }, "Uma fila durável por worker e confirmação manual (ack)", desc("Kafka", "log particionado é demais para uma competição")],
    [{ text: "VIM", color: MUTED }, { text: "k3s", bold: true }, "Kubernetes leve, roda em notebook e recria o pod que cai", desc("Docker Swarm", "menos usado, e o grupo queria aprender Kubernetes")],
    [{ text: "Backend", color: MUTED }, { text: "Spring Boot", bold: true }, "AMQP, JPA e Actuator prontos. Grupo já sabe Java", desc("Quarkus", "ganho pequeno, mais coisa para aprender")],
    [{ text: "Interface", color: MUTED }, { text: "Angular", bold: true }, "TypeScript tipado. Fala só com o Gateway", desc("Thymeleaf", "misturaria a tela com o Gateway")],
    [{ text: "Banco", color: MUTED }, { text: "PostgreSQL", bold: true }, "Guarda o histórico e trava cada chave", desc("Redis para travas", "mais uma peça para operar")],
    [{ text: "Testes", color: MUTED }, { text: "k6 e kubectl", bold: true }, "Carga por script e queda de pod, repetíveis", desc("Teste manual", "não repete o mesmo cenário")],
  ], { x: 0.6, y: 1.6, w: 12.13, colW: [1.7, 2.3, 4.0, 4.13], rowH: [0.42, 0.66, 0.66, 0.66, 0.66, 0.66, 0.66], fontSize: 15 });
  tx(s, "O balanceamento e a tolerância a falhas foram implementados pelo grupo, sem biblioteca pronta.", 0.6, 6.15, 12.13, 0.55, { fontSize: 17, bold: true, valign: "middle" });
}

pres.addSection({ title: "Algoritmos" });
{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Balanceamento: hash consistente com carga limitada",
    "Técnica: Mirrokni, Thorup e Zadimoghaddam (SODA 2018). Implementação da equipe, módulo cluster.");
  const cx = 3.0, cy = 4.0, r = 1.75;
  s.addShape(S.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: WHITE }, line: { color: "9E9E9E", width: 2 } });
  const coresW = [ACCENT, AMBER, "44546A"];
  const pontos = [[10, 0], [55, 1], [95, 2], [140, 0], [175, 1], [215, 2], [255, 0], [290, 1], [330, 2]];
  const pos = (graus, raio) => { const a = (graus - 90) * Math.PI / 180; return [cx + raio * Math.cos(a), cy + raio * Math.sin(a)]; };
  pontos.forEach(([g, w]) => { const [x, y] = pos(g, r); s.addShape(S.OVAL, { x: x - 0.13, y: y - 0.13, w: 0.26, h: 0.26, fill: { color: coresW[w] }, line: { color: WHITE, width: 1.25 } }); });
  const [kx, ky] = pos(35, r);
  s.addText("A", { shape: S.RECTANGLE, x: kx - 0.17, y: ky - 0.17, w: 0.34, h: 0.34, fill: { color: WHITE }, line: { color: RED, width: 1.5 }, color: RED, fontSize: 13, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: "Calibri" });
  const [k1x, k1y] = pos(39, r - 0.34), [k2x, k2y] = pos(52, r - 0.34);
  linha(s, k1x, k1y, k2x, k2y, { seta: true, color: RED, width: 1.75 });
  tx(s, "anel", cx - 0.6, cy - 0.35, 1.2, 0.35, { fontSize: 18, bold: true, color: MUTED, align: "center" });
  tx(s, "64 pontos por worker", cx - 1.0, cy + 0.02, 2.0, 0.3, { fontSize: 12, color: MUTED, align: "center" });
  ["worker-0", "worker-1", "worker-2"].forEach((w, i) => {
    s.addShape(S.OVAL, { x: 0.75 + i * 1.6, y: 6.22, w: 0.2, h: 0.2, fill: { color: coresW[i] }, line: { color: WHITE, width: 0.5 } });
    tx(s, w, 1.03 + i * 1.6, 6.17, 1.2, 0.3, { fontSize: 12, valign: "middle" });
  });
  lista(s, ["A chave cai numa posição do anel", "Vai ao primeiro worker adiante", "Worker no teto? Pula para o próximo"], 5.45, 1.6, 7.3, 1.5, { numerada: true, fontSize: 16, espaco: 6 });
  tx(s, [{ text: "Teto de carga por worker: " }, { text: "1,25 × a média de chaves", options: { bold: true } }, { text: " (folga de 25%)" }], 5.45, 3.15, 7.3, 0.45, { fontSize: 16, valign: "middle" });
  linha(s, 5.45, 3.8, 12.73, 3.8, { color: LINE, width: 1 });
  tx(s, "Por que não round-robin", 5.45, 3.95, 7.3, 0.4, { fontSize: 18, bold: true });
  tabela(s, null, [
    [{ text: "Round-robin", bold: true }, "Chave A vai a w0, w1, w2: ordem perdida"],
    [{ text: "Anel", bold: true }, "Chave A vai sempre a w1: ordem garantida"],
  ], { x: 5.45, y: 4.4, w: 7.28, colW: [1.7, 5.58], rowH: [0.5, 0.5], fontSize: 16 });
  tx(s, [{ text: "Quando um worker sai, ", options: {} }, { text: "só as chaves dele mudam de dono", options: { bold: true } }, { text: ". Quando volta, só sai chave de quem passou do teto." }], 5.45, 5.7, 7.28, 0.8, { fontSize: 17 });
}

{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Balanceamento no código",
    "Trechos de cluster/.../AnelDeHash.java, com cortes. Testes: a mesma chave vai sempre ao mesmo worker e nenhum worker passa do teto.");
  codigo(s, [
    "public synchronized String donoDe(String chave) {",
    "    String dono = donos.get(chave);",
    "    if (dono != null) {",
    "        return dono;",
    "    }",
    "    if (workers.isEmpty()) {",
    "        return null;",
    "    }",
    "    int teto = calcularTeto(donos.size() + 1);",
    "    long posicao = hash(chave);",
  ], 0.6, 1.6, 6.2, 4.0, { rotulo: "AnelDeHash.java: donoDe (começo)", fontSize: 11.5, destaque: [3, 8] });
  codigo(s, [
    "List<String> caminho =",
    "        new ArrayList<>(anel.tailMap(posicao).values());",
    "caminho.addAll(anel.headMap(posicao).values());",
    "for (String worker : caminho) {",
    "    if (cargaDe(worker) < teto) {",
    "        donos.put(chave, worker);",
    "        return worker;",
    "    }",
    "}",
    "",
    "double media = (double) chaves / workers.size();",
    "return Math.max(1, (int) Math.ceil(media * (1 + folga)));",
  ], 7.03, 1.6, 5.7, 4.0, { rotulo: "AnelDeHash.java: donoDe (fim) e calcularTeto", fontSize: 11, destaque: [4, 11] });
  tx(s, "Os métodos são synchronized porque o anel é consultado pelas requisições e alterado pelo detector de falhas ao mesmo tempo.", 0.6, 5.85, 12.13, 0.6, { fontSize: 16, bold: true });
}

{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Tolerância a falhas",
    "No TF-01 o worker ficou suspeito em 3,6 s e morto em 5,6 s. Base: Chandra e Toueg (1996).");
  const xs = (t) => 1.9 + (t + 1.5) * 1.0;
  const yb = 2.2;
  const seg = [[-1.5, 0, GREENFILL, "vivo"], [0, 3, "F4F5F5", "silêncio"], [3, 5, "FFF1B8", "suspeito"], [5, 9.33, "F6DAD7", "morto: sai do anel"]];
  seg.forEach(([a, c, cor, rot]) => {
    s.addText(rot, { shape: S.RECTANGLE, x: xs(a), y: yb, w: xs(c) - xs(a), h: 0.5, fill: { color: cor }, line: { color: "9E9E9E", width: 0.75 }, fontSize: 14, bold: true, color: INK, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: "Calibri" });
  });
  tx(s, "worker-1", 0.6, yb, 1.2, 0.5, { fontSize: 15, bold: true, valign: "middle" });
  [-1, 0].forEach((t) => { s.addShape(S.OVAL, { x: xs(t) - 0.08, y: yb - 0.3, w: 0.16, h: 0.16, fill: { color: ACCENT }, line: { color: ACCENT, width: 0 } }); });
  tx(s, "heartbeat\na cada 1 s", 0.6, yb - 0.62, 1.25, 0.5, { fontSize: 11, color: ACCENT, bold: true });
  tx(s, "queda", xs(0) + 0.16, yb - 0.38, 0.8, 0.26, { fontSize: 12, bold: true, color: RED });
  const ye = 2.95;
  linha(s, xs(-1.5), ye, xs(6.3), ye, { color: MUTED, width: 1 });
  [0, 1, 2, 3, 4, 5, 6].forEach((t) => {
    linha(s, xs(t), ye - 0.05, xs(t), ye + 0.05, { color: MUTED, width: 1 });
    tx(s, t + " s", xs(t) - 0.3, ye + 0.08, 0.6, 0.26, { fontSize: 11, color: MUTED, align: "center" });
  });
  const fases = [[3.4, 8.35, "1. Detectar", "Sem heartbeat por 5 s: declarado morto"], [8.5, 10.6, "2. Reatribuir", "Anel tira o worker. Só as chaves dele mudam"], [10.75, 12.73, "3. Reprocessar", "Novo dono trava a chave e aplica pendentes"]];
  fases.forEach(([a, c, t, d]) => {
    linha(s, a, 3.75, c, 3.75, { color: INK, width: 1.5 });
    tx(s, t, a, 3.88, c - a, 0.42, { fontSize: 19, bold: true });
    tx(s, d, a, 4.35, c - a, 0.9, { fontSize: 15 });
  });
  linha(s, 0.6, 5.5, 12.73, 5.5, { color: LINE, width: 1 });
  tx(s, "Por que nada se perde e nada duplica", 0.6, 5.6, 12.13, 0.38, { fontSize: 14, color: MUTED });
  lista(s, ["O evento é gravado no banco antes de ir para a fila", "Aplicar o evento e marcá-lo como aplicado acontecem na mesma transação"], 0.6, 6.0, 12.13, 0.85, { fontSize: 16, espaco: 4 });
}

{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Tolerância a falhas no código",
    "Trechos de ResultadoService.java (dispatcher) e TarefaListener.java (worker), com cortes.");
  codigo(s, [
    "Optional<EventoEntidade> repetido =",
    "        eventoRepository.findByEventoId(eventoId);",
    "if (repetido.isPresent()) {",
    "    return recibo(repetido.get(), false, null);",
    "}",
    "...",
    "evento = eventoRepository.saveAndFlush(evento);",
    "String worker = coordenador.despachar(chave.getId());",
  ], 0.6, 1.6, 6.0, 2.95, { rotulo: "ResultadoService.java", fontSize: 12, destaque: [3, 6] });
  codigo(s, [
    "try {",
    "    int aplicados = apuracaoService.processar(chaveId);",
    "    canal.basicAck(etiqueta, false);",
    "} catch (RuntimeException erro) {",
    "    canal.basicNack(etiqueta, false, false);",
    "}",
  ], 6.73, 1.6, 6.0, 2.95, { rotulo: "TarefaListener.java", fontSize: 12, destaque: [2, 4] });
  tx(s, "Evento repetido (mesmo eventoId) não entra de novo. O novo é gravado como PENDENTE e só depois o worker é avisado. Se o aviso falhar, a varredura a cada 5 s avisa de novo.", 0.6, 4.75, 6.0, 1.0, { fontSize: 15 });
  tx(s, "O ack só sai depois da transação no banco. Se o worker cair antes, o RabbitMQ entrega de novo. Se der erro, o aviso é descartado e a varredura manda outro.", 6.73, 4.75, 6.0, 1.0, { fontSize: 15 });
  linha(s, 0.6, 5.9, 12.73, 5.9, { color: LINE, width: 1 });
  tx(s, "Para não duplicar, o worker trava a chave no banco e marca o evento como APLICADO na mesma transação que grava o resultado.", 0.6, 6.05, 12.13, 0.6, { fontSize: 16, bold: true });
}

pres.addSection({ title: "Testes e fechamento" });
{
  const s = lamina("CONTEUDO", "Testes e fechamento", "", "Resultados dos testes",
    "Processos locais em 01/12/2026, máquina Linux de 2 CPUs e 8 GB. k3s: VM Ubuntu no Multipass, num MacBook Air. Saídas em carga/resultados.");
  tx(s, "Nenhum resultado aceito se perdeu ou foi contado duas vezes nas rodadas medidas.", 0.6, 1.5, 12.13, 0.5, { fontSize: 21, bold: true, valign: "middle" });
  tabela(s, [{ text: "Teste" }, { text: "Onde" }, { text: "Resultado" }], [
    [{ text: "TC-01: rajada de 40 resultados/s por 60 s", bold: true }, "Processos locais", "2401 registros, 0 falhas, 0 perdidos, 0 duplicados. p95 de 35,8 ms"],
    [{ text: "TC-02: 200 usuários consultando", bold: true }, "Processos locais", "7582 consultas, p95 de 5,7 ms, 0 falhas"],
    [{ text: "TF-01: worker derrubado no meio da rajada", bold: true }, "Processos locais", "Morto em 5,6 s, 14 chaves com novo dono, 0 de 60 chaves divergentes"],
    [{ text: "TC-01 no cluster", bold: true }, "k3s", "2401 registros sem falhas, conferência final sem divergência"],
  ], { x: 0.6, y: 2.25, w: 12.13, colW: [4.3, 2.0, 5.83], rowH: [0.42, 0.66, 0.66, 0.66, 0.66], fontSize: 15 });
  tx(s, [{ text: "Testes de unidade: ", options: { bold: true } }, { text: "23 passando no build com Maven, 14 do core e 9 do cluster." }], 0.6, 5.35, 12.13, 0.5, { fontSize: 17, valign: "middle" });
}

{
  const s = lamina("CONTEUDO", "Testes e fechamento", "", "Entregas e limitações",
    "Suposições: relatório técnico, seção 2.1. Limitações: seções 6.4 e 9.");
  tx(s, "O que entregamos", 0.6, 1.55, 5.6, 0.45, { fontSize: 22, bold: true });
  lista(s, ["Código: core, cluster, Gateway, worker e Angular", "Manifestos do k3s e implantação do zero", "Scripts do k6 e da queda de worker", "Requisitos, atas, diagramas e relatório técnico"], 0.6, 2.2, 5.6, 3.0, { numerada: true, fontSize: 17, espaco: 12 });
  tx(s, "Em seguida: demonstração com a queda de um worker.", 0.6, 5.9, 5.6, 0.6, { fontSize: 17, bold: true });
  linha(s, 6.6, 1.6, 6.6, 6.5, { color: LINE, width: 1 });
  tx(s, "Limitações que assumimos", 7.0, 1.55, 5.7, 0.45, { fontSize: 22, bold: true });
  lista(s, [
    "O Dispatcher roda em uma réplica e é ponto único de falha",
    "A queda de worker foi medida com processos locais. No k3s rodamos só a rajada",
    "A folga de 25% e os tempos de 3 s e 5 s não foram calibrados",
    "Empate de três que vira dois recomeça a lista de critérios: leitura nossa (SUP-01)",
  ], 7.0, 2.2, 5.73, 4.2, { fontSize: 16, espaco: 12 });
}

salvar(OUT);
