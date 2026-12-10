const path = require("path");
const { notas } = require("./notas-poo.js");
const D = require("./comum.js").novoDeck({ titulo: "Apuração de competições do JIF: Programação Orientada a Objetos", notas, disciplina: "Programação Orientada a Objetos" });
const { pres, S, REG, MONO, INK, MUTED, LINE, ACCENT, WHITE } = D;
const { tx, linha, lista, tabela, codigo, classe, heranca, pacote, lamina, proximaNota, salvar } = D;

const OUT = process.argv[2] || "apresentacao-poo.pptx";
const UML = path.join(__dirname, "..", "..", "diagramas", "03-classes-core.png");
const b = (text) => ({ text, options: { bold: true } });
const n = (text) => ({ text });

pres.addSection({ title: "Abertura" });
D.capa({ secao: "Abertura", kicker: "Programação Orientada a Objetos · Projeto final",
  subtitulo: "Classificação e desempate por modalidade, com o critério que decidiu cada posição",
  pergunta: "As três terminaram com 3 pontos. Quem fica em 1º?" });

pres.addSection({ title: "Problema" });
{
  const s = lamina("CONTEUDO", "Problema", "", "As regras mudam de modalidade para modalidade",
    "Fonte: " + REG + ", Arts. 61 e 62 (futsal), 111 a 113 (voleibol), 66 e 67 (handebol). Boletim diário: site do JIF Goiás 2026.");
  tx(s, "Hoje o boletim do JIF sai em PDF e, pelo que levantamos, a classificação é montada à mão ou em planilha. O sistema calcula a tabela e mostra o critério que decidiu cada posição.", 0.6, 1.5, 12.13, 0.75, { fontSize: 16 });
  const dois = (g, p) => ({ runs: [{ text: g, options: { bold: true, breakLine: true } }, { text: p }] });
  tabela(s, [{ text: "" }, { text: "Futsal" }, { text: "Voleibol" }, { text: "Handebol" }], [
    [{ text: "Pontos por jogo", bold: true }, dois("3 · 1 · 0", "vitória, empate, derrota"), dois("3 · 2 · 1 · 0", "2x0, 2x1, 1x2, 0x2. Não há empate"), dois("3 · 1 · 0", "vitória, empate, derrota")],
    [{ text: "Desempate, na ordem", bold: true },
      "Confronto direto, vitórias, saldo de gols, gols marcados, gols sofridos",
      "Confronto direto, vitórias, saldo de sets, sets vencidos",
      "Confronto direto, vitórias, saldo de gols, gols sofridos, gols marcados"],
    [{ text: "Confronto direto", bold: true }, "Só quando o empate é entre 2 equipes", "Só quando o empate é entre 2 equipes", "Só quando o empate é entre 2 equipes"],
    [{ text: "Ninguém separou", bold: true }, "Sorteio, feito fora do sistema", "Sorteio, feito fora do sistema", "Sorteio, feito fora do sistema"],
  ], { x: 0.6, y: 2.4, w: 12.13, colW: [2.2, 3.31, 3.31, 3.31], rowH: [0.42, 0.7, 0.85, 0.5, 0.5], fontSize: 14, valign: "top" });
  tx(s, "O regulamento tem mais critérios (cartões, sanções e averages). Ficaram fora do nosso escopo para caber no prazo.", 0.6, 5.55, 12.13, 0.45, { fontSize: 14, color: MUTED, valign: "middle" });
  tx(s, "No futsal, gols marcados vêm antes de gols sofridos. No handebol é o inverso.", 0.6, 6.15, 12.13, 0.45, { fontSize: 17, bold: true, valign: "middle" });
}

pres.addSection({ title: "Arquitetura" });
{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Diagrama de classes do core",
    "Resumo do diagrama de classes (completo no slide de apoio e em docs/diagramas/03). O Classificador só conhece a Chave, a Modalidade e a interface CriterioDesempate.");
  pacote(s, "core.tabela", 0.6, 1.6, 3.9, 5.15, "registra os jogos e calcula a tabela");
  pacote(s, "core.modalidade", 4.65, 1.6, 3.65, 5.15, "as regras que mudam por esporte");
  pacote(s, "core.desempate", 8.45, 1.6, 4.28, 5.15, "cada critério é uma classe");

  const chave = classe(s, 0.8, 2.1, 1.5, "Chave");
  const campanha = classe(s, 2.75, 2.1, 1.55, "Campanha");
  const partida = classe(s, 2.75, 3.25, 1.55, "Partida");
  const classificador = classe(s, 0.8, 4.5, 1.7, "Classificador");
  const posicao = classe(s, 2.85, 4.5, 1.45, "Posicao");
  linha(s, chave.x + chave.w, 2.28, campanha.x, 2.28, { losango: true });
  tx(s, "1 por equipe", 2.3, 1.85, 0.95, 0.22, { fontSize: 9, color: MUTED, align: "center" });
  linha(s, chave.cx, chave.base, partida.cx, partida.y, { losango: true });
  tx(s, "partidas", 1.75, 2.85, 0.8, 0.22, { fontSize: 9, color: MUTED, align: "center" });
  linha(s, chave.cx, classificador.y, chave.cx, chave.base, { dash: true, seta: true });
  linha(s, classificador.x + classificador.w, 4.68, posicao.x, 4.68, { dash: true, seta: true });
  tx(s, "cria", 2.5, 4.4, 0.4, 0.22, { fontSize: 9, color: MUTED, align: "center" });

  const modalidade = classe(s, 4.85, 2.0, 2.95, "Modalidade", { estereotipo: "abstract", abstrata: true,
    ops: ["+ pontosPara(marcados, sofridos)", "+ validar(placares)", "+ criterios()  abstrato", "+ porNome(nome)  static"] });
  const futsal = classe(s, 4.75, 4.4, 1.0, "Futsal", { ops: ["+ criterios()"] });
  const handebol = classe(s, 5.85, 4.4, 1.15, "Handebol", { ops: ["+ criterios()"] });
  const voleibol = classe(s, 7.1, 4.4, 1.1, "Voleibol", { ops: ["+ pontosPara()", "+ validar()", "+ criterios()"] });
  heranca(s, modalidade, [futsal, handebol, voleibol]);

  const criterio = classe(s, 9.05, 2.0, 3.45, "CriterioDesempate", { estereotipo: "interface",
    ops: ["+ getNome()", "+ valePara(quantidade)", "+ comparar(a, b, partidas)"] });
  const confronto = classe(s, 8.6, 4.4, 1.9, "ConfrontoDireto", { ops: ["vale só para 2 empatadas"] });
  const quatro = classe(s, 10.65, 4.4, 1.95, "4 critérios", { ops: ["MaisVitorias, Saldo", "Marcados, MenosSofridos"] });
  heranca(s, criterio, [confronto, quatro], { tracejada: true });

  linha(s, modalidade.x + modalidade.w, 2.75, criterio.x, 2.75, { dash: true, seta: true, color: ACCENT });
  tx(s, "criterios()", 7.8, 2.47, 1.25, 0.24, { fontSize: 9.5, color: ACCENT, align: "center", bold: true });
  tx(s, "devolve a lista", 7.8, 2.8, 1.25, 0.24, { fontSize: 9.5, color: ACCENT, align: "center" });
}

{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Herança, interface e composição",
    "Classes do módulo core. Relatório técnico, seção 7.");
  const cl = (t) => ({ text: t, bold: true, mono: true });
  tabela(s, [{ text: "Classe" }, { text: "Herda de ou implementa" }, { text: "Motivo" }], [
    [cl("Futsal, Handebol"), cl("Modalidade"), "Usam a pontuação padrão da classe mãe (3, 1, 0). Cada uma só define a sua lista de critérios"],
    [cl("Voleibol"), cl("Modalidade"), "Sobrescreve pontosPara e validar, porque o vôlei joga por sets e não tem empate"],
    [cl("ConfrontoDireto, MaisVitorias"), cl("CriterioDesempate"), "Implementam a interface: nome, para quantas empatadas valem e o comparar"],
    [cl("Saldo, Marcados, MenosSofridos"), cl("CriterioDesempate"), "Recebem o nome no construtor. A mesma classe vira saldo de gols ou saldo de sets"],
    [cl("Chave"), { text: "Nenhuma", color: MUTED }, "Tem uma Campanha por equipe e a lista de partidas (composição)"],
    [cl("Partida, Campanha, Posicao"), { text: "Nenhuma", color: MUTED }, "Guardam dados. Atributos privados, que só mudam por métodos"],
  ], { x: 0.6, y: 1.55, w: 12.13, colW: [3.55, 2.6, 5.98], rowH: [0.42, 0.68, 0.68, 0.68, 0.68, 0.6, 0.6], fontSize: 14 });
  tx(s, "Herança só onde as classes dividem código de verdade. Quando uma classe só usa outra, ela guarda a outra como atributo.", 0.6, 6.25, 12.13, 0.45, { fontSize: 15, bold: true, valign: "middle" });
}

pres.addSection({ title: "Solução" });
{
  const s = lamina("CONTEUDO", "Solução", "", "Como o desempate é calculado",
    "Trecho de core/.../tabela/Classificador.java, método desempatar. O código completo está no repositório.");
  lista(s, [
    "Ordena as equipes por pontos",
    "Para cada grupo empatado, pede à modalidade a lista de critérios",
    "Pula o critério que não vale para aquele número de equipes",
    "O primeiro que separa alguém divide o grupo",
    "Grupo de duas ou mais volta ao começo da lista. Ninguém separou: sorteio",
  ], 0.6, 1.6, 4.7, 3.9, { numerada: true, fontSize: 16, espaco: 10 });
  tx(s, [b("Polimorfismo. "), n("O separar() chama criterio.comparar(a, b, partidas) sem saber qual critério é. Cada objeto responde com a sua regra.")], 0.6, 5.55, 4.7, 1.2, { fontSize: 14 });
  codigo(s, [
    "for (CriterioDesempate criterio : criterios) {",
    "    if (!criterio.valePara(empatadas.size())) {",
    "        continue;",
    "    }",
    "    List<List<Campanha>> grupos =",
    "            separar(empatadas, criterio, chave.getPartidas());",
    "    if (grupos.size() == 1) {",
    "        continue;",
    "    }",
    "    for (List<Campanha> grupo : grupos) {",
    "        if (grupo.size() == 1) {",
    "            int colocacao = tabela.size() + 1;",
    "            tabela.add(new Posicao(colocacao, grupo.get(0),",
    "                    criterio.getNome()));",
    "        } else {",
    "            desempatar(grupo, chave, tabela);",
    "        }",
    "    }",
    "    return;",
    "}",
  ], 5.55, 1.6, 7.18, 5.15, { rotulo: "Classificador.java (trecho)", destaque: [5, 15] });
}

{
  const s = lamina("CONTEUDO", "Solução", "", "Trechos do código",
    "Futsal.java inteiro no miolo. Chave.java: final do método registrar. Campanha.java: só a assinatura.");
  codigo(s, [
    "@Override",
    "public List<CriterioDesempate> criterios() {",
    "    List<CriterioDesempate> lista = new ArrayList<>();",
    "    lista.add(new ConfrontoDireto());",
    "    lista.add(new MaisVitorias());",
    "    lista.add(new Saldo(\"Saldo de gols\"));",
    "    lista.add(new Marcados(\"Gols marcados\"));",
    "    lista.add(new MenosSofridos(\"Gols sofridos\"));",
    "    return lista;",
    "}",
  ], 0.6, 1.6, 5.95, 3.8, { rotulo: "Futsal.java", destaque: [6, 7] });
  codigo(s, [
    "int pm = partida.getPlacarMandante();",
    "int pv = partida.getPlacarVisitante();",
    "modalidade.validar(pm, pv);",
    "partidas.add(partida);",
    "mandante.registrar(pm, pv, modalidade.pontosPara(pm, pv));",
    "visitante.registrar(pv, pm, modalidade.pontosPara(pv, pm));",
    "",
    "void registrar(int marcados, int sofridos, int pontosGanhos)",
  ], 6.78, 1.6, 5.95, 3.8, { rotulo: "Chave.java e Campanha.java", fontSize: 11, destaque: [2, 4] });
  tx(s, "No Handebol, MenosSofridos vem antes de Marcados, e o Classificador é o mesmo.", 0.6, 5.6, 5.95, 0.9, { fontSize: 15 });
  tx(s, "O registrar da Campanha não é público: só a Chave, que está no mesmo pacote, chama. Ponto só nasce de partida validada.", 6.78, 5.6, 5.95, 0.9, { fontSize: 15 });
}

{
  const s = lamina("CONTEUDO", "Solução", "", "O empate triplo da capa",
    "Leitura do regulamento registrada como SUP-01 na especificação complementar. Teste: EmpateTriploTest.");
  tx(s, "Jogos: IFCE 4 x 1 IFG · IFG 3 x 1 IFSP · IFSP 4 x 3 IFCE", 0.6, 1.55, 7.0, 0.36, { fontSize: 16, bold: true });
  tabela(s, [{ text: "Equipe" }, { text: "Pts" }, { text: "Saldo" }, { text: "Posição" }, { text: "Decidido por" }], [
    [{ text: "IFCE", bold: true }, "3", "+2", { text: "1º", bold: true }, "saldo de gols"],
    [{ text: "IFG", bold: true }, "3", "-1", { text: "2º", bold: true }, "confronto direto"],
    [{ text: "IFSP", bold: true }, "3", "-1", { text: "3º", bold: true }, "confronto direto"],
  ], { x: 0.6, y: 2.1, w: 7.0, colW: [1.3, 0.8, 1.0, 1.3, 2.6], rowH: [0.42, 0.62, 0.62, 0.62], fontSize: 15 });
  tx(s, "Com três empatadas não vale o confronto direto. As três têm uma vitória. O saldo separa o IFCE. Sobram IFG e IFSP: a lista recomeça para as duas, e no confronto direto o IFG ganhou de 3 x 1.", 0.6, 4.75, 7.0, 1.7, { fontSize: 16 });
  codigo(s, [
    "List<Posicao> tabela =",
    "        new Classificador().classificar(chaveA());",
    "",
    "assertEquals(Arrays.asList(\"IFCE\", \"IFG\", \"IFSP\"),",
    "        equipes(tabela));",
    "assertEquals(Arrays.asList(\"Saldo de gols\",",
    "        \"Confronto direto\", \"Confronto direto\"),",
    "        criterios(tabela));",
  ], 7.95, 1.55, 4.78, 3.2, { rotulo: "EmpateTriploTest.java", fontSize: 10.5, destaque: [3, 5] });
  tx(s, "Recomeçar a lista quando o empate diminui é a nossa leitura do regulamento, que não deixa isso claro.", 7.95, 4.95, 4.78, 0.8, { fontSize: 15 });
  tx(s, "O core tem 14 testes passando, rodando só com JDK e JUnit.", 7.95, 5.85, 4.78, 0.6, { fontSize: 15, bold: true });
}

pres.addSection({ title: "Execução" });
{
  const s = lamina("CONTEUDO", "Execução", "", "O sistema rodando",
    "Tela real da interface (Classificação), com a chave do exemplo. Placares fictícios.");
  lista(s, [
    [b("Registrar. "), n("Carregar o exemplo do empate triplo: cria a chave e registra os três placares")],
    [b("Classificação. "), n("Cada posição com o critério que a decidiu")],
    [b("Retificação. "), n("IFCE x IFSP vira 4 x 4: a tabela é recalculada e o IFCE vai a 4 pontos")],
    [b("Conferência. "), n("Recalcula a tabela de cada chave e compara com a gravada")],
  ], 0.6, 1.6, 4.4, 5.0, { numerada: true, fontSize: 16, espaco: 14 });
  const w = 7.45, h = w * 502 / 2104;
  s.addShape(S.RECTANGLE, { x: 5.28, y: 1.6, w: w + 0.04, h: h + 0.04, fill: { color: WHITE }, line: { color: LINE, width: 1 } });
  s.addImage({ path: path.join(__dirname, "tela-classificacao-recorte.png"), x: 5.3, y: 1.62, w, h });
  tx(s, "A tela não calcula nada. Ela chama a API, e quem calcula é o core: Modalidade, critérios e Classificador. A parte distribuída fica para o bloco de Sistemas Distribuídos.", 5.28, 4.0, 7.45, 1.4, { fontSize: 16 });
}

pres.addSection({ title: "Apoio" });
{
  const s = lamina("CONTEUDO", "Apoio", "", "Diagrama de classes completo (apoio)",
    "docs/diagramas/03-classes-core.png (fonte em texto: 03-classes-core.mmd).");
  const h = 5.25, w = h * 1568 / 1026;
  s.addImage({ path: UML, x: (13.333 - w) / 2, y: 1.5, w, h });
}

salvar(OUT);
