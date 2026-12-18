// Eliminare un'agenzia di prova: solo se non ha prenotazioni, fatture o programmi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountBlockers, deleteAccount } from '../server/accountDelete.js';
import { createBooking } from '../server/bookings.js';
import { addAccount, base, makeApp, NOW } from './helpers.js';

test('elimina un’agenzia senza storico, con chi l’aveva invitata e i suoi preventivi', (t) => {
  const app = makeApp();
  t.after(app.cleanup);
  const a = addAccount(app.db, { email: 'prova@example.com', company: 'Prova DMC' });
  const b = addAccount(app.db, { email: 'amica@example.com', company: 'Amica' });
  app.db.prepare('UPDATE accounts SET referred_by = ? WHERE id = ?').run(a.id, b.id);
  assert.deepEqual(accountBlockers(app.db, a.id), []);
  assert.equal(deleteAccount(app.db, a.id), true);
  assert.equal(app.db.prepare('SELECT 1 FROM accounts WHERE id = ?').get(a.id), undefined);
  assert.equal(app.db.prepare('SELECT referred_by FROM accounts WHERE id = ?').get(b.id).referred_by, null);
  assert.equal(deleteAccount(app.db, a.id), false, 'già eliminata');
});

test('un’agenzia con una prenotazione attiva non si elimina; con opzioni rilasciate sì', (t) => {
  const app = makeApp();
  t.after(app.cleanup);
  const a = addAccount(app.db, { email: 'vera@example.com', company: 'Vera DMC' });
  const b = createBooking(app, base({ date: '2027-01-12', time: '09:30', paymentMethod: 'onsite' }), NOW);
  app.db.prepare('UPDATE bookings SET account_id = ? WHERE id = ?').run(a.id, b.id);
  assert.deepEqual(accountBlockers(app.db, a.id).map((x) => x.label), ['prenotazioni attive o pagate']);
  assert.equal(deleteAccount(app.db, a.id), false);
  assert.ok(app.db.prepare('SELECT 1 FROM accounts WHERE id = ?').get(a.id));
  // l'opzione viene rilasciata: nulla da conservare, la prenotazione se ne va con l'agenzia
  app.db.prepare("UPDATE bookings SET status = 'expired', payment_status = 'unpaid' WHERE id = ?").run(b.id);
  assert.deepEqual(accountBlockers(app.db, a.id), []);
  assert.equal(deleteAccount(app.db, a.id), true);
  assert.equal(app.db.prepare('SELECT 1 FROM bookings WHERE id = ?').get(b.id), undefined);
});
