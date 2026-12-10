const path = require("path");
const { notas } = require("./notas-proposta.js");
const D = require("./comum.js").novoDeck({ titulo: "Apuração de competições do JIF: proposta de solução", notas, disciplina: "Sistemas Distribuídos" });
const { pres, S, REG, INK, MUTED, LINE, ACCENT, AMBER, RED, GRAYFILL, WHITE } = D;
const { tx, linha, lista, tabela, comp, lamina, salvar } = D;

const OUT = process.argv[2] || path.join(__dirname, "..", "..", "01-proposta", "proposta-de-solucao-sd.pptx");
const b = (text) => ({ text, options: { bold: true } });
const n = (text) => ({ text });

pres.addSection({ title: "Abertura" });
D.capa({ secao: "Abertura", kicker: "Sistemas Distribuídos · Proposta de solução",
  subtitulo: "Versão distribuída: mensageria, Kubernetes, tolerância a falhas e balanceamento de carga",
  pergunta: "Três equipes, três pontos cada. Quem passa direto para a semifinal?" });

pres.addSection({ title: "Problema" });
{
  const s = lamina("CONTEUDO", "Problema", "", "Mil estudantes, boletim diário em PDF",
    "Fontes: IFG, notícia de 25/08/2026, e site do JIF Goiás 2026. " + REG + ", Arts. 5º, 21 e 25.");
  const dados = [
    ["≈ 1.000", "estudantes no JIF Goiás 2026, a 12ª edição"],
    ["14", "câmpus do IFG em Goiânia, de 24 a 28/08"],
    ["11", "modalidades na etapa nacional, em Goiânia, de 18 a 23/10/2026"],
  ];
  dados.forEach(([num, rot], i) => {
    const y = 1.6 + i * 1.6;
    tx(s, num, 0.6, y, 3.8, 0.75, { fontSize: 40, bold: true, color: ACCENT, valign: "middle" });
    tx(s, rot, 0.6, y + 0.78, 3.8, 0.65, { fontSize: 15, color: MUTED });
  });
  linha(s, 4.75, 1.7, 4.75, 6.4, { color: LINE, width: 1 });
  tx(s, "Como é hoje", 5.2, 1.6, 7.5, 0.45, { fontSize: 22, bold: true });
  lista(s, [
    "O boletim técnico é emitido pela Comissão Técnica, formada pelos professores de Educação Física, e publicado todo dia em PDF.",
    "O regulamento nacional cita sistema informático para inscrição e credenciamento. Não cita sistema para apurar a classificação.",
    "Pelo que levantamos, a classificação é calculada à mão ou em planilha. Falta confirmar com a Educação Física do câmpus.",
  ], 5.2, 2.25, 7.53, 4.2, { fontSize: 18, espaco: 18 });
}

{
  const s = lamina("CONTEUDO", "Problema", "", "Cada modalidade tem a sua regra",
    "Fonte: " + REG + ", Arts. 61 e 62 (futsal), 111 a 113 (voleibol, fase classificatória em melhor de 3 sets), 66 e 67 (handebol).");
  const dois = (g, p) => ({ runs: [{ text: g, options: { bold: true, breakLine: true } }, { text: p }] });
  tabela(s, [{ text: "" }, { text: "Futsal" }, { text: "Voleibol" }, { text: "Handebol" }], [
    [{ text: "Pontos por jogo", bold: true }, dois("3 · 1 · 0", "vitória, empate, derrota"), dois("3 · 2 · 1 · 0", "placar em sets: 2x0, 2x1, 1x2, 0x2. Não há empate"), dois("3 · 1 · 0", "vitória, empate, derrota")],
    [{ text: "WO", bold: true }, "Placar igual ao maior da fase dentro da chave", "2 sets a 0, parciais de 25 a 0. Vencedor leva 3 pontos", "Placar igual ao maior da fase dentro da chave"],
    [{ text: "Empate entre 2 equipes", bold: true },
      dois("8 critérios", "Confronto direto, vitórias, saldo, gols marcados, gols sofridos, cartões vermelhos, amarelos, sorteio"),
      dois("5 critérios", "Confronto direto, vitórias, sets average, pontos average, sorteio"),
      dois("8 critérios", "Confronto direto, vitórias, saldo, gols sofridos, gols marcados, gol average, sanções, sorteio")],
    [{ text: "Empate entre 3 ou mais", bold: true },
      dois("7 critérios", "A mesma lista, sem o confronto direto"),
      dois("4 critérios", "A mesma lista, sem o confronto direto"),
      dois("13 critérios", "Outra lista. O confronto direto vira uma tabela só entre as empatadas")],
  ], { x: 0.6, y: 1.55, w: 12.13, colW: [2.4, 3.24, 3.24, 3.25], rowH: [0.42, 0.75, 0.75, 1.05, 0.8], fontSize: 14, valign: "top" });
  tx(s, "O futsal compara gols marcados antes de gols sofridos. O handebol faz o contrário.", 0.6, 6.05, 12.13, 0.45, { fontSize: 17, bold: true, valign: "middle" });
}

pres.addSection({ title: "Proposta" });
{
  const s = lamina("CONTEUDO", "Proposta", "", "Do motor de regras ao sistema distribuído",
    "Fonte: " + REG + ", Art. 135.");
  tx(s, "Por que distribuir", 0.6, 1.55, 12.13, 0.45, { fontSize: 20, bold: true });
  const motivos = [
    ["Súmulas nascem em vários lugares", "Vários jogos acontecem ao mesmo tempo. A apuração não pode depender de um processo só."],
    ["Todos consultam depois do jogo", "Estudantes e técnicos abrem a tabela ao mesmo tempo. Ela precisa responder rápido e certa."],
    ["Protesto em até 2 horas", "Vale depois de uma partida coletiva (Art. 135). A classificação não pode sair do ar nem perder um jogo."],
  ];
  motivos.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.15;
    tx(s, String(i + 1), x, 2.2, 3.8, 0.45, { fontSize: 22, bold: true, color: ACCENT });
    tx(s, t, x, 2.7, 3.8, 0.8, { fontSize: 19, bold: true });
    tx(s, d, x, 3.25, 3.8, 1.4, { fontSize: 16 });
  });
  linha(s, 0.6, 5.2, 12.73, 5.2, { color: LINE, width: 1 });
  tx(s, [b("Vem de POO: "), n("o motor de regras roda dentro dos workers.")], 0.6, 5.4, 12.13, 0.45, { fontSize: 18, valign: "middle" });
  tx(s, [b("Novo em SD: "), n("mensageria, implantação em Kubernetes, tolerância a falhas e balanceamento de carga.")], 0.6, 5.95, 12.13, 0.45, { fontSize: 18, valign: "middle" });
}

pres.addSection({ title: "Arquitetura" });
{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Como as peças se conectam",
    "Verde: código do grupo. Cinza: software de terceiros. Fila durável e confirmação manual conforme a documentação do RabbitMQ.");
  s.addShape(S.RECTANGLE, { x: 3.0, y: 1.6, w: 9.75, h: 5.05, fill: { color: WHITE }, line: { color: MUTED, width: 1.25, dashType: "dash" } });
  tx(s, "Kubernetes (k3s)", 3.2, 1.68, 2.5, 0.3, { fontSize: 13, bold: true, color: MUTED });
  comp(s, "nosso", 0.6, 3.35, 1.95, 1.2, "Interface", ["Angular"]);
  tx(s, [b("Escrita: "), n("o mesário registra o resultado.")], 0.6, 4.75, 2.2, 0.6, { fontSize: 12 });
  tx(s, [b("Leitura: "), n("estudantes e técnicos abrem a tabela.")], 0.6, 5.4, 2.2, 0.6, { fontSize: 12 });
  comp(s, "nosso", 3.6, 3.2, 2.55, 1.5, "Gateway e Dispatcher", ["grava o evento e lê a tabela", "anel de hash e heartbeats"]);
  s.addShape(S.RECTANGLE, { x: 7.0, y: 2.3, w: 2.3, h: 3.3, fill: { color: GRAYFILL }, line: { color: "9E9E9E", width: 1.25 } });
  tx(s, "RabbitMQ", 7.0, 2.4, 2.3, 0.35, { fontSize: 16, bold: true, align: "center" });
  ["worker-0", "worker-1", "worker-2"].forEach((q, i) => {
    s.addText(q, { shape: S.RECTANGLE, x: 7.25, y: 2.95 + i * 0.75, w: 1.8, h: 0.5, fill: { color: WHITE }, line: { color: "9E9E9E", width: 1 }, fontSize: 12, color: INK, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: "Calibri" });
  });
  tx(s, "uma fila durável por worker", 7.0, 5.1, 2.3, 0.4, { fontSize: 11, color: MUTED, align: "center" });
  [0, 1, 2].forEach((i) => comp(s, "nosso", 10.1, 2.3 + i * 1.12, 2.35, 0.9, "worker-" + i, ["motor de regras de POO"]));
  comp(s, "infra", 6.95, 5.85, 2.4, 0.68, "PostgreSQL", []);
  tx(s, "eventos, partidas e classificação", 9.45, 5.95, 2.9, 0.5, { fontSize: 12, color: MUTED, valign: "middle" });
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
  const s = lamina("CONTEUDO", "Arquitetura", "", "Middleware e infraestrutura",
    "Fontes: documentação do RabbitMQ (confirms), do K3s e do Kubernetes (probes, StatefulSets). Coulouris et al., cap. 6.");
  const coluna = (x, rotulo, nome, itens, avaliados) => {
    tx(s, rotulo, x, 1.55, 5.7, 0.3, { fontSize: 13, color: MUTED });
    tx(s, nome, x, 1.85, 5.7, 0.55, { fontSize: 26, bold: true });
    lista(s, itens, x, 2.6, 5.7, 2.6, { fontSize: 16, espaco: 10 });
    tx(s, "Também avaliamos: " + avaliados, x, 5.2, 5.7, 0.35, { fontSize: 14, color: MUTED });
  };
  coluna(0.6, "Middleware", "RabbitMQ", [
    "A fila desacopla o Gateway dos workers. O Gateway não depende de o worker estar de pé naquele instante.",
    "Sem confirmação do worker, a mensagem volta para a fila. Ela não se perde se um worker cair.",
    "Cada worker tem a sua fila durável e só recebe as chaves que são dele.",
  ], "gRPC e Kafka.");
  linha(s, 6.67, 1.6, 6.67, 5.5, { color: LINE, width: 1 });
  coluna(7.03, "VIM", "k3s (Kubernetes)", [
    "Kubernetes completo, instalado com um binário só. Roda em notebook.",
    "Recria os pods que caem e tira do Service os que não estão prontos.",
    "O StatefulSet dá um nome fixo a cada worker: worker-0, worker-1 e worker-2.",
  ], "OpenStack e Docker Swarm.");
  linha(s, 0.6, 5.85, 12.73, 5.85, { color: LINE, width: 1 });
  tx(s, "Pelo enunciado, os recursos nativos complementam os algoritmos de tolerância a falhas e de balanceamento. Os algoritmos são código nosso.", 0.6, 5.95, 12.13, 0.7, { fontSize: 16, bold: true, valign: "middle" });
}

pres.addSection({ title: "Algoritmos" });
{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Tolerância a falhas",
    "Fontes: RabbitMQ, Consumer Acknowledgements and Publisher Confirms. Chandra e Toueg (1996). Kubernetes, Probes.");
  tx(s, "Escrita: o resultado não se perde nem conta duas vezes", 0.6, 1.55, 5.9, 0.75, { fontSize: 19, bold: true });
  lista(s, [
    "A interface envia o resultado com um id único.",
    "O Gateway grava o evento no banco e só então publica.",
    "O worker aplica, recalcula e só então confirma (ack).",
    "Sem ack, a mensagem volta. Id já aplicado não conta de novo.",
    "Aviso perdido? Uma varredura reenvia os pendentes do banco.",
  ], 0.6, 2.4, 5.9, 3.3, { numerada: true, fontSize: 17, espaco: 14 });
  linha(s, 6.67, 1.6, 6.67, 5.6, { color: LINE, width: 1 });
  tx(s, "Worker caído: as chaves dele passam para outro", 7.03, 1.55, 5.7, 0.75, { fontSize: 19, bold: true });
  lista(s, [
    "Cada worker manda um heartbeat ao Dispatcher a cada 1 s.",
    "Mais de 3 s em silêncio: o worker fica suspeito.",
    "Mais de 5 s: morto. Ele sai do anel de hash.",
    "As chaves dele passam para outros workers, até o teto.",
    "O novo dono aplica os eventos pendentes, sem duplicar.",
  ], 7.03, 2.4, 5.7, 3.3, { numerada: true, fontSize: 17, espaco: 14 });
  linha(s, 0.6, 5.85, 12.73, 5.85, { color: LINE, width: 1 });
  tx(s, "O Kubernetes recria o pod que caiu, com o mesmo nome. O detector, a reatribuição e o reprocessamento são código do grupo.", 0.6, 5.95, 12.13, 0.7, { fontSize: 16, bold: true, valign: "middle" });
}

{
  const s = lamina("CONTEUDO", "Algoritmos", "", "Balanceamento de carga",
    "Técnica: Mirrokni, Thorup e Zadimoghaddam (SODA 2018), implementada pela equipe.");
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
  tx(s, "vários pontos por worker", cx - 1.1, cy + 0.02, 2.2, 0.3, { fontSize: 12, color: MUTED, align: "center" });
  ["worker-0", "worker-1", "worker-2"].forEach((w, i) => {
    s.addShape(S.OVAL, { x: 0.75 + i * 1.6, y: 6.22, w: 0.2, h: 0.2, fill: { color: coresW[i] }, line: { color: WHITE, width: 0.5 } });
    tx(s, w, 1.03 + i * 1.6, 6.17, 1.2, 0.3, { fontSize: 12, valign: "middle" });
  });
  tx(s, "Como decide", 5.45, 1.55, 7.3, 0.45, { fontSize: 20, bold: true });
  lista(s, [
    "A chave cai numa posição do anel e vai ao primeiro worker adiante.",
    "Se ele já está no teto, a chave pula para o próximo.",
    "Worker morto sai do anel. Só as chaves dele mudam de dono.",
  ], 5.45, 2.1, 7.28, 1.9, { numerada: true, fontSize: 16, espaco: 8 });
  tx(s, [n("Teto por worker: "), b("a média de chaves mais 25%"), n(", arredondado para cima.")], 5.45, 3.55, 7.28, 0.45, { fontSize: 16, valign: "middle" });
  linha(s, 5.45, 4.25, 12.73, 4.25, { color: LINE, width: 1 });
  tx(s, "Por que não round-robin", 5.45, 4.4, 7.28, 0.4, { fontSize: 18, bold: true });
  tx(s, "Os resultados de uma chave precisam ir sempre ao mesmo worker, em ordem. Com revezamento, dois workers recalculariam a mesma tabela ao mesmo tempo.", 5.45, 4.9, 7.28, 1.0, { fontSize: 16 });
}

pres.addSection({ title: "Testes e limites" });
{
  const s = lamina("CONTEUDO", "Testes e limites", "", "Como vamos testar",
    "Fontes: Grafana k6, Thresholds. Kubernetes, kubectl delete pod.");
  tabela(s, [{ text: "Teste" }, { text: "Ferramenta" }, { text: "Como" }, { text: "Passa se" }], [
    [{ text: "Rajada de resultados", bold: true }, "k6", "40 resultados por segundo durante 60 s, em 30 chaves, com 10% de reenvios", "Nenhum resultado some, nenhum conta duas vezes e todas as tabelas batem com o recálculo"],
    [{ text: "Consultas simultâneas", bold: true }, "k6", "200 usuários virtuais consultam a classificação ao mesmo tempo", "A latência p95 e os erros ficam abaixo de limites definidos depois de medir a linha de base"],
    [{ text: "Queda de worker", bold: true }, "kubectl", "No meio da rajada, derrubamos um pod worker (kubectl delete pod)", "As chaves dele passam para outro worker e nada some nem conta duas vezes. Medimos quanto a detecção demora"],
  ], { x: 0.6, y: 1.6, w: 12.13, colW: [2.4, 1.4, 4.0, 4.33], rowH: [0.42, 1.0, 1.0, 1.0], fontSize: 15, valign: "top" });
  tx(s, [b("Demonstração ao vivo: "), n("registramos os jogos da Chave A, derrubamos um worker e mostramos a tabela fechando certa e o painel do cluster.")], 0.6, 5.65, 12.13, 0.8, { fontSize: 17 });
}

{
  const s = lamina("CONTEUDO", "Testes e limites", "", "O que a proposta não resolve",
    "Leitura e suposições da equipe.");
  const colunas = [
    ["Fora do alcance", ["Banco único: se o PostgreSQL cair, a apuração para.", "Gateway em uma réplica: se ele cair, o registro espera o k3s recriar o pod.", "WO, cartões, sanções, averages, eliminatórias e login."]],
    ["Escolhas discutíveis", ["Distribuir se justifica por disponibilidade, não por desempenho. A conta é leve.", "O detector por tempo limite pode declarar morto um worker que só está lento.", "A idempotência exige que a interface gere um id único."]],
    ["Ainda por confirmar", ["Quantos nós o grupo consegue rodar nos notebooks.", "Como as consultas se comportam no JIF de verdade. Não temos dados do evento.", "A folga do teto e os tempos do detector, que saem dos testes."]],
  ];
  colunas.forEach(([t, itens], i) => {
    const x = 0.6 + i * 4.1;
    if (i > 0) linha(s, x - 0.2, 1.6, x - 0.2, 5.5, { color: LINE, width: 1 });
    tx(s, t, x, 1.55, 3.75, 0.45, { fontSize: 20, bold: true });
    lista(s, itens, x, 2.2, 3.75, 3.3, { fontSize: 15, espaco: 12 });
  });
  linha(s, 0.6, 5.85, 12.73, 5.85, { color: LINE, width: 1 });
  tx(s, "Cada decisão em aberto vira uma suposição escrita e um teste que pode contradizê-la. A lista está no último slide.", 0.6, 5.95, 12.13, 0.7, { fontSize: 16, bold: true, valign: "middle" });
}

pres.addSection({ title: "Referências" });
{
  const s = lamina("CONTEUDO", "Referências", "", "Referências e suposições",
    "Páginas consultadas em 09/11/2026.");
  const refs = [
    ["Regulamento JIF Etapa Nacional 2026. COJIF, Goiânia, 12/06/2026.", "portal.redefederal.org.br/images/Documentos/regulamento-etapa-nacional.pdf"],
    ["IFG. Notícia da abertura do JIF Goiás 2026. 25/08/2026.", "ifg.edu.br/ultimas-noticias-campus-goianiaoeste/47600-aberturajif2026"],
    ["IFG. Site do JIF Goiás 2026: modalidades, tabela de jogos e boletins técnicos.", "eventos.ifg.edu.br/jifgoias/edicao2026"],
    ["RabbitMQ. Consumer Acknowledgements and Publisher Confirms.", "rabbitmq.com/docs/confirms"],
    ["K3s. Packaged Components.", "docs.k3s.io/installation/packaged-components"],
    ["Kubernetes. Liveness, Readiness and Startup Probes; StatefulSets.", "kubernetes.io/docs/concepts/workloads/pods/probes"],
    ["MIRROKNI et al. Consistent Hashing with Bounded Loads. SODA, 2018.", "CHANDRA e TOUEG. Unreliable Failure Detectors. JACM, 1996."],
    ["Grafana k6. Thresholds.", "grafana.com/docs/k6/latest/using-k6/thresholds"],
    ["COULOURIS et al., cap. 6 e 18. TANENBAUM e VAN STEEN, cap. 8.", "Referências indicadas no enunciado da atividade"],
  ];
  tabela(s, null, refs.map(([t, u], i) => [
    { text: String(i + 1), color: MUTED },
    { runs: [{ text: t, options: { breakLine: true } }, { text: u, options: { color: MUTED, fontSize: 11 } }] },
  ]), { x: 0.6, y: 1.5, w: 7.4, colW: [0.45, 6.95], rowH: refs.map(() => 0.56), fontSize: 12.5 });
  linha(s, 8.35, 1.6, 8.35, 6.6, { color: LINE, width: 1 });
  tx(s, "Suposições a confirmar", 8.7, 1.55, 4.03, 0.45, { fontSize: 20, bold: true });
  lista(s, [
    "A apuração de hoje é manual ou em planilha.",
    "Os resultados chegam em rajada no fim das rodadas.",
    "O grupo consegue rodar um cluster com mais de um nó.",
    "O volume de resultados é baixo. A fila serve para desacoplar, não para vazão.",
    "A folga de 25% e os tempos de 3 s e 5 s saem dos testes.",
  ], 8.7, 2.2, 4.03, 4.4, { fontSize: 15, espaco: 10 });
}

salvar(OUT);
