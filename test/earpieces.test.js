// Auricolari: di partenza non si addebitano (se ne occupa l'agenzia con un noleggio esterno) e dai 11 partecipanti compare un avviso; con «Auricolari gestiti da me» si addebitano da soli.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { hashPassword } from '../server/auth.js';
import { DEFAULT_RATES, normalizeRates, parseRatesForm, quote } from '../server/rates.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { addDays, nowRome } from '../server/time.js';
import { addAccount, manageEarpieces } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-earpieces-' + crypto.randomBytes(3).toString('hex'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const form = (obj) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.entries(obj)).toString() });
const loc = (res) => res.headers.get('location');
/** Il percorso (con la query) di un indirizzo, anche se assoluto. */
const rel = (u) => { const x = new URL(u, 'http://x'); return x.pathname + x.search; };
const day = (n) => addDays(nowRome().date, n);
const PW = 'prova-prova-1';
const IBAN = 'IT60X0542811101000000123456';
const text = async (res) => (await res.text()).replace(/ /g, ' ');
const SHARED = 'cannaregio-ghetto-agenzie';

async function start() {
  const cfg = createConfig({
    __skipDotEnv: true, dataDir: path.join(tmp, crypto.randomBytes(3).toString('hex')), adminPassword: 'segreto-admin', baseUrl: 'http://localhost', demoPayments: true,
    mail: { notifyTo: 'guida@example.com' }, site: { vatNumber: 'IT12345678903', phone: '+39 333 1234567' },
    invoice: { iban: IBAN, bank: 'Banca di Prova', seller: { fiscalCode: 'RSSMRA80A01H501U', firstName: 'Mario', lastName: 'Rossi', address: { street: 'Calle del Test 1', zip: '30100', city: 'Venezia', province: 'VE' } } },
  });
  const { app, server } = createApp({ cfg, db: openDb(':memory:') });
  const http = await new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
  const base = `http://127.0.0.1:${http.address().port}`;
  const jar = () => {
    const cookies = new Map();
    return async (p, init = {}) => {
      const headers = { ...(init.headers ?? {}) };
      if (cookies.size) headers.cookie = [...cookies].map(([k, v]) => `${k}=${v}`).join('; ');
      const res = await fetch(base + p, { redirect: 'manual', ...init, headers });
      for (const c of res.headers.getSetCookie?.() ?? []) {
        const [kv] = c.split(';');
        const i = kv.indexOf('=');
        const val = kv.slice(i + 1);
        if (/Max-Age=0/i.test(c) || !val) cookies.delete(kv.slice(0, i));
        else cookies.set(kv.slice(0, i), val);
      }
      return res;
    };
  };
  const admin = jar();
  assert.equal((await admin('/admin/login', form({ password: 'segreto-admin' }))).status, 303);
  const hash = await hashPassword(PW);
  const agency = addAccount(app.db, { email: 'giulia@lagoon.example', password_hash: hash, company: 'Lagoon DMC', contact_name: 'Giulia Bianchi', vat: '01234567897', sdi_code: 'ABC1234', country: 'IT', lang: 'it' });
  const partner = jar();
  assert.equal((await partner('/it/b2b/login', form({ email: agency.email, password: PW }))).status, 303);
  return { app, admin, partner, anon: jar(), agency, hash, close: () => { app.close(); http.close(); fs.rmSync(cfg.dataDir, { recursive: true, force: true }); } };
}

const GUIDE = 'guida-a-ore-agenzie';
const ALERT = /Più di 10 persone: auricolari non compresi/;

test('tariffe: gli auricolari si addebitano solo se li gestisce la guida; di partenza no, e la soglia è «da 11»', () => {
  const R = normalizeRates(null);
  assert.deepEqual([R.surcharges.earpiecesManaged, R.surcharges.earpieceFromPax], [false, 11]);
  const q = (rates, pax) => quote(rates, { service: 'guide', channel: 'b2b', hours: 4, pax });
  for (const pax of [2, 10, 11, 30]) assert.deepEqual(q(R, pax).lines.map((l) => l.key), ['base'], `${pax} persone: nessun supplemento`);
  assert.equal(q(R, 30).earpieces, false);
  const managed = normalizeRates({ surcharges: { earpiecesManaged: true } });
  assert.equal(q(managed, 10).earpieces, false, 'sotto la soglia');
  const at = q(managed, 11);
  assert.equal(at.earpieces, true);
  assert.deepEqual(at.lines.find((l) => l.key === 'earpieces'), { key: 'earpieces', cents: 11 * 400, unitCents: 400, pax: 11 });
  // il modulo del pannello: la casella
  const form = { ...Object.fromEntries(Object.entries(DEFAULT_RATES.services).flatMap(([s, ch]) => Object.entries(ch).flatMap(([c, r]) => [...r.prices.map((p, i) => [`${s}.${c}.p${i}`, String(p / 100)]), [`${s}.${c}.extra`, String(r.extra / 100)]]))), festivoPct: '20', superFestivoPct: '50', nightPct: '30', nightFrom: '20:00', nightTo: '07:00', earpieceCents: '4', earpieceFromPax: '11', holidays: DEFAULT_RATES.days.holidays, superHolidays: DEFAULT_RATES.days.superHolidays, sundays: '1' };
  assert.equal(parseRatesForm(form, R).rates.surcharges.earpiecesManaged, false, 'casella non spuntata');
  assert.equal(parseRatesForm({ ...form, earpiecesManaged: '1' }, R).rates.surcharges.earpiecesManaged, true);
  assert.equal(normalizeRates({ surcharges: { earpiecesManaged: 'sì' } }).surcharges.earpiecesManaged, false, 'un valore strano torna a quello di partenza');
});

test('avviso auricolari: sopra le 10 persone, per i servizi guidati; non se li gestisce la guida; prezzo senza supplemento', async () => {
  const s = await start();
  try {
    const { app, partner } = s;
    const date = addDays(nowRome().date, 14);
    // dalla pagina «Prenota»: il giorno con gli orari ha il collegamento al checkout
    const slot = async (pax, tour = GUIDE) => {
      const page = await text(await partner(`/it/book?tour=${tour}&pax=${pax}&hours=2&d=${date}`));
      return { page, href: /href="(\/it\/book\/checkout\?[^"]+)"/.exec(page)?.[1].replace(/&amp;/g, '&') };
    };
    const ten = await slot(10);
    assert.ok(!ALERT.test(ten.page), '10 persone: nessun avviso');
    const eleven = await slot(11);
    assert.match(eleven.page, ALERT);
    assert.match(eleven.page, /Con un gruppo così grande servono gli auricolari\. Non sono compresi nel servizio: se ne occupa l’agenzia, con un noleggio esterno\. Se preferisci che li gestisca io, scrivilo nelle note della prenotazione\./);
    assert.match(eleven.page, /<div class="notice notice-info earpiece-alert" role="note">/);

    // il checkout: avviso con 11 e nessuna riga auricolari nel conto; con 10 niente avviso
    const checkout = await text(await partner(eleven.href));
    assert.match(checkout, ALERT);
    assert.ok(!/Auricolari \(/.test(checkout), 'nessun supplemento auricolari');
    assert.ok(!ALERT.test(await text(await partner(ten.href))));
    // le note ci sono, sotto l'avviso, per scrivere «auricolari a cura della guida»
    assert.match(checkout, /name="notes"/);

    // lingue: l'avviso è tradotto
    assert.match(await text(await partner(eleven.href.replace('/it/', '/en/'))), /More than 10 people: earpieces not included/);
    assert.match(await text(await partner(eleven.href.replace('/it/', '/es/'))), /Más de 10 personas: auriculares no incluidos/);
    assert.match(await text(await partner(eleven.href.replace('/it/', '/ja/'))), /10名を超えるグループ:イヤホンガイドは含まれません/);

    // un servizio senza auricolari (assistente, meet & greet): niente avviso
    const assistant = app.content.tours.find((t) => t.pricing === 'hourly' && t.audience === 'b2b' && t.service === 'assistant');
    if (assistant) assert.ok(!ALERT.test((await slot(12, assistant.slug)).page), 'l’assistente non usa auricolari');

    // la tabella dei supplementi lo dice
    const rates = await text(await partner('/it/b2b/rates'));
    assert.match(rates, /Auricolari oltre 10 persone: non compresi, se ne occupa l’agenzia \(noleggio esterno\); se preferisci che li gestisca io, scrivilo nelle note/);

    // «Auricolari gestiti da me»: niente avviso, i supplementi tornano
    manageEarpieces(app, 11);
    const managed = await text(await partner(eleven.href));
    assert.ok(!ALERT.test(managed));
    assert.match(managed, /Auricolari \(11 × 4 €\)/);
    assert.match(await text(await partner('/it/b2b/rates')), /Auricolari \(obbligatori\): 4 € a persona, da 11 persone/);
  } finally {
    s.close();
  }
});

test('pannello: «Auricolari gestiti da me» è una casella, di partenza non spuntata, e si salva', async () => {
  const s = await start();
  try {
    const { app, admin } = s;
    const page = await text(await admin('/admin/rates'));
    assert.match(page, /<input type="checkbox" name="earpiecesManaged" value="1" > <span>Auricolari gestiti da me<\/span>/);
    assert.match(page, /name="earpieceFromPax"[^>]*value="11"/);
    assert.match(page, /Non spuntato: <strong>non si addebita nulla<\/strong>/);
    const rates = app.rates.get();
    const fields = {};
    for (const [service, channels] of Object.entries(rates.services)) for (const [ch, rate] of Object.entries(channels)) { rate.prices.forEach((c, i) => { fields[`${service}.${ch}.p${i}`] = String(c / 100); }); fields[`${service}.${ch}.extra`] = String(rate.extra / 100); }
    Object.assign(fields, { festivoPct: '20', superFestivoPct: '50', nightPct: '30', nightFrom: '20:00', nightTo: '07:00', earpieceCents: '4', earpieceFromPax: '11', holidays: rates.days.holidays, superHolidays: rates.days.superHolidays, sundays: '1' });
    assert.equal(loc(await admin('/admin/rates', form({ ...fields, earpiecesManaged: '1' }))), '/admin/rates?ok=saved');
    assert.equal(app.rates.get().surcharges.earpiecesManaged, true);
    assert.match(await text(await admin('/admin/rates')), /<input type="checkbox" name="earpiecesManaged" value="1" checked>/);
    assert.equal(loc(await admin('/admin/rates', form(fields))), '/admin/rates?ok=saved');
    assert.equal(app.rates.get().surcharges.earpiecesManaged, false, 'tolta la spunta');
  } finally {
    s.close();
  }
});
