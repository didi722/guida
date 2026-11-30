// Tariffe a ore dedicate a un partner: la guida le scrive per scaglione (scheda partner), valgono nei preventivi, nelle prenotazioni e nelle tabelle dell'agenzia; il resto resta tariffa agenzie meno lo sconto.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { hashPassword } from '../server/auth.js';
import { createBooking } from '../server/bookings.js';
import { BRACKETS, accountHourlyPrices, partnerRate, partnerTerms, quote, DEFAULT_RATES } from '../server/rates.js';
import { createConfig, ROOT } from '../server/config.js';
import { openDb } from '../server/db.js';
import { addDays, nowRome } from '../server/time.js';
import { addAccount } from './helpers.js';

process.env.GUIDA_QUIET = '1';
const tmp = path.join(ROOT, 'data', 'test-hourly-prices-' + crypto.randomBytes(3).toString('hex'));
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

test('partnerRate: cifra dedicata dove c’è, altrove tariffa agenzie meno sconto; le cifre non valide si ignorano', () => {
  const b2b = DEFAULT_RATES.services.guide.b2b; // 160 · 300 · 560, ora in più 70
  assert.deepEqual(partnerRate(DEFAULT_RATES, 'guide', 0), b2b, 'senza nulla: la tariffa agenzie');
  assert.deepEqual(partnerRate(DEFAULT_RATES, 'guide', 10).prices, [14500, 27000, 50500], 'solo sconto: ai 5 € successivi');
  const acct = { discount_percent: 10, hourly_prices_json: JSON.stringify({ guide: { prices: [12000, null, 0], extra: 6000 }, leader: { prices: [null, null], extra: null }, assistant: { prices: [-5, 'x', 100.5], extra: 'boh' }, meetgreet: { prices: [4000] } }) };
  const own = accountHourlyPrices(acct);
  assert.deepEqual(Object.keys(own).sort(), ['guide', 'meetgreet'], 'vuoto o non valido: non conta');
  assert.deepEqual(own.guide, { prices: [12000, null, null], extra: 6000 });
  const r = partnerRate(DEFAULT_RATES, 'guide', partnerTerms(acct));
  assert.deepEqual(r, { prices: [12000, 27000, 50500], extra: 6000 }, 'dedicata dove c’è (senza sconto), sconto altrove');
  assert.deepEqual(partnerRate(DEFAULT_RATES, 'meetgreet', partnerTerms(acct)), { prices: [4000], extra: 3000 }, 'ora in più: il 10% di 30 € arrotondato ai 5 € successivi torna 30 €');
  assert.deepEqual(partnerRate(DEFAULT_RATES, 'leader', partnerTerms(acct)).prices, [13000, 22500], 'leader: nessuna cifra dedicata, solo lo sconto');
  assert.deepEqual(accountHourlyPrices({ hourly_prices_json: 'non json' }), {});
  assert.deepEqual(accountHourlyPrices({}), {});
  // il preventivo: base dedicata, supplementi sulla base dedicata
  const q = quote(DEFAULT_RATES, { service: 'guide', channel: 'b2b', hours: 2, date: '2027-04-25', discountPercent: partnerTerms(acct) }); // 25 aprile: festivo +20%
  assert.equal(q.baseCents, 12000);
  assert.equal(q.totalCents, 14400);
  assert.equal(q.discountPercent, 10);
  const more = quote(DEFAULT_RATES, { service: 'guide', channel: 'b2b', hours: 3, discountPercent: partnerTerms(acct) }); // 2 ore dedicate + 1 ora in più dedicata
  assert.equal(more.baseCents, 12000 + 6000);
  // ai privati non si applica
  assert.equal(quote(DEFAULT_RATES, { service: 'guide', channel: 'b2c', hours: 2, discountPercent: partnerTerms(acct) }).baseCents, DEFAULT_RATES.services.guide.public.prices[0]);
});

test('scheda partner: si scrivono le cifre a ore, valgono per l’agenzia (tabelle, calcolatore, prenotazione); vuoto torna alla tariffa; errori e copia', async () => {
  const s = await start();
  try {
    const { app, admin, partner } = s;
    const id = s.agency.id;
    const page0 = await text(await admin(`/admin/partners/${id}`));
    assert.match(page0, /<h2 class="h-sub spaced" id="tariffe-ore">Tariffe a ore dedicate<\/h2>/);
    assert.match(page0, /name="hp_guide_0"/);
    assert.match(page0, /name="hp_meetgreet_extra"/);
    assert.ok(page0.includes('oggi questo partner non ha nessuno sconto'));

    // scrive: guida 2 ore a 137 €, ora in più 65,50; meet & greet 1 ora a 45 €
    const save = (over) => admin(`/admin/partners/${id}/hourly-prices`, form(over));
    const ok = await save({ hp_guide_0: '137', hp_guide_extra: '65,50', hp_meetgreet_0: '45' });
    assert.equal(loc(ok), `/admin/partners/${id}?ok=hourly#tariffe-ore`);
    const row = () => app.db.prepare('SELECT hourly_prices_json FROM accounts WHERE id = ?').get(id).hourly_prices_json;
    assert.deepEqual(JSON.parse(row()), { guide: { prices: [13700, null, null], extra: 6550 }, meetgreet: { prices: [4500], extra: null } });
    const page = await text(await admin(`/admin/partners/${id}`));
    assert.match(page, /name="hp_guide_0"[^>]*value="137"/);
    assert.match(page, /name="hp_guide_extra"[^>]*value="65,50"/);
    assert.match(page, /<strong>137 €<\/strong> <span class="chip chip-accent">dedicato<\/span>/);
    assert.match(await text(await admin(`/admin/partners/${id}?ok=hourly`)), /Tariffe a ore salvate\./);
    assert.match(await text(await admin('/admin/partners')), /2 prezzi dedicati|3 prezzi dedicati/, 'l’elenco dei partner li conta');

    // l'agenzia: tabelle delle tariffe e prenotazione
    const rates = await text(await partner('/it/b2b/rates'));
    assert.ok(rates.includes('137 €'), 'guida 2 ore');
    assert.ok(rates.includes('45 €'), 'meet & greet');
    assert.ok(rates.includes('300 €'), 'guida 4 ore: tariffa agenzie, nessuno sconto');
    const tour = app.content.tours.find((t) => t.pricing === 'hourly' && t.audience === 'b2b' && t.service === 'guide' && t.chooseHours);
    const acct = app.db.prepare('SELECT * FROM accounts WHERE id = ?').get(id);
    const date = addDays(nowRome().date, 20);
    const b = createBooking(app, { tourSlug: tour.slug, date, time: '10:00', pax: 2, hours: 2, channel: 'b2b', account: acct, name: 'Giulia', email: s.agency.email, lang: 'it', paymentMethod: 'invoice' });
    const expected = quote(app.rates.get(), { service: 'guide', channel: 'b2b', hours: 2, date, time: '10:00', pax: 2, discountPercent: partnerTerms(acct) });
    assert.equal(expected.baseCents, 13700);
    assert.equal(b.total_cents, expected.totalCents, 'la prenotazione parte dalla cifra dedicata (più gli eventuali supplementi del giorno)');

    // vuoto: torna alla tariffa agenzie; errori: nulla cambia
    const before = row();
    for (const bad of [{ hp_guide_0: 'abc' }, { hp_guide_0: '-5' }, { hp_guide_0: '0' }, { hp_guide_extra: '999999999' }]) {
      assert.equal(loc(await save(bad)), `/admin/partners/${id}?err=price#tariffe-ore`, JSON.stringify(bad));
    }
    assert.equal(row(), before);
    assert.equal(loc(await save({})), `/admin/partners/${id}?ok=hourly#tariffe-ore`);
    assert.equal(row(), null, 'tutto vuoto: nessuna cifra dedicata');
    assert.ok(!(await text(await partner('/it/b2b/rates'))).includes('137 €'));

    // sconto + cifre: la cifra dedicata non si sconta ancora, il resto sì
    app.db.prepare('UPDATE accounts SET discount_percent = 10 WHERE id = ?').run(id);
    await save({ hp_guide_0: '150' });
    const withDisc = await text(await admin(`/admin/partners/${id}`));
    assert.match(withDisc, /meno lo sconto del 10% \(arrotondato ai 5 € successivi\)/);
    assert.match(withDisc, /name="hp_guide_0"[^>]*value="150"/);
    assert.match(withDisc, /name="hp_guide_1"[^>]*placeholder="270"/, 'senza cifra: 300 meno il 10%');
    assert.equal(JSON.stringify(partnerRate(app.rates.get(), 'guide', partnerTerms(app.db.prepare('SELECT * FROM accounts WHERE id = ?').get(id)))), JSON.stringify({ prices: [15000, 27000, 50500], extra: 6500 }));

    // copia da un altro partner: porta anche le tariffe a ore
    const other = addAccount(app.db, { email: 'altra@lagoon.example', password_hash: s.hash, company: 'Altra DMC', contact_name: 'Luca', vat: '01234567890', sdi_code: 'ABC1234', country: 'IT', lang: 'it', hourly_prices_json: JSON.stringify({ assistant: { prices: [7000, null, null], extra: null } }) });
    assert.equal(loc(await admin(`/admin/partners/${id}/prices`, form({ action: 'copy', copy_from: String(other.id) }))), `/admin/partners/${id}?ok=copied`);
    assert.deepEqual(JSON.parse(row()), { assistant: { prices: [7000, null, null], extra: null } });
    assert.equal((await admin('/admin/partners/9999/hourly-prices', form({}))).status, 404);
  } finally {
    s.close();
  }
});
