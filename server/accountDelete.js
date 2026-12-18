// Eliminare un'agenzia (partner B2B) creata per prova: solo se non ha lasciato tracce contabili.
const BLOCKERS = [
  ['bookings', 'prenotazioni'],
  ['booking_groups', 'pacchetti'],
  ['programs', 'programmi o preventivi'],
  ['invoices', 'fatture'],
  ['invoice_batches', 'raggruppamenti di fatture'],
];

/** Che cosa impedisce di eliminare l'agenzia: [{ label, n }]. Vuoto = si può eliminare. */
export function accountBlockers(db, id) {
  return BLOCKERS.map(([table, label]) => ({ label, n: Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE account_id = ?`).get(Number(id)).n) })).filter((b) => b.n > 0);
}

/**
 * Elimina l'agenzia con il suo login, i collaboratori, il carrello, i preventivi che aveva preparato e il logo.
 * I contatti commerciali restano (senza il collegamento), gli inviti non più legati, e chi era stato invitato da lei non ha più chi l'ha invitato.
 * @returns {boolean} false se non esiste o ha prenotazioni, fatture o programmi
 */
export function deleteAccount(db, id) {
  const acct = db.prepare('SELECT id FROM accounts WHERE id = ?').get(Number(id));
  if (!acct || accountBlockers(db, acct.id).length) return false;
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE accounts SET referred_by = NULL WHERE referred_by = ?').run(acct.id);
    db.prepare('DELETE FROM accounts WHERE id = ?').run(acct.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return true;
}
