// I preventivi creati dalla guida: la fotografia si conserva per riaprirli, e «mostra in agenda» (le ore bloccate fino alla validità)
// si accende e si spegne a piacere, solo per la tua agenda: non ricrea il preventivo e non scrive all'agenzia.
import { nowRome } from './time.js';
import { quoteBlocks, quoteNo } from './guideQuote.js';

const iso = (ms) => new Date(ms).toISOString();

export const gqBySeries = (db, series) => db.prepare('SELECT * FROM guide_quotes WHERE series = ?').get(String(series)) ?? null;
export const gqList = (db) => db.prepare('SELECT q.*, a.company FROM guide_quotes q LEFT JOIN accounts a ON a.id = q.account_id ORDER BY q.id DESC LIMIT 200').all();
export const gqData = (q) => JSON.parse(q.data_json);
export const gqComputed = (q) => JSON.parse(q.computed_json);
export const gqNumber = (q) => quoteNo(q.series);
export const gqExpired = (q, today = nowRome().date) => !!q.valid_until && q.valid_until < today;

/** Conserva (o aggiorna) il preventivo creato. */
export function gqSave(db, { series, accountId, data, computed, showInAgenda }, nowMs = Date.now()) {
  const now = iso(nowMs);
  const old = gqBySeries(db, series);
  const dataJson = JSON.stringify(data);
  const computedJson = JSON.stringify(computed);
  if (old) {
    db.prepare('UPDATE guide_quotes SET account_id = ?, name = ?, client_ref = ?, data_json = ?, computed_json = ?, total_cents = ?, valid_until = ?, show_in_agenda = ?, updated_at = ? WHERE id = ?')
      .run(accountId, data.name || null, data.clientRef || null, dataJson, computedJson, computed.totalCents, data.validUntil || null, showInAgenda ? 1 : 0, now, old.id);
  } else {
    db.prepare('INSERT INTO guide_quotes(series, account_id, name, client_ref, data_json, computed_json, total_cents, valid_until, show_in_agenda, created_at, updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .run(series, accountId, data.name || null, data.clientRef || null, dataJson, computedJson, computed.totalCents, data.validUntil || null, showInAgenda ? 1 : 0, now, now);
  }
  return gqBySeries(db, series);
}

/** Toglie i blocchi del preventivo dall'agenda. */
export const gqClearBlocks = (db, series) => db.prepare("DELETE FROM blocks WHERE series = ? AND kind = 'private' AND note LIKE 'Preventivo%'").run(series).changes;

/**
 * Mette (o rifà) i blocchi del preventivo: un impegno privato per servizio, fino alla validità (poi le ore si liberano da sole).
 * @returns {{ days: number, over: number }} over = quanti servizi cadono su ore con già prenotazioni
 */
export function gqApplyBlocks(db, { series, data, computed }, { liveBookingSql }, nowMs = Date.now()) {
  gqClearBlocks(db, series);
  const now = iso(nowMs);
  let over = 0;
  const list = quoteBlocks(data, computed);
  for (const b of list) {
    db.prepare("INSERT INTO blocks(date, start_time, end_time, note, title, details, kind, series, until, created_at) VALUES(?,?,?,?,?,?,'private',?,?,?)").run(b.date, b.start, b.end, b.title, b.title, b.details || null, series, data.validUntil || null, now);
    over += db.prepare(`SELECT COUNT(*) n FROM bookings WHERE date = ? AND ${liveBookingSql} AND start_time < ? AND end_time > ?`).get(b.date, now, now, b.end, b.start).n;
  }
  return { days: list.length, over };
}

/** «Mostra in agenda» acceso/spento, senza toccare il preventivo né l'agenzia. */
export function gqSetAgenda(db, q, on, deps) {
  if (on) {
    const out = gqApplyBlocks(db, { series: q.series, data: gqData(q), computed: gqComputed(q) }, deps);
    db.prepare('UPDATE guide_quotes SET show_in_agenda = 1 WHERE id = ?').run(q.id);
    return out;
  }
  gqClearBlocks(db, q.series);
  db.prepare('UPDATE guide_quotes SET show_in_agenda = 0 WHERE id = ?').run(q.id);
  return { days: 0, over: 0 };
}
