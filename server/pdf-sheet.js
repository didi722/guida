// Scheda tour in PDF, formato presentazione (16:9): una pagina per ogni pagina della scheda, con l'intestazione del sito in alto e i dati d'impresa in fondo.
// Le posizioni sono in punti su una pagina di 960 × 540 e vanno tenute uguali a quelle del pannello (public/js/admin-sheet.js).
import fs from 'node:fs';
import { COLORS as C, createBareDoc, fold } from './pdf.js';
import { LAYOUTS } from './tourSheets.js';
import { pick } from './langs.js';

export const SLIDE = { w: 960, h: 540, m: 40, header: 56, footer: 38 };
const TOP = SLIDE.header + 26; // dove comincia il contenuto
const BOTTOM = SLIDE.h - SLIDE.footer - 8;
const CW = SLIDE.w - SLIDE.m * 2;

/** Dove stanno titolo e riquadri di ogni disposizione: x, y, larghezza, altezza. */
export function boxesOf(layout) {
  const m = SLIDE.m;
  const bodyY = TOP + 76;
  const bodyH = BOTTOM - bodyY;
  switch (layout) {
    case 'cover': return { title: [m, TOP + 60, 410, 150], subtitle: [m, TOP + 220, 410, 110], images: [[500, TOP - 10, SLIDE.w - m - 500, BOTTOM - TOP + 10]] };
    case 'text-image': return { title: [m, TOP, CW, 46], text: [m, bodyY, 500, bodyH], images: [[570, bodyY, SLIDE.w - m - 570, bodyH]] };
    case 'image-text': return { title: [m, TOP, CW, 46], text: [m + 380, bodyY, CW - 380, bodyH], images: [[m, bodyY, 350, bodyH]] };
    case 'text': return { title: [m, TOP, CW, 46], text: [m, bodyY, CW, bodyH], images: [] };
    case 'gallery': {
      const w = (CW - 32) / 3;
      return { title: [m, TOP, CW, 46], text: [m, bodyY + 222, CW, bodyH - 222], images: [0, 1, 2].map((i) => [m + i * (w + 16), bodyY, w, 206]) };
    }
    case 'two-columns': {
      const w = (CW - 32) / 2;
      return { title: [m, TOP, CW, 46], head1: [m, bodyY, w, 24], text: [m, bodyY + 38, w, bodyH - 38], head2: [m + w + 32, bodyY, w, 24], text2: [m + w + 32, bodyY + 38, w, bodyH - 38], images: [] };
    }
    default: return { title: [m, TOP, CW, 46], images: [] };
  }
}

// ───────────── testo ─────────────
/** «Testo semplice» → blocchi: righe che cominciano con «- » o «• » sono elenchi, il resto sono paragrafi (separati da una riga vuota). */
export function blocksOf(text) {
  const blocks = [];
  for (const para of String(text ?? '').split(/\n{2,}/)) {
    const lines = para.split('\n').map((x) => x.trim()).filter(Boolean);
    let buf = [];
    const flush = () => { if (buf.length) blocks.push({ type: 'p', text: buf.join(' ') }); buf = []; };
    for (const line of lines) {
      const m = /^[-•*]\s+(.*)$/.exec(line);
      if (m) { flush(); blocks.push({ type: 'li', text: m[1] }); } else buf.push(line);
    }
    flush();
  }
  return blocks;
}

/** «**grassetto**» e «*corsivo*» in un testo → pezzi { t, b, i }. Un asterisco senza il suo compagno resta com'è. */
export function runsOf(text) {
  const runs = [];
  let last = 0;
  const re = /\*\*(\S(?:[^*]*?\S)?)\*\*|\*(\S(?:[^*]*?\S)?)\*/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) runs.push({ t: text.slice(last, m.index) });
    runs.push(m[1] != null ? { t: m[1], b: true } : { t: m[2], i: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) runs.push({ t: text.slice(last) });
  return runs.length ? runs : [{ t: '' }];
}

const GAP = { p: 1.2, li: 0.4 };
// ───────────── impaginazione del testo ─────────────
const CJK_CHAR = /[\u2E80-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
const fontOf = (r) => (r.b ? 'B' : r.i ? 'I' : 'R');

/** Il testo di un blocco spezzato in parole e spazi, ciascuno con il suo carattere (le righe si vanno a capo da sole; i caratteri giapponesi vanno a capo ovunque). */
function tokensOf(text) {
  const out = [];
  for (const run of runsOf(text)) {
    let word = '';
    const push = () => { if (word) out.push({ t: word, font: fontOf(run), space: false }); word = ''; };
    for (const ch of run.t) {
      if (/\s/.test(ch)) { push(); out.push({ t: ' ', font: fontOf(run), space: true }); } else if (CJK_CHAR.test(ch)) { push(); out.push({ t: ch, font: fontOf(run), space: false, cjk: true }); } else word += ch;
    }
    push();
  }
  return out;
}

/** Le righe di un blocco: ogni riga è un elenco di pezzi { t, font, x } (x relativo all'inizio della casella), e la larghezza è già misurata. */
function layoutBlock(doc, text, size, width) {
  const lines = [[]];
  let x = 0;
  for (const tk of tokensOf(text)) {
    doc.font(tk.font).fontSize(size);
    const w = doc.widthOfString(tk.t);
    const line = lines[lines.length - 1];
    if (tk.space) {
      if (line.length) { x += w; line.push({ ...tk, w, x: x - w }); }
      continue;
    }
    if (x + w > width && line.some((p) => !p.space)) {
      while (line.length && line[line.length - 1].space) line.pop(); // niente spazi in fondo alla riga
      lines.push([]);
      x = 0;
    }
    lines[lines.length - 1].push({ ...tk, w, x });
    x += w;
  }
  doc.font('R');
  return lines.filter((l) => l.length);
}

/** L'altezza di una riga (con l'interlinea) per un corpo. */
const lineHeight = (doc, size) => { doc.font('R').fontSize(size); return doc.heightOfString('Ag', { width: 10000, lineGap: size * 0.28 }); };

function blockLines(doc, b, size, w) {
  return layoutBlock(doc, b.text, size, w - (b.type === 'li' ? size * 1.1 : 0));
}

function measure(doc, blocks, size, w) {
  const lh = lineHeight(doc, size);
  let h = 0;
  blocks.forEach((b, i) => {
    h += blockLines(doc, b, size, w).length * lh;
    if (i < blocks.length - 1) h += size * (blocks[i + 1].type === 'li' && b.type === 'li' ? GAP.li : GAP.p);
  });
  return h;
}

/** Scrive un testo in un riquadro con il corpo più grande che ci sta (da `max` a `min`), al centro in verticale se `center`. @returns {boolean} false se non ci sta nemmeno al minimo (viene tagliato). */
function drawText(doc, text, [x, y, w, h], { max = 17, min = 9, center = false } = {}) {
  const blocks = blocksOf(fold(text));
  if (!blocks.length) return true;
  let size = max;
  while (size > min && measure(doc, blocks, size, w) > h) size -= 0.5;
  const total = measure(doc, blocks, size, w);
  const fits = total <= h;
  const lh = lineHeight(doc, size);
  doc.save();
  doc.rect(x, y, w, h + 2).clip();
  doc.fillColor(C.text).fontSize(size);
  let cy = center && fits ? y + (h - total) / 2 : y;
  blocks.forEach((b, i) => {
    const indent = b.type === 'li' ? size * 1.1 : 0;
    if (b.type === 'li' && cy < y + h) doc.font('R').fillColor(C.bronze).text('•', x, cy, { width: indent, lineBreak: false }).fillColor(C.text);
    for (const line of blockLines(doc, b, size, w)) {
      if (cy + lh <= y + h + 2) for (const p of line) if (!p.space) doc.font(p.font).fontSize(size).text(p.t, x + indent + p.x, cy, { lineBreak: false });
      cy += lh;
    }
    if (i < blocks.length - 1) cy += size * (blocks[i + 1].type === 'li' && b.type === 'li' ? GAP.li : GAP.p);
  });
  doc.font('R');
  doc.restore();
  return fits;
}

/** Un titolo (grassetto) in un riquadro: si rimpicciolisce se è lungo. */
function drawHeading(doc, text, [x, y, w, h], { max, min = 12, color = C.ink, align = 'left' } = {}) {
  const t = fold(text);
  if (!t) return;
  let size = max;
  doc.font('B').fontSize(size);
  while (size > min && doc.heightOfString(t, { width: w, lineGap: 2 }) > h) { size -= 1; doc.fontSize(size); }
  doc.fontSize(size).fillColor(color).text(t, x, y, { width: w, height: h, align, lineGap: 2, ellipsis: true });
}

// ───────────── immagini ─────────────
/** Un'immagine ritagliata a riempire il riquadro, con gli angoli arrotondati. @returns {string|null} un avviso se non si può disegnare */
function drawImage(app, doc, name, [x, y, w, h]) {
  if (!name) return null;
  if (!/\.(jpg|png)$/.test(name)) return 'formato immagine non adatto al PDF (serve JPEG o PNG)';
  const file = app.media.file(name);
  if (!fs.existsSync(file)) return 'immagine non trovata';
  try {
    doc.save();
    doc.roundedRect(x, y, w, h, 8).clip();
    doc.image(file, x, y, { cover: [w, h], align: 'center', valign: 'center' });
    doc.restore();
    return null;
  } catch {
    doc.restore();
    return 'immagine non leggibile';
  }
}

// ───────────── intestazione e piè di pagina ─────────────
function drawFrame(doc, app, lang, n, total, credits = '') {
  const { site } = app.cfg;
  doc.save();
  doc.rect(0, 0, SLIDE.w, SLIDE.header).fill(C.band);
  doc.fillColor(C.ink).font('B').fontSize(19).text(fold(site.name), SLIDE.m, 13, { lineBreak: false });
  doc.font('R').fontSize(7.5).text(fold(pick(site.tagline, lang).toUpperCase()), SLIDE.m, 38, { characterSpacing: 1.2, lineBreak: false });
  const contact = [site.email, site.phone].filter(Boolean);
  contact.slice(0, 2).forEach((line, i) => doc.font('B').fontSize(9.5).fillColor(C.ink).text(fold(line), SLIDE.m, 15 + i * 15, { width: CW, align: 'right', lineBreak: false }));
  const y = SLIDE.h - SLIDE.footer;
  doc.moveTo(SLIDE.m, y).lineTo(SLIDE.w - SLIDE.m, y).lineWidth(0.5).strokeColor(C.line).stroke();
  const vat = site.vatNumber ? `${pick({ it: 'P.IVA', en: 'VAT no.', es: 'N.º IVA', ja: 'VAT番号' }, lang)} ${site.vatNumber}` : '';
  const line = [site.legalName || site.name, vat, site.guideLicense, site.address].filter(Boolean).join('  ·  ');
  doc.font('R').fontSize(7.5).fillColor(C.muted).text(fold(line), SLIDE.m, y + 11, { width: CW - 60, lineBreak: false, ellipsis: true });
  if (total > 1) doc.text(`${n} / ${total}`, SLIDE.m, y + 11, { width: CW, align: 'right', lineBreak: false });
  // i crediti delle foto della pagina (solo quelle la cui licenza chiede di citare l'autore)
  if (credits) doc.font('L').fontSize(6.5).fillColor(C.muted).text(fold(`${pick({ it: 'Foto', en: 'Photo', es: 'Foto', ja: '写真' }, lang)}: ${credits}`), SLIDE.m, y + 23, { width: CW, lineBreak: false, ellipsis: true });
  doc.restore();
}

/**
 * La scheda in PDF.
 * @param {object} sheet { title, lang, pages }
 * @returns {Promise<{ buffer: Buffer, warnings: string[] }>} gli avvisi dicono quali pagine hanno un testo troppo lungo o un'immagine mancante
 */
export async function renderSheetPdf(app, sheet) {
  const lang = sheet.lang;
  const doc = createBareDoc(app, { title: sheet.title, subject: sheet.title, lang, size: [SLIDE.w, SLIDE.h] });
  const warnings = [];
  sheet.pages.forEach((page, i) => {
    if (i > 0) doc.addPage({ size: [SLIDE.w, SLIDE.h], margin: 0 });
    const credits = [...new Set(page.images.filter(Boolean).map((name) => app.media.get(name)).filter((m) => m?.credit && m.credit_required).map((m) => m.credit))].join('  ·  ');
    drawFrame(doc, app, lang, i + 1, sheet.pages.length, credits);
    const spec = LAYOUTS[page.layout] ?? LAYOUTS.text;
    const box = boxesOf(page.layout);
    const at = `Pagina ${i + 1}`;
    if (page.layout === 'cover') {
      drawHeading(doc, page.title, box.title, { max: 40, min: 20 });
      doc.moveTo(box.subtitle[0], box.subtitle[1] - 12).lineTo(box.subtitle[0] + 60, box.subtitle[1] - 12).lineWidth(2).strokeColor(C.gold).stroke();
      if (!drawText(doc, page.subtitle, box.subtitle, { max: 19, min: 11 })) warnings.push(`${at}: il sottotitolo è troppo lungo e viene tagliato.`);
    } else {
      drawHeading(doc, page.title, box.title, { max: 28, min: 16 });
      doc.moveTo(SLIDE.m, TOP + 48).lineTo(SLIDE.m + 60, TOP + 48).lineWidth(2).strokeColor(C.gold).stroke();
    }
    for (const f of ['head1', 'head2']) if (spec.fields.includes(f)) drawHeading(doc, page[f], box[f], { max: 16, min: 11, color: C.bronze });
    for (const f of ['text', 'text2']) if (spec.fields.includes(f) && !drawText(doc, page[f], box[f], { center: true })) warnings.push(`${at}: il testo è troppo lungo e viene tagliato: accorcialo o spostalo in un'altra pagina.`);
    const missing = page.images.filter((n) => !n).length;
    if (missing) warnings.push(`${at}: ${missing === 1 ? 'manca un\'immagine' : `mancano ${missing} immagini`}.`);
    page.images.forEach((name, k) => {
      const bad = drawImage(app, doc, name, box.images[k]);
      if (bad) warnings.push(`${at}: ${bad}.`);
    });
  });
  const buffer = await new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.end();
  });
  return { buffer, warnings };
}
