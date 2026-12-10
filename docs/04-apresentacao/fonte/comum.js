const path = require("path");
const pptxgen = require("pptxgenjs");

const FONTE = "Calibri", MONO = "Consolas";
const INK = "1F1F1F", MUTED = "5F6368", LINE = "C8C8C8", FILL = "F4F5F5", ACCENT = "1B6B3A", AMBER = "B26A00", RED = "B3261E";
const GREENFILL = "E8F1EA", GRAYFILL = "EFEFEF", HILITE = "FFF1B8", WHITE = "FFFFFF";
const REG = "Regulamento JIF Etapa Nacional 2026";
const PROFESSOR = "Leandro Alexandre Freitas";

async function trocarMarcadores(arquivo) {
  const fs = require("fs");
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(arquivo));
  const limpo = new JSZip();
  for (const nome of Object.keys(zip.files)) {
    if (zip.files[nome].dir) continue;
    if (!nome.endsWith(".xml")) { limpo.file(nome, await zip.file(nome).async("nodebuffer"), { createFolders: false }); continue; }
    const xml = await zip.file(nome).async("string");
    let novo = xml.split('char="\u2013"').join('char="\u2022"').split('char="\u2014"').join('char="\u2022"');
    if (/^ppt\/slides\/slide\d+\.xml$/.test(nome)) novo = novo.replace(/(<\/a:r>)<a:pPr\b(?:[^>]*\/>|[^>]*>[\s\S]*?<\/a:pPr>)/g, "$1");
    limpo.file(nome, novo, { createFolders: false });
  }
  fs.writeFileSync(arquivo, await limpo.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

function novoDeck({ titulo, notas, disciplina }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: FONTE, bodyFontFace: FONTE };
  pres.title = titulo;
  pres.author = "Maycon Douglas da Silva, Felype de Moura Lino e Silva, Maria Eduarda Mendonça Fernandes";
  const S = pres.shapes;

  pres.defineSlideMaster({
    title: "CAPA",
    background: { color: WHITE },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.3, w: 7.5, h: 1.7, fontSize: 44, bold: true, color: INK, margin: 0, valign: "top", align: "left", fontFace: FONTE }, text: "Título" } },
      { placeholder: { options: { name: "sub", type: "body", x: 0.8, y: 3.1, w: 7.4, h: 0.9, fontSize: 20, color: MUTED, margin: 0, valign: "top", fontFace: FONTE }, text: "Subtítulo" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTEUDO",
    background: { color: WHITE },
    slideNumber: { x: 12.13, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: MUTED, align: "right", fontFace: FONTE },
    objects: [
      { text: { text: "IFG Câmpus Inhumas  |  " + disciplina, options: { x: 0.6, y: 0.22, w: 9.0, h: 0.28, fontSize: 11, color: MUTED, margin: 0, valign: "middle", fontFace: FONTE } } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.55, w: 12.13, h: 0.75, fontSize: 30, bold: true, color: INK, margin: 0, valign: "middle", align: "left", fontFace: FONTE }, text: "Título" } },
      { placeholder: { options: { name: "fonte", type: "body", x: 0.6, y: 6.95, w: 11.3, h: 0.3, fontSize: 10, color: MUTED, margin: 0, valign: "middle", fontFace: FONTE }, text: "Fonte" } },
    ],
  });

  function tx(s, text, x, y, w, h, o = {}) {
    s.addText(text, Object.assign({ x, y, w, h, isTextBox: true, margin: 0, fontSize: 14, color: INK, valign: "top", align: "left", fontFace: FONTE }, o));
  }
  function linha(s, x1, y1, x2, y2, o = {}) {
    const ln = { color: o.color || INK, width: o.width || 1.25 };
    if (o.dash) ln.dashType = "dash";
    if (o.seta) ln.endArrowType = "triangle";
    if (o.setaInicio) ln.beginArrowType = "triangle";
    if (o.losango) ln.beginArrowType = "diamond";
    s.addShape(S.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), flipH: x2 < x1, flipV: y2 < y1, line: ln });
  }
  function lista(s, itens, x, y, w, h, o = {}) {
    const runs = [];
    itens.forEach((it, i) => {
      const partes = typeof it === "string" ? [{ text: it }] : it;
      partes.forEach((p, j) => {
        const opt = Object.assign({}, p.options || {});
        if (j === 0) {
          opt.bullet = o.numerada ? { type: "number", indent: 24 } : { characterCode: "2022", indent: 18 };
          opt.paraSpaceAfter = o.espaco === undefined ? 8 : o.espaco;
        }
        if (j === partes.length - 1 && i < itens.length - 1) opt.breakLine = true;
        runs.push({ text: p.text, options: opt });
      });
    });
    tx(s, runs, x, y, w, h, { fontSize: o.fontSize || 16 });
  }
  function tabela(s, cab, linhas, o) {
    const fs = o.fontSize || 14;
    const bord = (pt, cor) => [{ type: "none" }, { type: "none" }, { type: "solid", pt, color: cor }, { type: "none" }];
    const celula = (c, extra) => {
      const spec = typeof c === "string" ? { text: c } : c;
      const opt = Object.assign({ fontFace: FONTE, fontSize: fs, color: INK, valign: o.valign || "middle", margin: [3.6, 7.2, 3.6, 7.2] }, extra);
      if (spec.bold) opt.bold = true;
      if (spec.color) opt.color = spec.color;
      if (spec.mono) { opt.fontFace = MONO; opt.fontSize = fs - 1; }
      let conteudo = spec.text;
      if (spec.runs) {
        conteudo = spec.runs.map((r) => ({ text: r.text, options: Object.assign({ fontFace: opt.fontFace, fontSize: opt.fontSize, color: opt.color }, r.options || {}) }));
      }
      return { text: conteudo, options: opt };
    };
    const rows = [];
    if (cab) rows.push(cab.map((h) => celula(h, { bold: true, border: bord(1.5, INK) })));
    linhas.forEach((l) => rows.push(l.map((c, j) => celula(c, Object.assign({ border: bord(0.75, LINE) }, o.primeiraNegrito && j === 0 ? { bold: true } : {})))));
    s.addTable(rows, { x: o.x, y: o.y, w: o.w, colW: o.colW, rowH: o.rowH });
  }
  function comp(s, tipo, x, y, w, h, titulo, linhas = []) {
    const st = { nosso: { fill: GREENFILL, line: ACCENT, sub: MUTED }, infra: { fill: GRAYFILL, line: "9E9E9E", sub: MUTED }, ator: { fill: WHITE, line: INK, sub: MUTED } }[tipo];
    s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color: st.fill }, line: { color: st.line, width: 1.25 } });
    const runs = [{ text: titulo, options: { bold: true, fontSize: 15, color: INK, breakLine: linhas.length > 0 } }];
    linhas.forEach((t, i) => runs.push({ text: t, options: { fontSize: 12, color: st.sub, breakLine: i < linhas.length - 1 } }));
    s.addText(runs, { x: x + 0.08, y, w: w - 0.16, h, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: FONTE });
  }

  const PALAVRAS = new Set(["public", "private", "protected", "static", "final", "class", "extends", "implements", "return", "if", "else", "for", "new", "void", "int", "long", "boolean", "true", "false", "null", "continue", "synchronized", "throw", "try", "catch", "abstract", "interface"]);
  const COD = { texto: "1F1F1F", palavra: "0033B3", comentario: "7A7A7A" };
  function codigo(s, linhasDeCodigo, x, y, w, h, o = {}) {
    const fs = o.fontSize || 12;
    const destaque = new Set(o.destaque || []);
    s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color: FILL }, line: { color: "D5D8D8", width: 0.75 } });
    if (o.rotulo) {
      s.addText(o.rotulo, { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.3, fontSize: 11, color: MUTED, margin: 0, isTextBox: true, fontFace: MONO, valign: "middle" });
    }
    const runs = [];
    linhasDeCodigo.forEach((ln, i) => {
      const ultimo = i === linhasDeCodigo.length - 1;
      const pecas = [];
      let codigoDaLinha = ln, comentario = "";
      const k = ln.indexOf("//");
      if (k >= 0) { codigoDaLinha = ln.slice(0, k); comentario = ln.slice(k); }
      if (o.plano) {
        pecas.push({ text: ln.length ? ln : " ", options: { color: COD.texto } });
      } else {
        const tokens = codigoDaLinha.split(/(\s+|[(){}\[\];,.<>=!+\-*\/&|?:"])/).filter((t) => t !== "");
        tokens.forEach((t) => pecas.push({ text: t, options: { color: PALAVRAS.has(t) ? COD.palavra : COD.texto } }));
        if (comentario) pecas.push({ text: comentario, options: { color: COD.comentario, italic: true } });
        if (pecas.length === 0) pecas.push({ text: " ", options: { color: COD.texto } });
      }
      pecas.forEach((p) => { p.options.fontFace = MONO; p.options.fontSize = fs; if (destaque.has(i)) { p.options.highlight = HILITE; p.options.bold = true; } });
      pecas[pecas.length - 1].options.breakLine = !ultimo;
      runs.push(...pecas);
    });
    const topo = o.rotulo ? 0.5 : 0.18;
    s.addText(runs, { x: x + 0.2, y: y + topo, w: w - 0.4, h: h - topo - 0.12, margin: 0, valign: "top", isTextBox: true, lineSpacingMultiple: 1.05 });
  }

  function classe(s, x, y, w, nome, o = {}) {
    const ops = o.ops || [];
    const hNome = o.estereotipo ? 0.52 : 0.36;
    const hOps = ops.length ? 0.1 + ops.length * 0.22 : 0;
    const h = hNome + hOps;
    s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color: WHITE }, line: { color: o.borda || INK, width: 1 } });
    const runs = [];
    if (o.estereotipo) runs.push({ text: "«" + o.estereotipo + "»", options: { fontSize: 10, color: MUTED, breakLine: true } });
    runs.push({ text: nome, options: { fontSize: 13, bold: true, italic: !!o.abstrata, color: INK } });
    s.addText(runs, { x, y: y + 0.02, w, h: hNome, align: "center", valign: "middle", margin: 0, isTextBox: true, fontFace: FONTE });
    if (ops.length) {
      linha(s, x, y + hNome, x + w, y + hNome, { color: INK, width: 0.75 });
      s.addText(ops.map((t, i) => ({ text: t, options: { breakLine: i < ops.length - 1 } })),
        { x: x + 0.07, y: y + hNome + 0.05, w: w - 0.12, h: hOps - 0.06, fontSize: 10.5, color: INK, margin: 0, valign: "top", isTextBox: true, fontFace: FONTE });
    }
    return { x, y, w, h, cx: x + w / 2, base: y + h };
  }
  function heranca(s, pai, filhos, o = {}) {
    const yBarra = o.yBarra || (pai.base + (Math.min(...filhos.map((f) => f.y)) - pai.base) / 2);
    const tri = 0.2, triH = 0.16;
    s.addShape(S.ISOSCELES_TRIANGLE, { x: pai.cx - tri / 2, y: pai.base, w: tri, h: triH, fill: { color: WHITE }, line: { color: INK, width: 1 } });
    const ln = { color: INK, width: 1, dash: !!o.tracejada };
    linha(s, pai.cx, pai.base + triH, pai.cx, yBarra, ln);
    const xs = filhos.map((f) => f.cx).concat([pai.cx]);
    if (filhos.length > 1 || Math.abs(filhos[0].cx - pai.cx) > 0.01) linha(s, Math.min(...xs), yBarra, Math.max(...xs), yBarra, ln);
    filhos.forEach((f) => linha(s, f.cx, yBarra, f.cx, f.y, ln));
  }
  function pacote(s, nome, x, y, w, h, legenda) {
    s.addShape(S.RECTANGLE, { x, y, w, h, fill: { color: WHITE }, line: { color: MUTED, width: 1, dashType: "dash" } });
    s.addText(nome, { x: x + 0.12, y: y + 0.06, w: w - 0.24, h: 0.28, fontSize: 12, bold: true, color: INK, margin: 0, isTextBox: true, fontFace: FONTE });
    if (legenda) s.addText(legenda, { x: x + 0.12, y: y + h - 0.36, w: w - 0.24, h: 0.3, fontSize: 11, italic: true, color: MUTED, margin: 0, isTextBox: true, fontFace: FONTE, valign: "middle" });
  }

  let n = 0;
  const proximaNota = () => notas[n++];
  function capa({ kicker, subtitulo, pergunta, secao }) {
    const s = pres.addSlide({ masterName: "CAPA", sectionTitle: secao });
    tx(s, kicker, 0.8, 0.85, 7.5, 0.3, { fontSize: 14, color: MUTED });
    s.addText("Apuração de competições\ndo JIF", { placeholder: "title" });
    s.addText(subtitulo, { placeholder: "sub" });
    s.addNotes(proximaNota());
    ["Maycon Douglas da Silva", "Felype de Moura Lino e Silva", "Maria Eduarda Mendonça Fernandes"].forEach((nome, i) => tx(s, nome, 0.8, 4.45 + i * 0.38, 7.2, 0.34, { fontSize: 17 }));
    tx(s, "Professor: " + PROFESSOR, 0.8, 5.75, 7.2, 0.34, { fontSize: 15, color: MUTED });
    tx(s, "IFG Câmpus Inhumas · Engenharia de Software · dezembro de 2026", 0.8, 6.55, 7.5, 0.3, { fontSize: 13, color: MUTED });
    linha(s, 8.6, 1.5, 8.6, 5.9, { color: LINE, width: 1 });
    tx(s, "Chave A, futsal", 9.1, 1.5, 3.6, 0.3, { fontSize: 14, color: MUTED });
    tabela(s, null, [
      [{ text: "IFCE", bold: true }, { text: "3 pontos" }],
      [{ text: "IFG", bold: true }, { text: "3 pontos" }],
      [{ text: "IFSP", bold: true }, { text: "3 pontos" }],
    ], { x: 9.1, y: 1.9, w: 3.6, colW: [1.5, 2.1], rowH: [0.55, 0.55, 0.55], fontSize: 20 });
    tx(s, pergunta, 9.1, 4.0, 3.6, 1.2, { fontSize: 20, bold: true });
    tx(s, "Placares fictícios, só para ilustrar", 9.1, 5.55, 3.6, 0.3, { fontSize: 12, color: MUTED });
    return s;
  }
  function lamina(layout, secao, kicker, titulo, fonte) {
    const s = pres.addSlide({ masterName: "CONTEUDO", sectionTitle: secao });
    s.addText(titulo, { placeholder: "title" });
    if (fonte) s.addText(fonte, { placeholder: "fonte" });
    s.addNotes(proximaNota());
    return s;
  }
  async function salvar(saida) {
    if (n !== notas.length) throw new Error("Notas e lâminas não batem: " + n + " lâminas, " + notas.length + " notas.");
    await pres.writeFile({ fileName: saida });
    await trocarMarcadores(saida);
    console.log("ok", saida);
  }

  return {
    pres, S, REG, FONTE, MONO, PROFESSOR,
    INK, MUTED, LINE, FILL, ACCENT, AMBER, RED, GREENFILL, GRAYFILL, HILITE, WHITE,
    tx, linha, lista, tabela, comp, codigo, classe, heranca, pacote, lamina, capa, proximaNota, salvar,
  };
}

module.exports = { novoDeck };
