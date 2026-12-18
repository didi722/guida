// Preventivo della guida per un'agenzia (richiesta arrivata per email): servizi a ore con il calcolo dal listino (festivo, notturno, auricolari)
// e il PDF con il dettaglio dei costi, da allegare alla risposta. Senza database: si compila, si controlla e si scarica.
import { quoteNo } from './quoteNo.js';
import { partnerTerms, SERVICES, MAX_HOURS, HOUR_STEP } from './rates.js';
import { PAGE, CW, COLORS, createDoc, ensure, finishDoc, fold, keyValueRows } from './pdf.js';
import { makeT } from './i18n.js';
import { LANGS, LANG_META, normLang } from './langs.js';
import { addDays, fmtDate, fromMin, isDate, isTime, nowRome, toMin } from './time.js';
import { cleanText, formatMoney, parseEuros } from './util.js';

const C = COLORS;
export const MAX_ROWS = 10;
/** Le voci che si possono abbuonare (non si fanno pagare) riga per riga; con «abbuona tutti i sovrapprezzi» valgono i primi tre. */
export const WAIVABLE = ['festivo', 'superfestivo', 'night', 'earpieces'];
const SURCHARGES = ['festivo', 'superfestivo', 'night'];
export const MAX_EXTRAS = 4;

const arr = (v) => [].concat(v ?? []).map(String);
const hoursNum = (v) => Number.parseFloat(String(v ?? '').trim().replace(',', '.'));

/** Il numero del preventivo (PV-XXXXXX) e il codice di un programma: vedi quoteNo.js. */
export { quoteNo, programNo } from './quoteNo.js';

/** Nelle note «{data}» diventa la data «Valido fino al»; senza data le righe che la usano si tolgono. */
export function resolveNotes(text, validUntil) {
  if (!text.includes('{data}')) return text;
  if (!validUntil) return text.split('\n').filter((l) => !l.includes('{data}')).join('\n').trim();
  return text.replaceAll('{data}', fmtDate(validUntil, 'it', 'date'));
}

/** Il modulo → dati puliti; le righe senza data né servizio né prezzo sono vuote e si ignorano. */
export function parseQuoteForm(body = {}, { nowMs = Date.now() } = {}) {
  const col = (k) => arr(body[k]);
  const [dates, starts, services, hours, descs, prices, tlangs] = ['r_date', 'r_start', 'r_service', 'r_hours', 'r_desc', 'r_price', 'r_tlang'].map(col);
  const n = Math.min(MAX_ROWS, Math.max(dates.length, services.length, descs.length));
  const rows = [];
  for (let i = 0; i < n; i++) {
    const row = { date: (dates[i] ?? '').trim(), start: (starts[i] ?? '').trim(), service: services[i] ?? 'guide', hours: (hours[i] ?? '').trim(), tlang: LANGS.includes(tlangs[i]) ? tlangs[i] : '', desc: cleanText(descs[i], 300), price: (prices[i] ?? '').trim() };
    const waive = arr(body[`w_${i}`]).filter((k) => WAIVABLE.includes(k));
    rows.push({ ...row, waive, empty: !row.date && !row.desc && !row.price && !row.hours });
  }
  const xd = col('x_desc');
  const xp = col('x_price');
  const extras = Array.from({ length: Math.min(MAX_EXTRAS, Math.max(xd.length, xp.length)) }, (_, i) => ({ desc: cleanText(xd[i], 200), price: (xp[i] ?? '').trim() })).filter((x) => x.desc || x.price);
  const pax = Number.parseInt(body.pax, 10);
  const rawNotes = String(body.notes ?? '').replace(/\r\n/g, '\n').trim().slice(0, 1500);
  return {
    agency: body.agency ? Number(body.agency) : null,
    name: cleanText(body.name, 160),
    contact: cleanText(body.contact, 120),
    lang: normLang(body.lang),
    pax: Number.isInteger(pax) && pax >= 1 && pax <= 500 ? pax : 0,
    validUntil: isDate(body.validUntil) ? body.validUntil : '',
    clientRef: cleanText(body.clientRef, 120),
    waiveAll: body.waiveAll === '1' || body.waiveAll === 'on',
    notifyAgency: body.notifyAgency === '1',
    sendMail: body.sendMail === '1',
    publish: body.publish === '1' || body.publish === 'on',
    block: body.block === '1' || body.block === 'on',
    blockSeries: /^[0-9a-f]{12}$/.test(String(body.blockSeries ?? '')) ? String(body.blockSeries) : '',
    notesRaw: rawNotes,
    notes: resolveNotes(rawNotes, isDate(body.validUntil) ? body.validUntil : ''),
    rows: rows.filter((r) => !r.empty),
    extras,
    today: nowRome(nowMs).date,
  };
}

const hoursLabel = (t, lang, h) => t('time.hours', { n: String(h).replace('.', lang === 'it' || lang === 'es' ? ',' : '.') });

/**
 * I prezzi di ogni riga dal listino agenzie (con le condizioni del partner, se ne hai scelto uno) o il prezzo concordato scritto a mano.
 * @returns {{ rows: object[], extras: object[], totalCents: number, errors: string[] }}
 */
export function computeQuote(app, data, account = null) {
  const t = makeT(data.lang);
  const terms = account ? partnerTerms(account) : 0;
  const errors = [];
  const rows = data.rows.map((r, i) => {
    const no = i + 1;
    const out = { ...r, no, lines: [], totalCents: 0, ok: false };
    if (!isDate(r.date)) { errors.push(`Riga ${no}: scrivi la data.`); return out; }
    if (!SERVICES.includes(r.service)) { errors.push(`Riga ${no}: scegli il servizio.`); return out; }
    const h = hoursNum(r.hours);
    if (!(h >= 0.5 && h <= MAX_HOURS && Math.round(h / HOUR_STEP) * HOUR_STEP === h)) { errors.push(`Riga ${no}: scrivi le ore (fino a ${MAX_HOURS}, a passi di mezz’ora).`); return out; }
    if (r.start && !isTime(r.start)) { errors.push(`Riga ${no}: l’orario non è valido (per esempio 09:30).`); return out; }
    out.hoursNum = h;
    out.tlang = r.tlang || data.lang; // la lingua in cui si svolge il servizio (di partenza quella del PDF)
    const override = r.price === '' ? null : parseEuros(r.price);
    if (r.price !== '' && override == null) { errors.push(`Riga ${no}: il prezzo concordato non è un importo.`); return out; }
    const q = app.rates.quote({ service: r.service, channel: 'b2b', hours: h, date: r.date, time: r.start || null, pax: data.pax || 1, discountPercent: terms });
    if (override != null) {
      out.lines = [{ key: 'agreed', label: t('gq.agreed'), cents: override }];
      out.totalCents = override;
      out.listCents = q.ok ? q.totalCents : null; // il prezzo di listino, per confronto (non va nel PDF)
    } else if (!q.ok) {
      errors.push(`Riga ${no}: ${q.reason === 'hours' ? 'queste ore non sono previste per il servizio' : 'tariffa non disponibile'}.`);
      return out;
    } else {
      out.lines = q.lines.map((l) => ({
        key: l.key,
        cents: l.cents,
        waivable: WAIVABLE.includes(l.key),
        waived: WAIVABLE.includes(l.key) && (r.waive?.includes(l.key) || (data.waiveAll && SURCHARGES.includes(l.key))),
        label: { base: t('hourly.line.base', { hours: hoursLabel(t, data.lang, l.hours) }), festivo: t('hourly.line.festivo', { pct: l.pct }), superfestivo: t('hourly.line.superfestivo', { pct: l.pct }), night: t('hourly.line.night', { pct: l.pct, min: l.minutes }), earpieces: t('hourly.line.earpieces', { n: l.pax, price: formatMoney(l.unitCents, data.lang) }) }[l.key] ?? l.key,
      }));
      out.totalCents = out.lines.reduce((sum, l) => sum + (l.waived ? 0 : l.cents), 0);
      out.listCents = q.totalCents;
    }
    out.ok = true;
    return out;
  });
  const extras = data.extras.map((x, i) => {
    const cents = parseEuros(x.price);
    if (!x.desc || cents == null) { errors.push(`Voce libera ${i + 1}: servono la descrizione e l’importo.`); return { ...x, cents: 0, ok: false }; }
    return { ...x, cents, ok: true };
  });
  const totalCents = rows.reduce((s, r) => s + (r.ok ? r.totalCents : 0), 0) + extras.reduce((s, x) => s + (x.ok ? x.cents : 0), 0);
  if (!rows.length) errors.push('Aggiungi almeno un servizio.');
  return { rows, extras, totalCents, errors };
}

/**
 * Le ore del preventivo da togliere dalle disponibilità: una per servizio, dall'orario di inizio per la durata dei servizio
 * (al massimo fino a mezzanotte); senza orario di inizio si blocca tutto il giorno (00:00–23:59, come «tutto il giorno» in agenda).
 */
export function quoteBlocks(data, computed) {
  return computed.rows.filter((r) => r.ok).map((r) => {
    const timed = isTime(r.start);
    const end = timed ? Math.min(toMin(r.start) + Math.round(r.hoursNum * 60), 23 * 60 + 59) : 23 * 60 + 59;
    return {
      date: r.date,
      start: timed ? r.start : '00:00',
      end: fromMin(end),
      allDay: !timed,
      title: `Preventivo${data.name ? ` · ${data.name}` : ''}`,
      details: [SERVICE_IT[r.service], `${String(r.hoursNum).replace('.', ',')} h`, r.desc].filter(Boolean).join(' · '),
    };
  });
}
const SERVICE_IT = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };

/** Il PDF del preventivo: per ogni servizio il dettaglio dei costi, poi il totale, le note e la validità. */
export async function renderGuideQuotePdf(app, data, computed) {
  const lang = normLang(data.lang);
  const t = makeT(lang);
  const { cfg } = app;
  const doc = createDoc(app, { title: `${t('quote.title')} · ${data.name || cfg.site.name}`, subject: t('quote.heading'), lang, label: t('quote.title') });
  // intestazione con la stessa aria del tariffario: occhiello, titolo e referente ben staccati
  doc.y += 6;
  doc.font('R').fontSize(9).fillColor(C.bronze).text(fold(String(data.name ? t('gq.for', { name: data.name }) : t('quote.title')).toUpperCase()), PAGE.m, doc.y, { width: CW, characterSpacing: 1.6 });
  doc.y += 10;
  if (data.clientRef) {
    // il riferimento pratica è il titolo; «Servizi a Venezia» sta sotto, in oro e più piccolo
    doc.font('B').fontSize(26).fillColor(C.ink).text(fold(data.clientRef), PAGE.m, doc.y, { width: CW, lineGap: 2 });
    doc.y += 8;
    doc.font('B').fontSize(14).fillColor(C.bronze).text(fold(t('quote.heading')), PAGE.m, doc.y, { width: CW });
  } else {
    doc.font('B').fontSize(26).fillColor(C.ink).text(fold(t('quote.heading')), PAGE.m, doc.y, { width: CW, lineGap: 2 });
  }
  if (data.contact) {
    doc.y += 8;
    doc.font('L').fontSize(12.5).fillColor(C.muted).text(fold(data.contact), PAGE.m, doc.y, { width: CW });
  }
  doc.y += 14;

  const meta = [[t('gq.issued'), fmtDate(data.today, lang, 'long')]];
  if (quoteNo(data.blockSeries)) meta.unshift([t('gq.number'), quoteNo(data.blockSeries)]);
  if (data.pax) meta.push([t('s.guests'), String(data.pax)]);
  if (data.validUntil) meta.push([t('quote.valid'), fmtDate(data.validUntil, lang, 'long')]);
  keyValueRows(doc, meta, { labelW: 130, pad: 7 });
  doc.moveDown(1.8);

  const col = { day: PAGE.m, what: PAGE.m + 112, price: PAGE.m + CW - 78 };
  const whatW = col.price - col.what - 12;
  const head = () => {
    doc.font('B').fontSize(7.5).fillColor(C.muted);
    doc.text(fold(t('pdf.colDay').toUpperCase()), col.day, doc.y, { characterSpacing: 0.9, lineBreak: false });
    doc.text(fold(t('gq.colService').toUpperCase()), col.what, doc.y, { characterSpacing: 0.9, lineBreak: false });
    doc.text(fold(t('pdf.colPrice').toUpperCase()), col.price, doc.y, { width: 78, align: 'right', characterSpacing: 0.9, lineBreak: false });
    const y = doc.y + 13;
    doc.moveTo(PAGE.m, y).lineTo(PAGE.m + CW, y).lineWidth(0.8).strokeColor(C.bronze).stroke();
    doc.y = y + 8;
  };
  head();
  const money = (c) => formatMoney(c, lang);
  for (const r of computed.rows.filter((x) => x.ok)) {
    const name = `${t(`hourly.s.${r.service}`)} · ${hoursLabel(t, lang, r.hoursNum)} · ${LANG_META[r.tlang || lang].name}`;
    doc.font('B').fontSize(11);
    const hName = doc.heightOfString(fold(name), { width: whatW });
    doc.font('R').fontSize(9.5);
    const desc = r.desc ? fold(r.desc) : '';
    const hDesc = desc ? doc.heightOfString(desc, { width: whatW }) + 2 : 0;
    let hLines = 0;
    for (const l of r.lines) hLines += doc.heightOfString(fold(l.label), { width: whatW - 4 }) + 3;
    const h = hName + hDesc + (r.lines.length > 1 || r.lines[0]?.key === 'agreed' ? hLines + 2 : 0);
    if (doc.y + h + 16 > PAGE.h - doc.page.margins.bottom) {
      doc.addPage();
      head();
    }
    const y = doc.y;
    doc.font('B').fontSize(10.5).fillColor(C.ink).text(fold(fmtDate(r.date, lang, 'weekday')), col.day, y, { width: 106 });
    if (r.start) doc.font('R').fontSize(9.5).fillColor(C.muted).text(r.start, col.day, y + 14, { width: 106, lineBreak: false });
    doc.font('B').fontSize(11).fillColor(C.ink).text(fold(name), col.what, y, { width: whatW });
    doc.font('B').fontSize(11).fillColor(C.ink).text(money(r.totalCents), col.price, y, { width: 78, align: 'right', lineBreak: false });
    let yy = y + hName;
    if (desc) {
      doc.font('R').fontSize(9.5).fillColor(C.text).text(desc, col.what, yy + 1, { width: whatW });
      yy += hDesc;
    }
    if (r.lines.length > 1) {
      yy += 2;
      for (const l of r.lines) {
        doc.font('R').fontSize(9).fillColor(C.muted).text(fold(l.label), col.what + 4, yy, { width: whatW - 4 });
        doc.font('R').fontSize(9).fillColor(C.muted).text(l.waived ? fold(t('gq.waived')) : money(l.cents), col.price, yy, { width: 78, align: 'right', lineBreak: false });
        yy += doc.font('R').fontSize(9).heightOfString(fold(l.label), { width: whatW - 4 }) + 3;
      }
    }
    const end = Math.max(yy, y + 30) + 6;
    doc.moveTo(PAGE.m, end).lineTo(PAGE.m + CW, end).lineWidth(0.5).strokeColor(C.line).stroke();
    doc.x = PAGE.m;
    doc.y = end + 8;
  }
  for (const x of computed.extras.filter((e) => e.ok)) {
    ensure(doc, 34);
    const y = doc.y;
    doc.font('B').fontSize(10.5).fillColor(C.ink).text(fold(t('gq.extra')), col.day, y, { width: 106 });
    doc.font('R').fontSize(10).fillColor(C.text).text(fold(x.desc), col.what, y, { width: whatW });
    doc.font('B').fontSize(11).fillColor(C.ink).text(money(x.cents), col.price, y, { width: 78, align: 'right', lineBreak: false });
    const end = Math.max(doc.y, y + 22) + 6;
    doc.moveTo(PAGE.m, end).lineTo(PAGE.m + CW, end).lineWidth(0.5).strokeColor(C.line).stroke();
    doc.x = PAGE.m;
    doc.y = end + 8;
  }

  // totale
  ensure(doc, 70);
  doc.moveDown(0.2);
  const top = doc.y;
  doc.roundedRect(PAGE.m, top, CW, 40, 8).fillAndStroke(C.soft, C.line);
  doc.font('B').fontSize(9).fillColor(C.bronze).text(fold(t('quote.total').toUpperCase()), PAGE.m + 16, top + 15, { characterSpacing: 1.2, lineBreak: false });
  doc.font('B').fontSize(18).fillColor(C.ink).text(money(computed.totalCents), PAGE.m, top + 10, { width: CW - 16, align: 'right', lineBreak: false });
  doc.x = PAGE.m;
  doc.y = top + 40 + 28;

  const inv = cfg.invoice;
  const notes = [data.notes, inv.vatBp === 0 ? t('ratesheet.noVat') : t('hourly.note.vatExc'), ...(inv.contributionPercent > 0 ? [t('hourly.note.rivalsa', { pct: inv.contributionPercent })] : [])].filter(Boolean);
  ensure(doc, 20 + notes.length * 18);
  doc.font('B').fontSize(8).fillColor(C.bronze).text(fold(t('gq.notes').toUpperCase()), PAGE.m, doc.y, { width: CW, characterSpacing: 1.1 });
  doc.moveDown(1);
  for (const n of notes) {
    doc.font('R').fontSize(10).fillColor(C.text).text(fold(n), PAGE.m, doc.y, { width: CW, lineGap: 2 });
    doc.moveDown(0.9);
  }
  doc.moveDown(1);
  doc.font('R').fontSize(9).fillColor(C.muted).text(fold(t('quote.operator', { name: cfg.site.name })), PAGE.m, doc.y, { width: CW });
  return finishDoc(doc, app, lang);
}

/** La data di validità di partenza: due settimane da oggi. */
export const defaultValidUntil = (today) => addDays(today, 14);
