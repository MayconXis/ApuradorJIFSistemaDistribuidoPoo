const path = require("path");
const { notas } = require("./notas-poo.js");
const D = require("./comum.js").novoDeck({ titulo: "Apuração de competições do JIF: Programação Orientada a Objetos", notas });
const { pres, S, REG, MONO, INK, MUTED, LINE, ACCENT, WHITE } = D;
const { tx, linha, lista, tabela, codigo, classe, heranca, pacote, lamina, proximaNota, salvar } = D;

const OUT = process.argv[2] || "apresentacao-poo.pptx";
const UML = path.join(__dirname, "..", "..", "diagramas", "03-classes-core.png");
const b = (text) => ({ text, options: { bold: true } });
const n = (text) => ({ text });

pres.addSection({ title: "Abertura" });
{
  const s = pres.addSlide({ masterName: "CAPA", sectionTitle: "Abertura" });
  tx(s, "Programação Orientada a Objetos · Projeto final", 0.8, 0.85, 7.5, 0.3, { fontSize: 14, color: MUTED });
  s.addText("Apuração de competições\ndo JIF", { placeholder: "title" });
  s.addText("Classificação e desempate por modalidade, com o critério que decidiu cada posição", { placeholder: "sub" });
  s.addNotes(proximaNota());
  tx(s, "Maycon Douglas da Silva", 0.8, 4.9, 7.2, 0.34, { fontSize: 17 });
  tx(s, "Felype de Moura Lino e Silva", 0.8, 5.28, 7.2, 0.34, { fontSize: 17 });
  tx(s, "Maria Eduarda Mendonça Fernandes", 0.8, 5.66, 7.2, 0.34, { fontSize: 17 });
  tx(s, "IFG Câmpus Inhumas · Engenharia de Software · dezembro de 2026", 0.8, 6.55, 7.5, 0.3, { fontSize: 13, color: MUTED });

  linha(s, 8.6, 1.5, 8.6, 5.9, { color: LINE, width: 1 });
  tx(s, "Chave A, futsal", 9.1, 1.5, 3.6, 0.3, { fontSize: 14, color: MUTED });
  tabela(s, null, [
    [{ text: "IFCE", bold: true }, { text: "3 pontos" }],
    [{ text: "IFG", bold: true }, { text: "3 pontos" }],
    [{ text: "IFSP", bold: true }, { text: "3 pontos" }],
  ], { x: 9.1, y: 1.9, w: 3.6, colW: [1.5, 2.1], rowH: [0.55, 0.55, 0.55], fontSize: 20 });
  tx(s, "As três terminaram com 3 pontos. Quem fica em 1º?", 9.1, 4.0, 3.6, 0.9, { fontSize: 20, bold: true });
  tx(s, "Placares fictícios, só para ilustrar", 9.1, 5.55, 3.6, 0.3, { fontSize: 12, color: MUTED });
}

pres.addSection({ title: "Problema" });
{
  const s = lamina("CONTEUDO", "Problema", "", "As regras mudam de modalidade para modalidade",
    "Fonte: " + REG + ", Arts. 61 e 62 (futsal), 111 a 113 (voleibol), 66 e 67 (handebol). Boletim diário: site do JIF Goiás 2026.");
  tx(s, "Hoje o boletim do JIF sai em PDF e a classificação é feita à mão ou em planilha (inferência nossa, sem fonte que confirme). O sistema calcula a tabela e mostra o critério que decidiu cada posição.", 0.6, 1.5, 12.13, 0.75, { fontSize: 16 });
  const dois = (g, p) => ({ runs: [{ text: g, options: { bold: true, breakLine: true } }, { text: p }] });
  tabela(s, [{ text: "" }, { text: "Futsal" }, { text: "Voleibol" }, { text: "Handebol" }], [
    [{ text: "Pontos por jogo", bold: true }, dois("3 · 1 · 0", "vitória, empate, derrota"), dois("3 · 2 · 1 · 0", "2x0, 2x1, 1x2, 0x2. Não há empate"), dois("3 · 1 · 0", "vitória, empate, derrota")],
    [{ text: "WO", bold: true }, "Maior placar da fase dentro da chave", "2 sets a 0, parciais de 25 a 0", "Maior placar da fase dentro da chave"],
    [{ text: "Empate entre 2 equipes", bold: true },
      dois("8 critérios", "Confronto direto, vitórias, saldo, marcados, sofridos, vermelhos, amarelos, sorteio"),
      dois("5 critérios", "Confronto direto, vitórias, sets average, pontos average, sorteio"),
      dois("8 critérios", "Confronto direto, vitórias, saldo, sofridos, marcados, average, sanções, sorteio")],
    [{ text: "Empate entre 3 ou mais", bold: true },
      dois("7 critérios", "A mesma lista, sem o confronto direto"),
      dois("4 critérios", "A mesma lista, sem o confronto direto"),
      { runs: [{ text: "13 critérios", options: { bold: true, breakLine: true } }, { text: "Outra lista, com confronto só entre as empatadas", options: { bold: true } }] }],
  ], { x: 0.6, y: 2.4, w: 12.13, colW: [2.2, 3.31, 3.31, 3.31], rowH: [0.42, 0.7, 0.5, 1.05, 0.85], fontSize: 14, valign: "top" });
  tx(s, "No futsal, gols marcados vêm antes de gols sofridos. No handebol é o inverso.", 0.6, 6.3, 12.13, 0.45, { fontSize: 17, bold: true, valign: "middle" });
}

pres.addSection({ title: "Arquitetura" });
{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Diagrama de classes do core",
    "Resumo do diagrama de classes (completo no slide de apoio e em docs/diagramas/03). O Classificador conhece só Modalidade e CriterioDesempate.");
  pacote(s, "core.sumula", 0.6, 1.6, 2.95, 2.45, "dados do jogo, todos imutáveis");
  pacote(s, "core.tabela", 0.6, 4.2, 2.95, 2.55, "registra os jogos e calcula a tabela");
  pacote(s, "core.modalidade", 3.7, 1.6, 3.75, 5.15, "as regras que mudam por esporte");
  pacote(s, "core.desempate", 7.6, 1.6, 5.13, 5.15, "cada critério é uma classe; 3 averages herdam de CriterioDeAverage");

  const partida = classe(s, 0.75, 2.05, 1.1, "Partida");
  const placar = classe(s, 2.3, 2.05, 1.1, "Placar");
  const equipe = classe(s, 0.75, 2.85, 1.1, "Equipe");
  const disciplina = classe(s, 2.3, 2.85, 1.1, "Disciplina");
  linha(s, partida.x + partida.w, 2.23, placar.x, 2.23, { losango: true });
  linha(s, 1.85, 2.38, 2.3, 2.95, { losango: true });
  linha(s, partida.cx, partida.base, equipe.cx, equipe.y);

  const chave = classe(s, 0.75, 4.65, 1.1, "Chave");
  const campanha = classe(s, 2.3, 4.65, 1.1, "Campanha");
  const classificador = classe(s, 0.75, 5.45, 1.4, "Classificador");
  const posicao = classe(s, 2.45, 5.45, 0.95, "Posicao");
  linha(s, chave.x + chave.w, 4.83, campanha.x, 4.83, { losango: true });
  tx(s, "1 por equipe", 1.6, 4.42, 0.95, 0.22, { fontSize: 9, color: MUTED, align: "center" });
  linha(s, classificador.cx - 0.25, classificador.y, chave.cx, chave.base, { dash: true, seta: true });
  linha(s, classificador.x + classificador.w, 5.63, posicao.x, 5.63, { dash: true, seta: true });

  const modalidade = classe(s, 4.05, 2.0, 3.05, "Modalidade", { estereotipo: "abstract", abstrata: true,
    ops: ["+ pontosPara(placar, lado)", "+ criterios()", "+ placarDeWO(ausente, jogos)", "+ validar(placar)"] });
  const deGols = classe(s, 3.85, 3.95, 1.75, "ModalidadeDeGols", { estereotipo: "abstract", abstrata: true, ops: ["+ pontosPara()", "+ placarDeWO()"] });
  const voleibol = classe(s, 5.8, 3.95, 1.5, "Voleibol", { ops: ["+ pontosPara()", "+ placarDeWO()", "+ validar()", "+ criterios()"] });
  const futsal = classe(s, 3.8, 5.5, 0.85, "Futsal", { ops: ["+ criterios()"] });
  const handebol = classe(s, 4.75, 5.5, 0.95, "Handebol", { ops: ["+ criterios()"] });
  heranca(s, modalidade, [deGols, voleibol]);
  heranca(s, deGols, [futsal, handebol]);

  const criterio = classe(s, 8.5, 2.0, 3.3, "CriterioDesempate", { estereotipo: "interface",
    ops: ["+ nome()", "+ aplicavelA(qtd)", "+ restritoAosEmpatados()", "+ comparar(a, b, jogos)"] });
  const base = classe(s, 7.8, 3.95, 2.75, "CriterioBase", { estereotipo: "abstract", abstrata: true, ops: ["- nome, mínimo, máximo, restrito"] });
  const sorteio = classe(s, 10.95, 3.95, 1.6, "Sorteio", { ops: ["+ comparar(): sempre 0"] });
  const oito = classe(s, 7.75, 5.25, 2.3, "8 critérios", { ops: ["ConfrontoDireto, MaisVitorias", "MaiorSaldo, Marcados, Sofridos", "Cartões (2), Sanções"] });
  const average = classe(s, 10.3, 5.25, 2.3, "CriterioDeAverage", { estereotipo: "abstract", abstrata: true, ops: ["# pro()  # contra()", "+ comparar()  final"] });
  heranca(s, criterio, [base, sorteio], { tracejada: true });
  heranca(s, base, [oito, average]);

  linha(s, modalidade.x + modalidade.w, 2.75, criterio.x, 2.75, { dash: true, seta: true, color: ACCENT });
  tx(s, "criterios()", 7.15, 2.47, 1.3, 0.24, { fontSize: 9.5, color: ACCENT, align: "center", bold: true });
  tx(s, "devolve a lista", 7.15, 2.8, 1.3, 0.24, { fontSize: 9.5, color: ACCENT, align: "center" });
}

{
  const s = lamina("CONTEUDO", "Arquitetura", "", "Herança e composição",
    "Classes do módulo core. Relatório técnico, seção 7.");
  const cl = (t) => ({ text: t, bold: true, mono: true });
  tabela(s, [{ text: "Classe" }, { text: "Herda de ou implementa" }, { text: "Motivo" }], [
    [cl("Futsal, Handebol"), cl("ModalidadeDeGols"), "Pontuam igual (3, 1, 0) e calculam o WO do mesmo jeito. Cada uma só define a sua lista de critérios"],
    [cl("ModalidadeDeGols, Voleibol"), cl("Modalidade"), "Toda modalidade responde pontosPara, criterios e placarDeWO. O vôlei herda direto porque não tem empate"],
    [cl("8 critérios"), cl("CriterioBase"), "Nome, faixa de empate e escopo dos jogos ficam na base. Cada critério escreve só o comparar"],
    [cl("GolAverage, SetsAverage, PontosAverage"), cl("CriterioDeAverage"), "A conta pró dividido por contra é a mesma. Cada um diz o que é pró e o que é contra"],
    [cl("Sorteio"), cl("CriterioDesempate"), "Implementa a interface direto: não compara estatística nenhuma"],
    [cl("Chave"), { text: "Nenhuma", color: MUTED }, "Tem uma Campanha por equipe (composição)"],
    [cl("Estatisticas"), { text: "Nenhuma", color: MUTED }, "Só métodos static de contagem"],
  ], { x: 0.6, y: 1.55, w: 12.13, colW: [3.55, 2.6, 5.98], rowH: [0.42, 0.68, 0.68, 0.62, 0.68, 0.52, 0.52, 0.52], fontSize: 14 });
  tx(s, "Herança só onde as classes dividem código de verdade. Quando uma classe só usa outra, ela guarda a outra como atributo.", 0.6, 6.35, 12.13, 0.45, { fontSize: 15, bold: true, valign: "middle" });
}

pres.addSection({ title: "Solução" });
{
  const s = lamina("CONTEUDO", "Solução", "", "Como o desempate é calculado",
    "Trecho de core/.../tabela/Classificador.java, com cortes. O código completo está no repositório.");
  lista(s, [
    "Ordena as equipes por pontos",
    "Para cada grupo empatado, pede à modalidade a lista de critérios",
    "Pula o critério que não vale para aquele número de equipes",
    "O primeiro que separa alguém divide o grupo em blocos",
    "Bloco de duas ou mais volta ao começo da lista. Ninguém separou: pendente de sorteio",
  ], 0.6, 1.6, 4.7, 3.9, { numerada: true, fontSize: 16, espaco: 10 });
  tx(s, [b("Polimorfismo. "), n("O separar() chama criterio.comparar(a, b, jogos) sem saber qual critério é. Cada objeto responde com a sua regra.")], 0.6, 5.55, 4.7, 1.2, { fontSize: 14 });
  codigo(s, [
    "for (int i = primeiroCriterio; i < criterios.size(); i++) {",
    "    CriterioDesempate criterio = criterios.get(i);",
    "    if (!criterio.aplicavelA(qtdParaAplicar)) {",
    "        continue;",
    "    }",
    "    List<List<Equipe>> blocos =",
    "            separar(grupo, criterio, visiveis);",
    "    if (blocos.size() == 1) {",
    "        continue;",
    "    }",
    "    for (List<Equipe> bloco : blocos) {",
    "        if (bloco.size() == 1) {",
    "            classificacao.add(new Posicao(classificacao.size() + 1,",
    "                    bloco.get(0), pontos, criterio.nome(), false));",
    "        } else if (recomecaQuandoOEmpateDiminui()) {",
    "            desempatar(bloco, ..., 0, bloco.size(), ...);",
    "        }",
    "    }",
    "    return;",
    "}",
  ], 5.55, 1.6, 7.18, 5.15, { rotulo: "Classificador.java (trecho)", destaque: [6, 14] });
}

{
  const s = lamina("CONTEUDO", "Solução", "", "Trechos do código",
    "Futsal.java e Chave.java, sem cortes no miolo. Campanha.java: só a assinatura do método.");
  codigo(s, [
    "@Override",
    "public List<CriterioDesempate> criterios() {",
    "    List<CriterioDesempate> lista = new ArrayList<>();",
    "    lista.add(new ConfrontoDireto(this));",
    "    lista.add(new MaisVitorias());",
    "    lista.add(new MaiorSaldo());",
    "    lista.add(new MaisMarcados());",
    "    lista.add(new MenosSofridos());",
    "    lista.add(new MenosCartoesVermelhos());",
    "    lista.add(new MenosCartoesAmarelos());",
    "    lista.add(new Sorteio());",
    "    return lista;",
    "}",
  ], 0.6, 1.6, 5.95, 3.8, { rotulo: "Futsal.java", destaque: [6, 7] });
  codigo(s, [
    "Placar efetivo = placarEfetivo(partida);",
    "partidas.add(partida);",
    "for (Lado lado : Lado.values()) {",
    "    int pontos = modalidade.pontosPara(efetivo, lado);",
    "    int resultado = Integer.compare(",
    "            efetivo.de(lado), efetivo.contra(lado));",
    "    campanhas.get(partida.equipeDo(lado))",
    "            .registrar(pontos, resultado);",
    "}",
    "",
    "void registrar(int pontosGanhos, int resultado)",
  ], 6.78, 1.6, 5.95, 3.8, { rotulo: "Chave.java e Campanha.java", destaque: [3, 10] });
  tx(s, "No Handebol, MenosSofridos vem antes de MaisMarcados, e o Classificador é o mesmo.", 0.6, 5.6, 5.95, 0.9, { fontSize: 15 });
  tx(s, "A Campanha não tem setters. Só a Chave, que está no mesmo pacote, chama registrar.", 6.78, 5.6, 5.95, 0.9, { fontSize: 15 });
}

{
  const s = lamina("CONTEUDO", "Solução", "", "O empate triplo da capa",
    "SUP-01: leitura nossa do regulamento, a confirmar com a comissão técnica. Teste TU-01 (FutsalEmpateTriploTest).");
  tx(s, "Jogos: IFCE 4 x 1 IFG · IFG 3 x 1 IFSP · IFSP 4 x 3 IFCE", 0.6, 1.55, 7.0, 0.36, { fontSize: 16, bold: true });
  const pos = (lugar, crit, cinza) => ({ runs: [{ text: lugar + "  ", options: { bold: !cinza } }, { text: crit }], color: cinza ? MUTED : INK });
  tabela(s, [{ text: "Equipe" }, { text: "Pts" }, { text: "Saldo" }, { text: "Nossa leitura" }, { text: "Outra leitura" }], [
    [{ text: "IFCE", bold: true }, "3", "+2", pos("1º", "saldo de gols"), pos("1º", "saldo de gols", true)],
    [{ text: "IFG", bold: true }, "3", "-1", pos("2º", "confronto direto"), pos("3º", "gols marcados", true)],
    [{ text: "IFSP", bold: true }, "3", "-1", pos("3º", "confronto direto"), pos("2º", "gols marcados", true)],
  ], { x: 0.6, y: 2.1, w: 7.0, colW: [1.05, 0.65, 0.8, 2.25, 2.25], rowH: [0.42, 0.62, 0.62, 0.62], fontSize: 15 });
  tx(s, "Com três empatadas não vale o confronto direto. O saldo separa o IFCE. Sobram IFG e IFSP: na nossa leitura a lista recomeça para as duas, e o confronto direto põe o IFG em 2º. Sem recomeçar, gols marcados poria o IFSP em 2º.", 0.6, 4.75, 7.0, 1.7, { fontSize: 16 });
  codigo(s, [
    "protected boolean recomecaQuandoOEmpateDiminui() {",
    "    return true;",
    "}",
  ], 7.95, 1.55, 4.78, 1.55, { rotulo: "Classificador.java", fontSize: 10.5, destaque: [1] });
  const item = (k, d) => [{ text: k, options: { bold: true, fontFace: MONO } }, { text: "  " + d }];
  lista(s, [
    item("true", "a lista recomeça para as duas que sobraram"),
    item("false", "segue a lista dos três, e o IFSP sobe a 2º"),
    item("protected", "o teste troca a leitura numa subclasse"),
  ], 7.95, 3.4, 4.78, 1.9, { fontSize: 15, espaco: 10 });
  tx(s, "O teste TU-01 confere as duas leituras. O core tem 37 testes passando, rodando só com JDK e JUnit.", 7.95, 5.5, 4.78, 1.0, { fontSize: 15 });
}

pres.addSection({ title: "Execução" });
{
  const s = lamina("CONTEUDO", "Execução", "", "O sistema rodando",
    "Tela real da interface (Classificação), com a chave do exemplo. Placares fictícios.");
  lista(s, [
    [b("Registrar. "), n("Carregar o exemplo do empate triplo: cria a chave e registra os três placares")],
    [b("Classificação. "), n("Cada posição com o critério que a decidiu")],
    [b("Retificação. "), n("IFSP x IFCE vira 4 x 4: a tabela é recalculada e o IFCE vai a 4 pontos")],
    [b("Auditoria. "), n("Recalcula a tabela a partir do histórico e compara com a gravada")],
  ], 0.6, 1.6, 4.4, 5.0, { numerada: true, fontSize: 16, espaco: 14 });
  const w = 7.45, h = w * 762 / 2124;
  s.addShape(S.RECTANGLE, { x: 5.28, y: 1.6, w: w + 0.04, h: h + 0.04, fill: { color: WHITE }, line: { color: LINE, width: 1 } });
  s.addImage({ path: path.join(__dirname, "tela-classificacao-recorte.png"), x: 5.3, y: 1.62, w, h });
  tx(s, "A tela não calcula nada. Ela chama a API, e quem calcula é o core: Modalidade, critérios e Classificador. A parte distribuída fica para o bloco de Sistemas Distribuídos.", 5.28, 4.5, 7.45, 1.4, { fontSize: 16 });
}

pres.addSection({ title: "Apoio" });
{
  const s = lamina("CONTEUDO", "Apoio", "", "Diagrama de classes completo (apoio)",
    "docs/diagramas/03-classes-core.png (fonte em 03-classes-core.drawio).");
  const h = 5.25, w = h * 3912 / 2156;
  s.addImage({ path: UML, x: (13.333 - w) / 2, y: 1.5, w, h });
}

salvar(OUT);
