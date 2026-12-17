// Listino PDF per le agenzie: le tariffe partner standard della guida turistica (senza sconti dedicati), i supplementi, le condizioni di annullo e di pagamento.
// Una pagina, con lo stile del sito. Le cifre sono quelle in vigore (Sito › Tariffe a ore e Impostazioni), quindi il PDF si rifà ogni volta aggiornato.
import { parseDayList, rateRows } from './rates.js';
import { PAGE, CW, COLORS, createDoc, ensure, finishDoc, fold, sectionTitle } from './pdf.js';
import { makeT } from './i18n.js';
import { localeOf, normLang } from './langs.js';
import { accountTiers } from './policy.js';
import { isSimplePolicy, tierSentencesHours } from './policyText.js';
import { fmtDate, nowRome } from './time.js';
import { formatMoney } from './util.js';

const C = COLORS;

const fmtHours = (t, h) => (h >= 48 && h % 24 === 0 ? t('time.days', { n: h / 24 }) : t('time.hours', { n: h }));

/** «domeniche, 6 gen, 25 apr, Pasquetta»: i giorni di una lista, leggibili (come nelle pagine delle tariffe). */
const dayWords = (t, lang, text, sundays = false) =>
  [
    ...(sundays ? [t('hourly.sup.sundays')] : []),
    ...parseDayList(text).tokens.map((tok) =>
      tok === 'pasqua' ? t('hourly.day.pasqua') : tok === 'pasquetta' ? t('hourly.day.pasquetta') : new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, Number(tok.slice(0, 2)) - 1, Number(tok.slice(3))))),
    ),
  ].join(lang === 'ja' ? '、' : ', ');

/** Le frasi delle condizioni di annullo per le agenzie (il predefinito del sito, senza le condizioni dedicate a una singola agenzia). */
function cancellationText(app, t) {
  const { cfg } = app;
  const tiers = accountTiers(cfg, null);
  const simple = isSimplePolicy(tiers);
  const out = simple ? [t('policy.free', { when: fmtHours(t, tiers[0].hours) })] : tierSentencesHours(t, tiers, fmtHours);
  const o = cfg.options;
  // data lontana: la cancellazione gratuita dura poco, conviene opzionare (la regola è in optionPolicy.js › firmTiers)
  const free = tiers.filter((x) => x.refund === 100).reduce((m, x) => Math.max(m, x.hours), 0);
  if (o?.firmEnabled && Number(o.firmGraceHours) > 0 && free > 0) {
    const rest = tiers.filter((x) => x.refund < 100).sort((a, b) => b.hours - a.hours);
    const percent = Math.min(99, Math.max(Number(o.firmRefundPercent) || 0, rest[0]?.refund ?? 0));
    const key = !simple ? 'ratesheet.firmMore' : percent > 0 ? 'ratesheet.firm' : 'ratesheet.firm0';
    out.push(t(key, { days: o.firmFromDays, grace: fmtHours(t, o.firmGraceHours), percent, normal: fmtHours(t, free) }));
  }
  if ((o?.periods ?? []).some((p) => p.cancelB2b)) out.push(t('ratesheet.periods'));
  return out;
}

// Fino a dove si può scrivere sul foglio (il margine inferiore lascia posto al piè di pagina).
const LIMIT = PAGE.h - 66;
const BOTTOM_AIR = 16; // un po' di bianco fra l'ultimo riquadro e il piè di pagina
const MAX_PAD = 16; // quanto spazio in più, al massimo, fra un blocco e l'altro

/**
 * Compone la pagina. `pad` è lo spazio in più (in punti) fra i blocchi: si calcola in modo che il listino riempia il foglio (vedi renderRateSheetPdf);
 * `compact` riduce i riquadri delle tariffe (serve quando una lingua o molte condizioni non stanno in una pagina).
 * Restituisce il documento e il numero di «unità» di spazio usate, per distribuire quello che avanza.
 */
function compose(app, lang, { pad = 0, compact = false, tight = false } = {}) {
  const t = makeT(lang);
  const { cfg, rates: ratesStore } = app;
  const rates = ratesStore.get();
  const s = rates.surcharges;
  const doc = createDoc(app, { title: `${t('ratesheet.title')} · ${cfg.site.name}`, subject: t('ratesheet.title'), lang, label: t('ratesheet.label'), headerContact: [cfg.site.email, cfg.site.phone].filter(Boolean) });
  let units = 0;
  const k = tight ? 0.55 : 1; // «tight»: gli spazi fissi si riducono (lingue con testi lunghi)
  const gap = (n) => {
    units += n;
    doc.y += n * pad;
  };
  const section = (text) => {
    gap(1);
    sectionTitle(doc, text);
    doc.y += 4 * k;
  };

  // intestazione del foglio, con più aria di quella degli altri PDF: occhiello, titolo e sottotitolo ben staccati
  doc.y += 6 * k;
  doc.font('R').fontSize(9).fillColor(C.bronze).text(fold(t('ratesheet.eyebrow').toUpperCase()), PAGE.m, doc.y, { width: CW, characterSpacing: 1.6 });
  doc.y += 10 * k;
  doc.font('B').fontSize(26).fillColor(C.ink).text(fold(t('ratesheet.title')), PAGE.m, doc.y, { width: CW, lineGap: 2 });
  doc.y += 8 * k;
  doc.font('L').fontSize(12.5).fillColor(C.muted).text(fold(t('ratesheet.subtitle', { date: fmtDate(nowRome().date, lang, 'short') })), PAGE.m, doc.y, { width: CW });
  doc.y += 12 * k;

  // ───── tariffe (solo la guida turistica) ─────
  const guide = rateRows(rates, 'guide', 'b2b', 0);
  section(t('ratesheet.rates'));
  if (guide) {
    const desc = fold(`${t('hourly.s.guide')}: ${t('hourly.d.guide')}`);
    doc.font('R').fontSize(10).fillColor(C.text).text(desc, PAGE.m, doc.y, { width: CW, lineGap: 2 });
    doc.y += 10 * k;
    gap(0.6);
    // quattro riquadri: 2 ore, mezza giornata, giornata intera, ora in più
    const cells = [...guide.rows.map((r) => [t(`hourly.b.${r.hours}`), r.cents]), [t('hourly.b.extra'), guide.extraCents]];
    const gutter = 10;
    const w = (CW - gutter * (cells.length - 1)) / cells.length;
    const size = compact ? 17 : 22;
    // l'etichetta può andare a capo (e in giapponese le righe sono più alte): il riquadro è alto abbastanza da tenere il prezzo sotto di lei
    const labels = cells.map(([label]) => fold(label.replace(' · ', '\n').toUpperCase()));
    const labelOpts = { width: w - 24, characterSpacing: 0.7, lineGap: 1.5 };
    doc.font('B').fontSize(7.5);
    const labelH = Math.max(...labels.map((x) => doc.heightOfString(x, labelOpts)));
    const h = Math.max(compact ? 62 : 74, 12 + labelH + 8 + size + 12);
    ensure(doc, h + 10);
    const top = doc.y;
    cells.forEach(([, cents], i) => {
      const x = PAGE.m + i * (w + gutter);
      doc.roundedRect(x, top, w, h, 8).fillAndStroke(i === cells.length - 1 ? '#ffffff' : C.soft, C.line);
      doc.font('B').fontSize(7.5).fillColor(C.bronze).text(labels[i], x + 12, top + 12, labelOpts); // «Mezza giornata · 4 ore» va a capo sul punto
      doc.font('B').fontSize(size).fillColor(C.ink).text(formatMoney(cents, lang), x + 12, top + h - 12 - size, { width: w - 24, lineBreak: false });
    });
    doc.x = PAGE.m;
    doc.y = top + h + 12 * k;
  }
  // note sotto le tariffe: gruppo, IVA, rivalsa
  const inv = cfg.invoice;
  const notes = [t('ratesheet.noteGroup', { max: 25 }), inv.vatBp === 0 ? t('ratesheet.noVat') : t('hourly.note.vatExc'), ...(inv.contributionPercent > 0 ? [t('hourly.note.rivalsa', { pct: inv.contributionPercent })] : [])];
  doc.font('R').fontSize(9).fillColor(C.muted).text(fold(notes.join('  ')), PAGE.m, doc.y, { width: CW, lineGap: 2 });
  doc.y += 6 * k;

  // ───── supplementi ─────
  section(t('hourly.sup.title'));
  const sup = [];
  if (s.festivoPct > 0) sup.push([t('hourly.sup.festivo', { days: dayWords(t, lang, rates.days.holidays, rates.days.sundays) }), `+${s.festivoPct}%`]);
  if (s.superFestivoPct > 0) sup.push([t('hourly.sup.superfestivo', { days: dayWords(t, lang, rates.days.superHolidays) }), `+${s.superFestivoPct}%`]);
  if (s.nightPct > 0 && s.nightFrom !== s.nightTo) sup.push([t('hourly.sup.night', { from: s.nightFrom, to: s.nightTo }), `+${s.nightPct}%`]);
  if (s.earpiecesManaged ? s.earpieceCents > 0 : true) sup.push([s.earpiecesManaged ? t('hourly.sup.earpieces', { price: formatMoney(s.earpieceCents, lang), n: s.earpieceFromPax }) : t('ratesheet.earpiecesExt', { n: s.earpieceFromPax - 1 }), '']);
  for (const [label, value] of sup) {
    const text = fold(label);
    doc.font('R').fontSize(10);
    const h = Math.max(doc.heightOfString(text, { width: CW - 70, lineGap: 1.5 }), 13);
    ensure(doc, h + 10);
    const top = doc.y;
    doc.fillColor(C.text).text(text, PAGE.m, top, { width: CW - 70, lineGap: 1.5 });
    if (value) doc.font('B').fontSize(10.5).fillColor(C.ink).text(value, PAGE.m + CW - 60, top, { width: 60, align: 'right', lineBreak: false });
    doc.x = PAGE.m;
    doc.y = top + h + 7 * k;
    gap(0.4);
  }

  // ───── condizioni ─────
  section(t('ratesheet.terms'));
  const pay = [];
  if (cfg.invoice?.b2bDueDays != null) pay.push(t('ratesheet.payInvoice', { days: cfg.invoice.b2bDueDays }));
  const transferDays = Number(cfg.invoice?.transferDays);
  if (transferDays >= 1) pay.push(t('ratesheet.payTransfer', { days: transferDays }));
  pay.push(t('ratesheet.payCard')); // ultima frase, sempre
  const terms = [
    ...(cfg.options?.enabled ? [[t('ratesheet.option'), t('ratesheet.optionText')]] : []),
    [t('ratesheet.cancel'), cancellationText(app, t).join(' ')],
    [t('ratesheet.notice'), t('ratesheet.noticeText', { when: fmtHours(t, cfg.policy.b2bMinNoticeHours) })],
    [t('ratesheet.payment'), pay.join(' ')],
  ].filter(([, v]) => v);
  const labelW = 90;
  for (const [label, value] of terms) {
    const text = fold(value);
    doc.font('R').fontSize(10);
    const h = Math.max(doc.heightOfString(text, { width: CW - labelW, lineGap: 2 }), 13);
    ensure(doc, h + 14);
    const top = doc.y;
    doc.font('B').fontSize(7.5).fillColor(C.bronze).text(fold(label.toUpperCase()), PAGE.m, top + 2, { width: labelW - 10, characterSpacing: 0.9 });
    doc.font('R').fontSize(10).fillColor(C.text).text(text, PAGE.m + labelW, top, { width: CW - labelW, lineGap: 2 });
    doc.x = PAGE.m;
    doc.y = top + h + 11 * k;
    gap(0.6);
  }

  // ───── prenota in autonomia + contatti ─────
  const url = `${cfg.baseUrl}/${lang}/b2b/register`;
  const contact = [cfg.site.email, cfg.site.phone].filter(Boolean).join('  ·  ');
  const body = fold(t('ratesheet.cta'));
  const inset = tight ? 11 : 14;
  doc.font('R').fontSize(10);
  const hBody = doc.heightOfString(body, { width: CW - inset * 2, lineGap: 2 });
  const boxH = inset * 2 + 14 + hBody + 8 + 14 + (contact ? 18 : 0);
  gap(1);
  doc.y += 4;
  ensure(doc, boxH + 4);
  const top = doc.y;
  doc.roundedRect(PAGE.m, top, CW, boxH, 8).fillAndStroke(C.soft, C.line);
  doc.font('B').fontSize(7.5).fillColor(C.bronze).text(fold(t('ratesheet.ctaTitle').toUpperCase()), PAGE.m + inset, top + inset, { width: CW - inset * 2, characterSpacing: 1.1 });
  doc.font('R').fontSize(10).fillColor(C.text).text(body, PAGE.m + inset, top + inset + 14, { width: CW - inset * 2, lineGap: 2 });
  const yy = top + inset + 14 + hBody + 8;
  doc.font('B').fontSize(10).fillColor(C.bronze).text(url, PAGE.m + inset, yy, { width: CW - inset * 2, link: url, underline: true, lineBreak: false });
  if (contact) doc.font('R').fontSize(10).fillColor(C.ink).text(fold(contact), PAGE.m + inset, yy + 18, { width: CW - inset * 2, lineBreak: false });
  doc.x = PAGE.m;
  doc.y = top + boxH;

  return { doc, units, endY: doc.y };
}

/**
 * Il listino per le agenzie in PDF (una sola pagina), nella lingua indicata.
 * Prima si compone senza spazi extra per vedere quanto posto avanza; poi si ripete distribuendolo fra i blocchi, così la pagina è ariosa e non resta vuota in fondo.
 * Se una lingua o delle condizioni lunghe non entrano nemmeno così, si riducono i riquadri delle tariffe.
 */
export async function renderRateSheetPdf(app, wanted = 'it') {
  const lang = normLang(wanted);
  const fits = (r) => r.doc.bufferedPageRange().count === 1 && r.endY <= LIMIT;
  let level = { compact: false, tight: false };
  let base = compose(app, lang, level);
  for (const next of [{ compact: true, tight: false }, { compact: true, tight: true }]) {
    if (fits(base)) break;
    level = next;
    base = compose(app, lang, level);
  }
  let result = base;
  if (fits(base)) {
    const room = LIMIT - BOTTOM_AIR - base.endY;
    const pad = Math.min(MAX_PAD, Math.max(0, room / base.units));
    for (const f of [1, 0.85, 0.7, 0.5, 0.25]) {
      const tried = compose(app, lang, { ...level, pad: pad * f });
      if (fits(tried) && tried.endY <= LIMIT - BOTTOM_AIR / 2) {
        result = tried;
        break;
      }
    }
  }
  return finishDoc(result.doc, app, lang);
}
