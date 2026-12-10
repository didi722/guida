// Listino PDF per le agenzie: le tariffe partner standard della guida turistica (senza sconti dedicati), i supplementi, le condizioni di annullo e di pagamento.
// Una pagina, con lo stile del sito. Le cifre sono quelle in vigore (Sito › Tariffe a ore e Impostazioni), quindi il PDF si rifà ogni volta aggiornato.
import { parseDayList, rateRows } from './rates.js';
import { PAGE, CW, COLORS, createDoc, ensure, finishDoc, fold, sectionTitle, title } from './pdf.js';
import { makeT } from './i18n.js';
import { localeOf, normLang } from './langs.js';
import { onlinePaymentsOpen } from './opening.js';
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

/** Compone la pagina. `compact`: riquadri delle tariffe più bassi (serve quando una lingua o molte condizioni non stanno in una pagina). */
function compose(app, lang, compact) {
  const t = makeT(lang);
  const { cfg, rates: ratesStore } = app;
  const rates = ratesStore.get();
  const s = rates.surcharges;
  const doc = createDoc(app, { title: `${t('ratesheet.title')} · ${cfg.site.name}`, subject: t('ratesheet.title'), lang, label: t('ratesheet.label') });

  title(doc, t('ratesheet.eyebrow'), t('ratesheet.title'), t('ratesheet.subtitle', { date: fmtDate(nowRome().date, lang, 'short') }));

  // ───── tariffe (solo la guida turistica) ─────
  const guide = rateRows(rates, 'guide', 'b2b', 0);
  sectionTitle(doc, t('ratesheet.rates'));
  if (guide) {
    const desc = fold(`${t('hourly.s.guide')}: ${t('hourly.d.guide')}`);
    doc.font('R').fontSize(9.5).fillColor(C.text).text(desc, PAGE.m, doc.y, { width: CW, lineGap: 1 });
    doc.moveDown(0.6);
    // quattro riquadri: 2 ore, mezza giornata, giornata intera, ora in più
    const cells = [...guide.rows.map((r) => [t(`hourly.b.${r.hours}`), r.cents]), [t('hourly.b.extra'), guide.extraCents]];
    const gap = 8;
    const w = (CW - gap * (cells.length - 1)) / cells.length;
    const h = compact ? 50 : 62;
    ensure(doc, h + 10);
    const top = doc.y;
    cells.forEach(([label, cents], i) => {
      const x = PAGE.m + i * (w + gap);
      const last = i === cells.length - 1;
      doc.roundedRect(x, top, w, h, 8).fillAndStroke(last ? '#ffffff' : C.soft, C.line);
      doc.font('B').fontSize(7.5).fillColor(C.bronze).text(fold(label.replace(' · ', '\n').toUpperCase()), x + 10, top + 10, { width: w - 20, characterSpacing: 0.7, lineGap: 1, height: 22 }); // «Mezza giornata · 4 ore» va a capo sul punto
      doc.font('B').fontSize(compact ? 16 : 19).fillColor(C.ink).text(formatMoney(cents, lang), x + 10, top + h - (compact ? 25 : 29), { width: w - 20, lineBreak: false });
    });
    doc.x = PAGE.m;
    doc.y = top + h + 8;
  }
  // note sotto le tariffe: gruppo, IVA, rivalsa
  const inv = cfg.invoice;
  const notes = [t('hourly.note.group', { max: 25 }), inv.vatBp === 0 ? t('hourly.note.noVat') : t('hourly.note.vatExc'), ...(inv.contributionPercent > 0 ? [t('hourly.note.rivalsa', { pct: inv.contributionPercent })] : [])];
  doc.font('R').fontSize(8.5).fillColor(C.muted).text(fold(notes.join('  ·  ')), PAGE.m, doc.y, { width: CW, lineGap: 1.5 });
  doc.moveDown(0.5);

  // ───── supplementi ─────
  sectionTitle(doc, t('hourly.sup.title'));
  const sup = [];
  if (s.festivoPct > 0) sup.push([t('hourly.sup.festivo', { days: dayWords(t, lang, rates.days.holidays, rates.days.sundays) }), `+${s.festivoPct}%`]);
  if (s.superFestivoPct > 0) sup.push([t('hourly.sup.superfestivo', { days: dayWords(t, lang, rates.days.superHolidays) }), `+${s.superFestivoPct}%`]);
  if (s.nightPct > 0 && s.nightFrom !== s.nightTo) sup.push([t('hourly.sup.night', { from: s.nightFrom, to: s.nightTo }), `+${s.nightPct}%`]);
  if (s.earpiecesManaged ? s.earpieceCents > 0 : true) sup.push([s.earpiecesManaged ? t('hourly.sup.earpieces', { price: formatMoney(s.earpieceCents, lang), n: s.earpieceFromPax }) : t('ratesheet.earpiecesExt', { n: s.earpieceFromPax - 1 }), '']);
  for (const [label, value] of sup) {
    const text = fold(label);
    doc.font('R').fontSize(9.5);
    const h = Math.max(doc.heightOfString(text, { width: CW - 70 }), 12);
    ensure(doc, h + 8);
    const top = doc.y;
    doc.fillColor(C.text).text(text, PAGE.m, top, { width: CW - 70 });
    if (value) doc.font('B').fontSize(10).fillColor(C.ink).text(value, PAGE.m + CW - 60, top, { width: 60, align: 'right', lineBreak: false });
    doc.x = PAGE.m;
    doc.y = top + h + 4;
  }
  doc.moveDown(0.3);

  // ───── condizioni ─────
  sectionTitle(doc, t('ratesheet.terms'));
  const pay = [];
  if (cfg.invoice?.b2bDueDays != null) pay.push(t('ratesheet.payInvoice', { days: cfg.invoice.b2bDueDays }));
  if (onlinePaymentsOpen(app)) pay.push(t('ratesheet.payCard'));
  const transferDays = Number(cfg.invoice?.transferDays);
  if (transferDays >= 1) pay.push(t('ratesheet.payTransfer', { days: transferDays }));
  const terms = [
    [t('ratesheet.cancel'), cancellationText(app, t).join(' ')],
    [t('ratesheet.notice'), t('ratesheet.noticeText', { when: fmtHours(t, cfg.policy.b2bMinNoticeHours) })],
    ...(cfg.options?.enabled ? [[t('ratesheet.option'), t('ratesheet.optionText')]] : []),
    [t('ratesheet.payment'), pay.join(' ')],
  ].filter(([, v]) => v);
  const labelW = 82;
  for (const [label, value] of terms) {
    const text = fold(value);
    doc.font('R').fontSize(9.5);
    const h = Math.max(doc.heightOfString(text, { width: CW - labelW, lineGap: 1 }), 12);
    ensure(doc, h + 12);
    const top = doc.y;
    doc.font('B').fontSize(7.5).fillColor(C.bronze).text(fold(label.toUpperCase()), PAGE.m, top + 1.5, { width: labelW - 10, characterSpacing: 0.9 });
    doc.font('R').fontSize(9.5).fillColor(C.text).text(text, PAGE.m + labelW, top, { width: CW - labelW, lineGap: 1 });
    doc.x = PAGE.m;
    doc.y = top + h + 6;
  }

  // ───── prenota in autonomia + contatti ─────
  const url = `${cfg.baseUrl}/${lang}/b2b/register`;
  const contact = [cfg.site.email, cfg.site.phone].filter(Boolean).join('  ·  ');
  const body = fold(t('ratesheet.cta'));
  const pad = 11;
  doc.font('R').fontSize(9.5);
  const hBody = doc.heightOfString(body, { width: CW - pad * 2, lineGap: 1 });
  const boxH = pad * 2 + 13 + hBody + 15 + (contact ? 14 : 0);
  ensure(doc, boxH + 8);
  doc.moveDown(0.3);
  const top = doc.y;
  doc.roundedRect(PAGE.m, top, CW, boxH, 8).fillAndStroke(C.soft, C.line);
  doc.font('B').fontSize(7.5).fillColor(C.bronze).text(fold(t('ratesheet.ctaTitle').toUpperCase()), PAGE.m + pad, top + pad, { width: CW - pad * 2, characterSpacing: 1.1 });
  doc.font('R').fontSize(9.5).fillColor(C.text).text(body, PAGE.m + pad, top + pad + 13, { width: CW - pad * 2, lineGap: 1 });
  let yy = top + pad + 13 + hBody + 3;
  doc.font('B').fontSize(9.5).fillColor(C.bronze).text(url, PAGE.m + pad, yy, { width: CW - pad * 2, link: url, underline: true, lineBreak: false });
  if (contact) doc.font('R').fontSize(9.5).fillColor(C.ink).text(fold(contact), PAGE.m + pad, yy + 14, { width: CW - pad * 2, lineBreak: false });
  doc.x = PAGE.m;
  doc.y = top + boxH + 4;

  return doc;
}

/** Il listino per le agenzie in PDF (una sola pagina), nella lingua indicata. */
export async function renderRateSheetPdf(app, wanted = 'it') {
  const lang = normLang(wanted);
  let doc = compose(app, lang, false);
  if (doc.bufferedPageRange().count > 1) doc = compose(app, lang, true);
  return finishDoc(doc, app, lang);
}
