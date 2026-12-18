// Il preventivo della guida (Agenda › Programmi › Preventivo) mostrato all'agenzia come «proposta di programma»: quella che trova in «Da fare»
// nella sua area, con accetta / rifiuta. Se vuoi, le date restano trattenute finché la proposta è valida (poi si liberano da sole).
import { ProgramError, createProgramRequest, dayConflicts, getProgram, markQuoted, programDays, saveProposal, setProgramStatus } from './programs.js';
import { formatMoney } from './util.js';
import { LANG_META } from './langs.js';
import { quoteBlocks } from './guideQuote.js';
import { nowRome } from './time.js';

const SERVICE_IT = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };

/**
 * Crea (o aggiorna, dallo stesso gruppo del modulo) il programma-proposta per l'agenzia e lo rende visibile.
 * @returns {{ program: object, kept: boolean, conflicts: number }}  kept: l'agenzia ha già risposto, non si tocca
 */
export function publishQuoteAsProgram(app, { series, account, data, computed }, nowMs = Date.now()) {
  const { db } = app;
  const today = nowRome(nowMs).date;
  let p = db.prepare('SELECT * FROM programs WHERE quote_series = ? AND account_id = ?').get(series, account.id) ?? null;
  if (p && !['new', 'quoted'].includes(p.status)) return { program: p, kept: true, conflicts: 0 };
  const dates = computed.rows.filter((r) => r.ok).map((r) => r.date).sort();
  if (!p) {
    p = createProgramRequest(app, {
      name: data.contact || account.contact_name || account.company, email: account.email, phone: account.phone, company: account.company,
      participants: data.pax || 1, channel: 'b2b', account, lang: data.lang || account.lang, clientRef: data.clientRef,
      dateFrom: dates[0] >= today ? dates[0] : null, dateTo: dates.length > 1 && dates[0] >= today ? dates.at(-1) : null, message: 'Preventivo preparato dalla guida.',
    }, nowMs);
    db.prepare('UPDATE programs SET quote_series = ? WHERE id = ?').run(series, p.id);
  }
  const blocks = quoteBlocks(data, computed);
  const rows = computed.rows.filter((r) => r.ok);
  const days = rows.map((r, i) => ({
    date: r.date, start: blocks[i].start, end: blocks[i].end,
    title: `${SERVICE_IT[r.service]} · ${String(r.hoursNum).replace('.', ',')} h · ${LANG_META[r.tlang]?.name ?? ''}`,
    description: [r.desc, r.lines.length > 1 ? r.lines.map((l) => `${l.label}: ${l.waived ? 'abbuonato' : formatMoney(l.cents, 'it')}`).join(' · ') : ''].filter(Boolean).join('\n'),
    priceCents: r.totalCents,
  }));
  const extras = computed.extras.filter((x) => x.ok);
  const notes = [extras.length ? `Altre voci: ${extras.map((x) => `${x.desc} ${formatMoney(x.cents, 'it')}`).join(' · ')}` : '', data.notes].filter(Boolean).join('\n\n');
  saveProposal(app, p.id, {
    title: data.name ? `Preventivo · ${data.name}` : 'Preventivo', intro: '', notes, depositPercent: 0, validUntil: data.validUntil, holdDates: false, // le ore le blocca il preventivo (impegni visibili in agenda), non il programma
    totalCents: computed.totalCents, days,
  }, { strict: true, nowMs });
  db.prepare('UPDATE programs SET quote_json = ? WHERE id = ?').run(JSON.stringify({ data, computed }), p.id);
  markQuoted(app, p.id, nowMs);
  const fresh = getProgram(db, p.id);
  const conflicts = data.block ? programDays(db, p.id).reduce((n, d) => n + (dayConflicts(app, d, { ignoreProgramId: p.id, nowMs }).length ? 1 : 0), 0) : 0;
  return { program: fresh, kept: false, conflicts };
}

/**
 * Cosa occupa già le ore di un servizio del preventivo (prenotazioni, impegni, altri programmi), senza contare i blocchi e la proposta
 * dello stesso preventivo. Senza orario di inizio si guarda tutta la giornata. @returns {string[]} descrizioni (vuoto = libero)
 */
export function rowConflicts(app, row, series, nowMs = Date.now()) {
  const [b] = quoteBlocks({}, { rows: [{ ...row, ok: true }] });
  const own = series ? app.db.prepare('SELECT id FROM programs WHERE quote_series = ?').get(series) : null;
  const found = dayConflicts(app, { date: b.date, start_time: b.start, end_time: b.end }, { ignoreProgramId: own?.id ?? null, ignoreBlockSeries: series || null, nowMs });
  return found.map((c) => (b.allDay ? `${c} (senza orario: controllo tutto il giorno)` : c));
}

/** Tolta la spunta: la proposta non ancora risposta si chiude (l'agenzia non la vede più tra le cose da fare e le date si liberano). */
export function withdrawQuoteProgram(db, series) {
  const p = db.prepare("SELECT * FROM programs WHERE quote_series = ? AND status IN ('new','quoted')").get(series);
  if (p) setProgramStatus(db, p.id, 'closed');
  return !!p;
}
export { ProgramError };
