// L'agenzia ha accettato il preventivo della guida (online dalla sua area, al telefono, per email…): ogni servizio diventa una prenotazione dell'agenzia,
// confermata, con il prezzo del preventivo e le condizioni di annullo di sempre (come «Registra una prenotazione di un'agenzia»).
// Più servizi = un pacchetto (un solo codice PT-…); un servizio solo = una prenotazione. Il preventivo ricorda a quale codice ha portato.
import { BookingError, createBooking } from './bookings.js';
import { quoteNo } from './quoteNo.js';
import { cleanText, formatMoney, newRef, newToken } from './util.js';
import { isTime } from './time.js';
import { LANG_META } from './langs.js';
import { readParty } from './party.js';
import { tx } from './db.js';
import { dayConflicts, getProgram, programDays, proposalExpired, setProgramStatus } from './programs.js';
import { notifyGuideProgram, notifyGuideQuoteAccepted, sendBookingConfirmed, sendPackageConfirmed } from './emails.js';

const SERVICE_IT = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };
const marker = (series, i) => `[Preventivo ${quoteNo(series) || series} · servizio ${i + 1}]`;
const groupMarker = (series) => `[Preventivo ${quoteNo(series) || series}]`;

/** Cosa serve per trasformare il preventivo in prenotazioni: per ogni servizio il tour a ore da usare. @returns {{ errors: string[], plan: object[], rows: object[], extras: object[] }} */
export function planQuote(app, { account, data, computed }) {
  const { content } = app;
  const errors = [];
  if (!account) return { errors: ['Per segnarlo come accettato scegli l’azienda cliente tra i partner registrati: le prenotazioni finiscono nella sua area.'], plan: [], rows: [], extras: [] };
  const rows = computed.rows.filter((r) => r.ok);
  const extras = computed.extras.filter((x) => x.ok);
  const plan = rows.map((r, i) => {
    const tour = content.tours.find((t) => t.active && t.audience === 'b2b' && t.pricing === 'hourly' && t.service === r.service);
    if (!isTime(r.start)) errors.push(`Riga ${r.no}: scrivi l’orario di inizio (serve alla prenotazione).`);
    if (!tour) errors.push(`Riga ${r.no}: non c’è un servizio a ore attivo per le agenzie per «${SERVICE_IT[r.service]}» (creane uno in Sito › Tour).`);
    const party = tour ? readParty({ pax: String(data.pax || 1) }, { max: tour.maxParticipants }) : null;
    if (tour?.languages?.length && !tour.languages.includes(r.tlang || data.lang)) errors.push(`Riga ${r.no}: il servizio non è offerto in ${LANG_META[r.tlang || data.lang]?.name} (lingue previste: ${tour.languages.map((l) => LANG_META[l]?.name ?? l).join(', ')}).`);
    if (tour && !party) errors.push(`Riga ${r.no}: ${data.pax} persone non vanno bene per questo servizio.`);
    return { r, i, tour, party };
  });
  if (!rows.length) errors.push('Aggiungi almeno un servizio.');
  return { errors, plan, rows, extras };
}

/**
 * @returns {{ ok: boolean, created: object[], already: number, errors: string[], group?: object|null, ref?: string|null }}
 * Controlla tutto prima di scrivere; ogni servizio ha il suo marcatore nelle note, così rifare il segno non crea doppioni.
 * `dryRun` si ferma ai controlli (serve a dire alla guida, già quando crea il preventivo, se l'agenzia potrà accettarlo online).
 */
export function acceptQuoteAsBookings(app, { series, account, data, computed }, { dryRun = false } = {}) {
  const { db } = app;
  const { errors, plan, extras } = planQuote(app, { account, data, computed });
  if (errors.length) return { ok: false, created: [], already: 0, errors };
  if (dryRun) return { ok: true, created: [], already: 0, errors: [], dry: true };
  const extrasCents = extras.reduce((s, x) => s + x.cents, 0);

  const created = [];
  const errs = [];
  let already = 0;
  // più servizi = un pacchetto dell'agenzia (un solo codice PT-…, fatturato tutto insieme); un servizio solo = una prenotazione
  let groupId = null;
  if (plan.length > 1) {
    const gmark = groupMarker(series);
    const old = db.prepare('SELECT id FROM booking_groups WHERE account_id = ? AND notes LIKE ?').get(account.id, `%${gmark}%`);
    groupId = old ? old.id : Number(db.prepare('INSERT INTO booking_groups(ref, token, account_id, client_ref, name, email, phone, notes, lang, currency, created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(
      newRef('PT'), newToken(), account.id, cleanText(data.clientRef, 120) || null, account.contact_name, account.email, account.phone ?? null, gmark, account.lang ?? 'it', app.cfg.policy.currency, new Date().toISOString()).lastInsertRowid);
  }
  for (const { r, i, tour, party } of plan) {
    const mark = marker(series, i);
    if (db.prepare('SELECT 1 FROM bookings WHERE account_id = ? AND notes LIKE ?').get(account.id, `%${mark}%`)) { already++; continue; }
    const price = r.totalCents + (i === 0 ? extrasCents : 0);
    const notes = [mark, r.desc, i === 0 && extras.length ? `Altre voci: ${extras.map((x) => `${x.desc} ${formatMoney(x.cents, 'it')}`).join(' · ')}` : ''].filter(Boolean).join(' ');
    try {
      created.push(createBooking(app, {
        tourSlug: tour.slug, tourLang: r.tlang || data.lang, date: r.date, time: r.start, party, hours: r.hoursNum, channel: 'b2b', account,
        name: account.contact_name, email: account.email, phone: account.phone, lang: account.lang, clientRef: data.clientRef, notes,
        groupId, manual: { totalCents: price, paid: false },
      }));
    } catch (e) {
      if (!(e instanceof BookingError)) throw e;
      errs.push(`Riga ${r.no}: prenotazione non registrata (${e.message}).`);
    }
  }
  const group = groupId ? db.prepare('SELECT * FROM booking_groups WHERE id = ?').get(groupId) : null;
  const first = group ? null : created[0] ?? db.prepare('SELECT ref FROM bookings WHERE account_id = ? AND notes LIKE ?').get(account.id, `%${marker(series, 0)}%`);
  const ref = group?.ref ?? first?.ref ?? null;
  if (!errs.length) {
    // le ore ora sono prenotate: niente più blocco del preventivo né proposta da accettare
    db.prepare("DELETE FROM blocks WHERE series = ? AND kind = 'private' AND note LIKE 'Preventivo%'").run(series);
    db.prepare('UPDATE guide_quotes SET show_in_agenda = 0, accepted_ref = ?, accepted_at = ? WHERE series = ?').run(ref, new Date().toISOString(), series);
    db.prepare('UPDATE programs SET quote_result_ref = ? WHERE quote_series = ?').run(ref, series);
    const p = db.prepare("SELECT * FROM programs WHERE quote_series = ? AND status IN ('new','quoted')").get(series);
    if (p) {
      setProgramStatus(db, p.id, 'closed');
      db.prepare("UPDATE programs SET admin_notes = COALESCE(admin_notes || char(10), '') || ? WHERE id = ?").run('Preventivo accettato: i servizi sono diventati prenotazioni dell’agenzia.', p.id);
    }
  }
  return { ok: !errs.length, created, already, errors: errs, group, ref };
}

/** Le email all'agenzia per le prenotazioni appena create: un pacchetto = una sola email con tutti i servizi, altrimenti una per prenotazione. */
export async function sendQuoteAcceptedMails(app, out) {
  if (!out.created.length) return;
  if (out.group) {
    const bookings = app.db.prepare('SELECT * FROM bookings WHERE group_id = ? ORDER BY date, start_time').all(out.group.id);
    await sendPackageConfirmed(app, out.group, bookings);
  } else for (const b of out.created) await sendBookingConfirmed(app, b);
}

class Undo extends Error {
  constructor(out) { super('preventivo non accettabile'); this.out = out; }
}

/**
 * L'agenzia accetta online la proposta nata da un preventivo: stesse regole di un programma (valida, ore ancora libere), ma il risultato sono le
 * prenotazioni (annullo di sempre), non un programma confermato. Tutto o niente.
 * @returns {{ outcome: 'booked'|'expired'|'conflict'|'state'|'error', program: object, conflicts?: string[], errors?: string[], created?: object[], group?: object|null, ref?: string|null }}
 */
export function acceptQuoteProgram(app, id, { override = false } = {}, nowMs = Date.now()) {
  const { db } = app;
  const p = getProgram(db, id);
  if (!p || p.status !== 'quoted' || !p.quote_json) return { outcome: 'state', program: p };
  if (!override && proposalExpired(p, nowMs)) return { outcome: 'expired', program: p };
  if (!override) {
    const conflicts = programDays(db, id).flatMap((d) => dayConflicts(app, d, { ignoreProgramId: id, ignoreBlockSeries: p.quote_series ?? null, nowMs }).map((c) => `${d.date}: ${c}`));
    if (conflicts.length) return { outcome: 'conflict', conflicts, program: p };
  }
  const account = p.account_id ? db.prepare("SELECT * FROM accounts WHERE id = ? AND status = 'approved'").get(p.account_id) : null;
  if (!account) return { outcome: 'state', program: p };
  const { data, computed } = JSON.parse(p.quote_json);
  try {
    const out = tx(db, () => {
      const o = acceptQuoteAsBookings(app, { series: p.quote_series, account, data, computed });
      if (!o.ok) throw new Undo(o);
      return o;
    });
    return { outcome: 'booked', program: getProgram(db, id), created: out.created, group: out.group, ref: out.ref };
  } catch (e) {
    if (e instanceof Undo) return { outcome: 'error', errors: e.out.errors, program: p };
    throw e;
  }
}

/** Come sopra, con le email: all'agenzia la conferma delle prenotazioni, alla guida l'avviso (o, se non si è potuto, che l'agenzia ci ha provato). */
export async function acceptQuoteOnline(app, id, opts = {}, nowMs = Date.now()) {
  const res = acceptQuoteProgram(app, id, opts, nowMs);
  if (res.outcome === 'booked') {
    try {
      await sendQuoteAcceptedMails(app, res);
    } catch (err) {
      console.error('[preventivo] email all’agenzia non inviata:', err.message);
    }
    await notifyGuideQuoteAccepted(app, res.program, res);
  } else if (res.outcome === 'error') {
    await notifyGuideProgram(app, res.program, 'message', `L’agenzia ha provato ad accettare il preventivo dalla sua area, ma non si sono potute creare le prenotazioni: ${res.errors.join(' ')}`);
  }
  return res;
}
