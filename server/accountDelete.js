// Eliminare un'agenzia (partner B2B) creata per prova: solo se non ha lasciato tracce contabili.
// Prenotazioni già rilasciate, scadute o annullate senza che sia stato pagato nulla, e programmi mai accettati, non contano: si cancellano con lei.

/** Prenotazioni che contano: ancora attive, pagate o da rimborsare. */
const LIVE_BOOKINGS = "account_id = ? AND NOT (status IN ('expired', 'cancelled') AND payment_status = 'unpaid' AND COALESCE(retained_cents, 0) = 0)";
/** Programmi o preventivi che contano: accettati o già trasformati in prenotazioni. */
const LIVE_PROGRAMS = "account_id = ? AND (status IN ('accepted', 'confirmed') OR quote_result_ref IS NOT NULL)";

const count = (db, table, where, id) => Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${where}`).get(Number(id)).n);

/** Che cosa impedisce di eliminare l'agenzia: [{ label, n }]. Vuoto = si può eliminare. */
export function accountBlockers(db, id) {
  const out = [
    { label: 'prenotazioni attive o pagate', n: count(db, 'bookings', LIVE_BOOKINGS, id) },
    { label: 'programmi o preventivi accettati', n: count(db, 'programs', LIVE_PROGRAMS, id) },
    { label: 'fatture', n: count(db, 'invoices', 'account_id = ?', id) },
    { label: 'raggruppamenti di fatture', n: count(db, 'invoice_batches', 'account_id = ?', id) },
  ];
  return out.filter((b) => b.n > 0);
}

/**
 * Elimina l'agenzia con il suo login, i collaboratori, il carrello, i preventivi che aveva preparato e il logo, più le prenotazioni
 * rilasciate o annullate senza pagamento e i programmi mai accettati. I contatti commerciali restano (senza il collegamento) e chi
 * era stato invitato da lei non ha più chi l'ha invitato.
 * @returns {boolean} false se non esiste o ha prenotazioni attive, fatture o programmi accettati
 */
export function deleteAccount(db, id) {
  const acct = db.prepare('SELECT id FROM accounts WHERE id = ?').get(Number(id));
  if (!acct || accountBlockers(db, acct.id).length) return false;
  db.exec('BEGIN');
  try {
    const dead = "SELECT id FROM bookings WHERE account_id = ?";
    db.prepare(`DELETE FROM feedback WHERE booking_id IN (${dead})`).run(acct.id);
    db.prepare(`DELETE FROM invites WHERE booking_id IN (${dead})`).run(acct.id);
    db.prepare('DELETE FROM bookings WHERE account_id = ?').run(acct.id);
    db.prepare('DELETE FROM booking_groups WHERE account_id = ?').run(acct.id);
    db.prepare('DELETE FROM programs WHERE account_id = ?').run(acct.id);
    db.prepare('UPDATE accounts SET referred_by = NULL WHERE referred_by = ?').run(acct.id);
    db.prepare('DELETE FROM accounts WHERE id = ?').run(acct.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return true;
}
