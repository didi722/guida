// L'agenzia ha accettato il preventivo della guida (al telefono, per email…): ogni servizio diventa una prenotazione dell'agenzia,
// confermata, con il prezzo del preventivo e le condizioni di annullo di sempre (come «Registra una prenotazione di un'agenzia»).
import { BookingError, createBooking } from './bookings.js';
import { isTime } from './time.js';
import { readParty } from './party.js';
import { formatMoney } from './util.js';
import { setProgramStatus } from './programs.js';

const SERVICE_IT = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };
const marker = (series, i) => `[Preventivo ${series} · servizio ${i + 1}]`;

/**
 * @returns {{ ok: boolean, created: object[], already: number, errors: string[] }}
 * Controlla tutto prima di scrivere; ogni servizio ha il suo marcatore nelle note, così rifare il segno non crea doppioni.
 */
export function acceptQuoteAsBookings(app, { series, account, data, computed }) {
  const { db, content } = app;
  const errors = [];
  if (!account) return { ok: false, created: [], already: 0, errors: ['Per segnarlo come accettato scegli l’azienda cliente tra i partner registrati: le prenotazioni finiscono nella sua area.'] };
  const rows = computed.rows.filter((r) => r.ok);
  const extras = computed.extras.filter((x) => x.ok);
  const extrasCents = extras.reduce((s, x) => s + x.cents, 0);
  const plan = rows.map((r, i) => {
    const tour = content.tours.find((t) => t.active && t.audience === 'b2b' && t.pricing === 'hourly' && t.service === r.service);
    if (!isTime(r.start)) errors.push(`Riga ${r.no}: scrivi l’orario di inizio (serve alla prenotazione).`);
    if (!tour) errors.push(`Riga ${r.no}: non c’è un servizio a ore attivo per le agenzie per «${SERVICE_IT[r.service]}» (creane uno in Sito › Tour).`);
    const party = tour ? readParty({ pax: String(data.pax || 1) }, { max: tour.maxParticipants }) : null;
    if (tour && !party) errors.push(`Riga ${r.no}: ${data.pax} persone non vanno bene per questo servizio.`);
    return { r, i, tour, party };
  });
  if (!rows.length) errors.push('Aggiungi almeno un servizio.');
  if (errors.length) return { ok: false, created: [], already: 0, errors };

  const created = [];
  let already = 0;
  for (const { r, i, tour, party } of plan) {
    const mark = marker(series, i);
    if (db.prepare('SELECT 1 FROM bookings WHERE account_id = ? AND notes LIKE ?').get(account.id, `%${mark}%`)) { already++; continue; }
    const price = r.totalCents + (i === 0 ? extrasCents : 0);
    const notes = [mark, r.desc, i === 0 && extras.length ? `Altre voci: ${extras.map((x) => `${x.desc} ${formatMoney(x.cents, 'it')}`).join(' · ')}` : ''].filter(Boolean).join(' ');
    try {
      created.push(createBooking(app, {
        tourSlug: tour.slug, date: r.date, time: r.start, party, hours: r.hoursNum, channel: 'b2b', account,
        name: account.contact_name, email: account.email, phone: account.phone, lang: account.lang, clientRef: data.clientRef, notes,
        manual: { totalCents: price, paid: false },
      }));
    } catch (e) {
      if (!(e instanceof BookingError)) throw e;
      errors.push(`Riga ${r.no}: prenotazione non registrata (${e.message}).`);
    }
  }
  if (!errors.length) {
    // le ore ora sono prenotate: niente più blocco del preventivo né proposta da accettare
    db.prepare("DELETE FROM blocks WHERE series = ? AND kind = 'private' AND note LIKE 'Preventivo%'").run(series);
    const p = db.prepare("SELECT * FROM programs WHERE quote_series = ? AND status IN ('new','quoted')").get(series);
    if (p) {
      setProgramStatus(db, p.id, 'closed');
      db.prepare("UPDATE programs SET admin_notes = COALESCE(admin_notes || char(10), '') || ? WHERE id = ?").run('Preventivo accettato: i servizi sono diventati prenotazioni dell’agenzia.', p.id);
    }
  }
  return { ok: !errors.length, created, already, errors };
}
