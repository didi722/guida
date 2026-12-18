// Eliminare un'agenzia di prova: solo se non ha prenotazioni, fatture o programmi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountBlockers, deleteAccount } from '../server/accountDelete.js';
import { addAccount, makeApp } from './helpers.js';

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

test('un’agenzia con un pacchetto prenotato non si elimina', (t) => {
  const app = makeApp();
  t.after(app.cleanup);
  const a = addAccount(app.db, { email: 'vera@example.com', company: 'Vera DMC' });
  app.db.prepare("INSERT INTO booking_groups(ref, token, account_id, name, email, created_at) VALUES('PT-AAAAAA', 't', ?, 'Luisa', 'l@example.com', '2026-12-01T10:00:00Z')").run(a.id);
  assert.deepEqual(accountBlockers(app.db, a.id).map((x) => x.label), ['pacchetti']);
  assert.equal(deleteAccount(app.db, a.id), false);
  assert.ok(app.db.prepare('SELECT 1 FROM accounts WHERE id = ?').get(a.id));
});
