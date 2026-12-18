import { html, raw } from '../html.js';
import { unitPriceFor } from '../bookings.js';
import { maxActiveOptions, normalizeOptionTiers } from '../optionPolicy.js';
import { PARTNER_VIEWS, hasSearch, isDone } from '../partner.js';
import { accountTiers, hasOwnPolicy } from '../policy.js';
import { localeOf } from '../langs.js';
import { partyCompact, partyOfBooking } from '../party.js';
import { isSimplePolicy, tierSentencesHours } from '../policyText.js';
import { daysInMonth, fmtDate, fmtInstant, fmtMonth, nowRome } from '../time.js';
import { formatMoney } from '../util.js';
import { SERVICES, openTo, partnerTerms } from '../rates.js';
import { programNo } from '../quoteNo.js';
import { payState } from '../invoicePayments.js';
import { page } from './layout.js';
import { billingFields, phoneField } from './fields.js';
import { billingGaps } from '../billing.js';
import { gapWords } from './billing.js';
import { stateText } from './invoicePay.js';
import { tutorialBanner, tutorialDialog } from './tutorial.js';
import { breadcrumbs, fmtDuration, fmtHours, hasHourlyProducts, homeCrumb, rebookHref, timeLeft, whoOf } from './components.js';
import { ratesBlock, ratesNotes, rateCard, supplementsBox } from './hourly.js';

export function loginPage(ctx, { error = '', email = '', next = '' } = {}) {
  const { t, lang, u } = ctx;
  const body = html`
<section class="page-head"><div class="wrap narrow">${breadcrumbs(ctx, [[t('nav.home'), `/${lang}/`], [t('nav.b2b'), u('/b2b')], [t('b2b.login')]])}<h1>${t('b2b.loginTitle')}</h1></div></section>
<section class="section tight"><div class="wrap narrow">
  <div class="card pad">
    ${error ? html`<div class="notice notice-err" role="alert">${error}</div>` : ''}
    <form method="post" action="${u('/b2b/login')}" class="form">
      <input type="hidden" name="next" value="${next}">
      <label class="field"><span class="label">${t('f.email')}</span><input type="email" name="email" required autocomplete="username" value="${email}"></label>
      <label class="field"><span class="label">${t('f.password')}</span><input type="password" name="password" required autocomplete="current-password"></label>
      <button class="btn btn-gold btn-block" type="submit">${t('b2b.login')}</button>
    </form>
    <p class="small muted center"><a href="${u('/b2b/forgot')}">${t('b2b.forgot.link')}</a></p>
    <p class="small muted center">${t('b2b.noAccount')} <a href="${u('/b2b/register')}">${t('b2b.requestAccess')}</a></p>
  </div>
</div></section>`;
  return page(ctx, { title: t('b2b.login'), path: `/${lang}/b2b/login`, body, noindex: true, activeNav: 'b2b' });
}

export function forgotPage(ctx, { sent = false, email = '', error = '' } = {}) {
  const { t, lang, u } = ctx;
  const body = html`
<section class="page-head"><div class="wrap narrow">${breadcrumbs(ctx, [[t('nav.home'), `/${lang}/`], [t('nav.b2b'), u('/b2b')], [t('b2b.login'), u('/b2b/login')], [t('b2b.forgot.title')]])}<h1>${t('b2b.forgot.title')}</h1></div></section>
<section class="section tight"><div class="wrap narrow"><div class="card pad">
  ${sent
    ? html`<div class="notice notice-ok" role="status">${t('b2b.forgot.sent')}</div><p class="btn-row"><a class="btn btn-outline" href="${u('/b2b/login')}">${t('b2b.login')}</a></p>`
    : html`${error ? html`<div class="notice notice-err" role="alert">${error}</div>` : ''}<p class="muted">${t('b2b.forgot.lead')}</p>
    <form method="post" action="${u('/b2b/forgot')}" class="form">
      <label class="field"><span class="label">${t('f.email')}</span><input type="email" name="email" required autocomplete="username" value="${email}"></label>
      <button class="btn btn-gold btn-block" type="submit">${t('b2b.forgot.send')}</button>
    </form>`}
</div></div></section>`;
  return page(ctx, { title: t('b2b.forgot.title'), path: `/${lang}/b2b/forgot`, body, noindex: true, activeNav: 'b2b' });
}

export function resetPage(ctx, { token = '', invalid = false, error = '' } = {}) {
  const { t, lang, u } = ctx;
  const body = html`
<section class="page-head"><div class="wrap narrow"><h1>${t('b2b.reset.title')}</h1></div></section>
<section class="section tight"><div class="wrap narrow"><div class="card pad">
  ${invalid
    ? html`<div class="notice notice-err" role="alert">${t('b2b.reset.invalid')}</div><p class="btn-row"><a class="btn btn-gold" href="${u('/b2b/forgot')}">${t('b2b.forgot.title')}</a></p>`
    : html`${error ? html`<div class="notice notice-err" role="alert">${error}</div>` : ''}
    <form method="post" action="${u(`/b2b/reset/${token}`)}" class="form">
      <label class="field"><span class="label">${t('b2b.reset.new')}</span><input type="password" name="password" required minlength="10" autocomplete="new-password"></label>
      <label class="field"><span class="label">${t('b2b.reset.repeat')}</span><input type="password" name="password2" required minlength="10" autocomplete="new-password"></label>
      <button class="btn btn-gold btn-block" type="submit">${t('b2b.reset.save')}</button>
    </form>`}
</div></div></section>`;
  return page(ctx, { title: t('b2b.reset.title'), path: `/${lang}/b2b/reset`, body, noindex: true, activeNav: 'b2b' });
}

export function registerPage(ctx, { error = '', values = {}, done = false, invite = null, referrer = null } = {}) {
  const { t, lang, u, app } = ctx;
  const v = (k, d = '') => values[k] ?? d;
  const title = invite ? t('pinv.title') : t('b2b.reg.title');
  const body = done
    ? html`<section class="page-head"><div class="wrap narrow center"><div class="status status-ok"><span class="status-dot"></span><div><h1>${t('b2b.reg.doneTitle')}</h1><p class="lead">${t('b2b.reg.doneText')}</p></div></div>
        <p class="btn-row center"><a class="btn btn-outline" href="${u('/')}">${t('nav.home')}</a></p></div></section>`
    : html`
<section class="page-head"><div class="wrap narrow">${breadcrumbs(ctx, [[t('nav.home'), `/${lang}/`], [t('nav.b2b'), u('/b2b')], [invite ? t('pinv.title') : t('b2b.requestAccess')]])}<h1>${title}</h1><p class="lead">${invite ? t('pinv.lead', { site: app.cfg.site.name }) : t('b2b.reg.lead')}</p></div></section>
<section class="section tight"><div class="wrap narrow">
  <form method="post" action="${invite ? u(`/b2b/invite/${invite.token}`) : u('/b2b/register')}" class="card pad form">
    ${error ? html`<div class="notice notice-err" role="alert">${error}</div>` : ''}
    ${referrer && !invite ? html`<div class="notice notice-info" role="note">${t('ref.notice', { company: referrer.company })}</div><input type="hidden" name="ref" value="${referrer.code}">` : ''}
    <h2>${t('b2b.reg.company')}</h2>
    <p class="muted small form-note">${t('b2b.reg.billingNote')}</p>
    ${billingFields(ctx, values, { lead: html`<label class="field"><span class="label">${t('b2b.reg.companyName')}</span><input name="company" required maxlength="160" autocomplete="organization" value="${v('company')}"></label>
      <label class="field"><span class="label">${t('b2b.reg.vat')}</span><input name="vat" required maxlength="40" value="${v('vat')}"></label>` })}
    <div class="form-grid"><label class="field span-2"><span class="label">${t('b2b.reg.website')} <em>${t('f.optional')}</em></span><input type="url" name="website" maxlength="200" placeholder="https://" value="${v('website')}"></label></div>
    <h2>${t('b2b.reg.contact')}</h2>
    <div class="form-grid">
      <label class="field"><span class="label">${t('f.name')}</span><input name="contact_name" required maxlength="120" autocomplete="name" value="${v('contact_name')}"></label>
      ${phoneField(ctx, { value: v('phone'), cc: v('phone_cc'), defaultCc: v('country', 'IT'), required: true })}
      ${invite
        ? html`<label class="field"><span class="label">${t('f.email')}</span><input type="email" name="email" readonly maxlength="200" autocomplete="username" value="${invite.email}"><small class="muted">${t('pinv.emailNote')}</small></label>`
        : html`<label class="field"><span class="label">${t('f.email')}</span><input type="email" name="email" required maxlength="200" autocomplete="username" value="${v('email')}"></label>`}
      <label class="field"><span class="label">${t('f.password')} <em>${t('b2b.reg.pwHint')}</em></span><input type="password" name="password" required minlength="10" autocomplete="new-password"></label>
    </div>
    <label class="field"><span class="label">${t('b2b.reg.message')} <em>${t('f.optional')}</em></span><textarea name="message" rows="3" maxlength="1000" placeholder="${t('b2b.reg.messageHint')}">${v('message')}</textarea></label>
    <label class="check consent"><input type="checkbox" name="consent" value="1" required> <span>${t('f.consent')} <a href="${u('/terms')}" target="_blank">${t('footer.terms')}</a> · <a href="${u('/privacy')}" target="_blank">${t('footer.privacy')}</a></span></label>
    <input class="hp" type="text" name="website2" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn-gold btn-block btn-lg" type="submit">${invite ? t('pinv.submit') : t('b2b.reg.submit')}</button>
  </form>
</div></section>`;
  return page(ctx, { title: invite ? t('pinv.title') : t('b2b.requestAccess'), path: invite ? `/${lang}/b2b/invite/${invite.token}` : `/${lang}/b2b/register`, body, noindex: true, activeNav: 'b2b', scripts: done ? '' : html`<script src="/js/b2b-register.js?v=${app.assetVersion}" defer></script>` });
}

/** Il collegamento di un invito che non si può usare: non c'è (o è annullato), è scaduto oppure ha già creato un account. */
export function inviteStatePage(ctx, { state }) {
  const { t, lang, u } = ctx;
  const key = state === 'used' ? 'used' : state === 'expired' ? 'expired' : 'invalid';
  const body = html`<section class="page-head"><div class="wrap narrow center"><div class="status ${key === 'used' ? 'status-ok' : 'status-warn'}"><span class="status-dot"></span><div><h1>${t(`pinv.${key}.title`)}</h1><p class="lead">${t(`pinv.${key}.text`)}</p></div></div>
    <p class="btn-row center">${key === 'used' ? html`<a class="btn btn-gold" href="${u('/b2b/login')}">${t('b2b.login')}</a>` : html`<a class="btn btn-gold" href="${u('/contact')}">${t('nav.contact')}</a>`}<a class="btn btn-outline" href="${u('/')}">${t('nav.home')}</a></p></div></section>`;
  return page(ctx, { title: t(`pinv.${key}.title`), path: `/${lang}/b2b/register`, body, noindex: true, activeNav: 'b2b' });
}

/** «Non ricevere più email»: la conferma (state `ask`), l'esito (`done`) o il collegamento non valido (`bad`). Nella lingua dell'email ricevuta. */
export function unsubscribePage(ctx, { state, token = '' }) {
  const { t, lang, u } = ctx;
  const site = ctx.app.cfg.site.name;
  const key = { ask: 'title', done: 'doneTitle', bad: 'badTitle' }[state];
  const text = { ask: 'text', done: 'doneText', bad: 'badText' }[state];
  const body = html`<section class="page-head"><div class="wrap narrow center"><div class="status ${state === 'done' ? 'status-ok' : state === 'bad' ? 'status-warn' : 'status-wait'}"><span class="status-dot"></span><div><h1>${t(`lead.unsub.${key}`)}</h1><p class="lead">${t(`lead.unsub.${text}`, { site })}</p></div></div>
    ${state === 'ask' ? html`<form method="post" action="${u(`/b2b/unsubscribe/${token}`)}" class="btn-row center"><button class="btn btn-gold" type="submit">${t('lead.unsub.btn')}</button></form>` : ''}
    <p class="btn-row center"><a class="btn btn-outline" href="${u('/')}">${t('nav.home')}</a></p></div></section>`;
  return page(ctx, { title: t(`lead.unsub.${key}`), path: `/${lang}/b2b`, body, noindex: true, activeNav: 'b2b' });
}

// ───────────────────────── Area riservata dell'agenzia ─────────────────────────
/** Messaggi che le azioni dell'elenco (rilascia, conferma) possono lasciare al ritorno sulla dashboard. */
const FLASH = ['option-confirmed', 'option-transfer', 'option-released', 'option-expired', 'option-error', 'cancelled', 'cancel-error', 'feed'];
/**
 * Lo stato di una prenotazione a parole (anche per l'esportazione): un'opzione scaduta non è una prenotazione «scaduta»,
 * e una confermata il cui servizio è già finito è «servizio effettuato».
 */
export const bookingStatusText = (t, b, nowMs = Date.now()) => (isDone(b, nowMs) ? t('b2b.bst.done') : b.status === 'expired' && b.option_expires_at ? t('b2b.bst.optionExpired') : t(`b2b.bst.${b.status}`));
/** La classe del riquadro colorato dello stato. */
export const bookingStatusChip = (b, nowMs = Date.now()) => (isDone(b, nowMs) ? 'chip-done' : { confirmed: 'chip-ok', held: 'chip-warn', option: 'chip-warn' }[b.status] ?? 'chip-err');

function statusChip(ctx, b) {
  const { t, lang } = ctx;
  if (b.status === 'option') return html`<span class="chip chip-warn">${t('b2b.bst.option')}</span><small class="muted">${t('partner.optUntil', { when: fmtInstant(Date.parse(b.option_expires_at), lang) })}</small>`;
  return html`<span class="chip ${bookingStatusChip(b)}">${bookingStatusText(t, b)}</span>`;
}

/** Le condizioni dell'account in poche righe (sconto, annullo, pagamento): stesse parole nella pagina dedicata e nel riquadro in alto. */
function termsFacts(ctx, acct) {
  const { t, app } = ctx;
  const tiers = accountTiers(app.cfg, acct);
  return html`<ul class="plain facts-list">
    ${isSimplePolicy(tiers)
      ? html`<li><span class="muted">${t('b2b.cancelPolicy')}</span> <strong>${fmtHours(t, tiers[0].hours)}</strong></li>`
      : html`<li><span class="muted">${t('policy.title')}</span><ul class="plain tier-list">${tierSentencesHours(t, tiers, fmtHours).map((x) => html`<li>${x}</li>`)}</ul></li>`}
    <li><span class="muted">${t('b2b.discount')}</span> <strong>${acct.discount_percent ? `−${acct.discount_percent}%` : t('b2b.baseRate')}</strong></li>
    <li><span class="muted">${t('b2b.payments')}</span> <strong>${acct.allow_invoice ? t('b2b.payInvoiceCard') : t('b2b.payCardOnly')}</strong></li>
    <li><span class="muted">${t('partner.terms.options')}</span> ${optionTerms(ctx, acct)}</li>
    ${periodTerms(ctx, acct)}
  </ul>`;
}

/** I periodi (alta stagione, Carnevale…) in cui le opzioni o il preavviso delle agenzie sono diversi dal solito: da oggi in poi, con le date. */
function periodTerms(ctx, acct) {
  const { t, lang, app } = ctx;
  const today = nowRome().date;
  const cancels = (p) => !!p.cancelB2b && (!hasOwnPolicy(acct) || p.cancelPartners); // l'annullo del periodo vale per questa agenzia
  const list = app.cfg.options.periods.filter((p) => p.to >= today && (p.optionsMode !== 'normal' || p.noticeB2bHours != null || cancels(p)));
  if (!list.length) return '';
  const day = 86_400_000;
  const rules = (p) =>
    [
      p.optionsMode === 'off' ? t('partner.terms.periodOff') : '',
      p.optionsMode === 'short'
        ? t('partner.terms.periodShort', { detail: [p.optionMaxDays != null ? t('partner.terms.periodMax', { days: timeLeft(t, p.optionMaxDays * day) }) : '', p.optionReleaseHours != null ? t('partner.terms.periodRelease', { hours: fmtHours(t, p.optionReleaseHours) }) : ''].filter(Boolean).join(', ') })
        : '',
      p.noticeB2bHours != null ? t('partner.terms.periodNotice', { hours: fmtHours(t, p.noticeB2bHours) }) : '',
      cancels(p) ? t('partner.terms.periodCancel', { tiers: tierSentencesHours(t, p.cancelB2b, fmtHours).join(' ') }) : '',
    ]
      .filter(Boolean)
      .join('; ');
  return html`<li><span class="muted">${t('partner.terms.optPeriods')}</span><ul class="plain tier-list">${list.map((p) => html`<li>${t('partner.terms.period', { name: p.name, dates: `${fmtDate(p.from, lang, 'short')} – ${fmtDate(p.to, lang, 'short')}`, rules: rules(p) })}</li>`)}</ul></li>`;
}

/** Quanto dura un'opzione per questo account: durata fissa o tabella del sito (la stessa che si modifica dal pannello). */
function optionTerms(ctx, acct) {
  const { t, app } = ctx;
  const { options } = app.cfg;
  if (!options.enabled || acct.options_enabled === 0) return html`<strong>${t('partner.terms.optionsOff')}</strong>`;
  const day = 86_400_000;
  const fixed = Number(acct.option_days) > 0 ? Number(acct.option_days) : null;
  const max = maxActiveOptions(options, acct);
  return html`<ul class="plain tier-list">
    ${fixed ? html`<li>${t('partner.terms.optFixed', { days: timeLeft(t, fixed * day) })}</li>` : normalizeOptionTiers(options.tiers).map((x) => html`<li>${t('partner.terms.optTier', { from: timeLeft(t, x.fromDays * day), days: timeLeft(t, x.days * day) })}</li>`)}
    <li>${t('partner.terms.optRelease', { hours: fmtHours(t, options.minReleaseHours) })}</li>
    ${max > 0 ? html`<li>${t('partner.terms.optMax', { n: max })}</li>` : ''}
  </ul>`;
}


const SHORT = (title, n = 14) => (title.length > n ? `${title.slice(0, n - 1).trimEnd()}…` : title);
const EV_CLASS = { confirmed: 'ev-ok', held: 'ev-wait', option: 'ev-opt' };

/** Il calendario del mese dell'agenzia: ogni giorno con le sue pratiche in miniatura; toccando un giorno se ne vede il dettaglio sotto. */
function agencyCalendar(ctx, cal) {
  const { t, lang, u, app } = ctx;
  const { month, prev, next, cells, selected, selectedItems } = cal;
  const today = nowRome().date;
  const base = u('/b2b/bookings');
  const href = (m, d = '') => `${base}?v=cal&m=${m}${d ? `&d=${d}` : ''}`;
  const dows = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(localeOf(lang), { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + i)))); // lunedì…domenica
  const title = (b) => app.content.tour(b.tour_slug)?.i18n[lang].title ?? b.tour_slug;
  const label = (b) => b.client_ref || title(b);
  return html`
<div class="acal-head"><a class="btn btn-sm btn-outline" href="${href(prev)}" aria-label="${t('partner.cal.prev')}">←</a><strong class="acal-title">${fmtMonth(month, lang)}</strong><a class="btn btn-sm btn-outline" href="${href(next)}" aria-label="${t('partner.cal.next')}">→</a>
  ${month !== today.slice(0, 7) || selected !== today ? html`<a class="btn btn-sm btn-outline" href="${href(today.slice(0, 7), today)}">${t('partner.cal.today')}</a>` : html`<span class="btn btn-sm btn-outline is-ghost" aria-hidden="true">${t('partner.cal.today')}</span>`}</div>
<div class="acal" role="grid" aria-label="${t('partner.cal.grid', { month: fmtMonth(month, lang) })}">
  ${dows.map((d) => html`<span class="acal-dow">${d}</span>`)}
  ${cells.map((c) => html`<a class="acal-cell ${c.inMonth ? '' : 'is-other'} ${c.date === today ? 'is-today' : ''} ${c.date === selected ? 'is-selected' : ''} ${c.items.length ? 'has-items' : ''}" href="${href(month, c.date)}#giorno" aria-label="${fmtDate(c.date, lang, 'weekday')}${c.items.length ? `: ${c.items.length}` : ''}">
    <span class="acal-n">${Number(c.date.slice(8))}</span>
    <span class="acal-evs">${c.items.slice(0, 3).map((b) => html`<span class="acal-ev ${EV_CLASS[b.status] ?? 'ev-ok'}" title="${b.start_time} ${label(b)}">${b.start_time} ${SHORT(label(b))}</span>`)}${c.items.length > 3 ? html`<span class="acal-more">+${c.items.length - 3}</span>` : ''}</span>
    ${c.items.length ? html`<span class="acal-count" aria-hidden="true">${c.items.length}</span>` : ''}
  </a>`)}
</div>
<p class="small muted acal-legend"><span class="legend ev-ok"></span> ${t('partner.cal.ok')} · <span class="legend ev-opt"></span> ${t('partner.cal.opt')} · <span class="legend ev-wait"></span> ${t('partner.cal.wait')} · ${t('partner.cal.hint')}.</p>
<section class="agenda-day" id="giorno"><h3>${fmtDate(selected, lang)}${selected === today ? html` <span class="chip chip-accent">${t('partner.cal.today')}</span>` : ''}</h3>
  ${selectedItems.length
    ? html`<div class="card">${selectedItems.map((b) => html`<a class="agenda-item" href="${u(`/b2b/bookings/${b.ref}`)}">
      <span class="agenda-time"><strong>${b.start_time}</strong><small>${b.end_time}</small></span>
      <span class="agenda-main"><strong>${b.client_ref || b.name}</strong><small>${title(b)} · ${partyCompact(partyOfBooking(b))} · ${b.client_ref ? `${b.name} · ` : ''}${b.ref}</small></span>
      <span class="agenda-state">${statusChip(ctx, b)}</span>
    </a>`)}</div>`
    : html`<p class="muted">${t('partner.cal.none')}</p>`}</section>`;
}

/**
 * Il collegamento «Approva con un clic» dell'email che la guida riceve a ogni richiesta: i dati dell'agenzia e il pulsante (solo italiano, come il pannello).
 * state: ask (da approvare) | done (appena approvata) | already | gone (rifiutata o sospesa) | invalid (collegamento sbagliato o scaduto).
 */
export function approvePage(ctx, { account = null, vat = null, state, token = '' }) {
  const { lang, u } = ctx;
  const title = { ask: 'Approvare questa agenzia?', done: 'Agenzia approvata', already: 'Agenzia già approvata', gone: 'Richiesta non più in attesa', invalid: 'Collegamento non valido' }[state];
  const body = html`
<section class="page-head"><div class="wrap narrow"><h1>${title}</h1></div></section>
<section class="section tight"><div class="wrap narrow">
  ${state === 'invalid'
    ? html`<div class="card pad"><p>Il collegamento non è valido o è scaduto (dura 30 giorni). Apri <strong>Clienti › Partner</strong> nel pannello per approvare l’agenzia.</p><p class="btn-row"><a class="btn btn-outline" href="/admin/partners">Apri il pannello</a></p></div>`
    : html`<div class="card pad">
    <dl class="summary-list">
      <div><dt>Agenzia</dt><dd><strong>${account.company}</strong></dd></div>
      <div><dt>Referente</dt><dd>${account.contact_name} · ${account.email}${account.phone ? ` · ${account.phone}` : ''}</dd></div>
      <div><dt>Partita IVA</dt><dd>${account.vat || '—'} · ${vat.label}${vat.name ? ` (registro: ${vat.name})` : ''}${vat.sameName === false ? ' — il nome sembra diverso da quello scritto' : ''}</dd></div>
      <div><dt>Dove</dt><dd>${[account.city, account.country].filter(Boolean).join(' · ')}</dd></div>
      ${account.website ? html`<div><dt>Sito</dt><dd>${account.website}</dd></div>` : ''}
      ${account.message ? html`<div><dt>Messaggio</dt><dd>${account.message}</dd></div>` : ''}
    </dl>
    ${state === 'ask'
      ? html`<form method="post" action="${u(`/b2b/approve/${token}`)}" class="form">
      <label class="check"><input type="checkbox" name="invoice" value="1"> Consenti il pagamento a fattura e bonifico</label>
      <p class="small muted">Di partenza l’agenzia paga solo con la carta: accendilo se la conosci.</p>
      <label class="field"><span class="label">Sconto sulle tariffe (%)</span><input type="number" name="discount" min="0" max="60" step="0.5" value="0" inputmode="decimal"></label>
      <p class="small muted">Approvando, l’agenzia riceve subito l’email e può prenotare.</p>
      <button class="btn btn-gold btn-lg" type="submit">Approva l’agenzia</button>
    </form>`
      : state === 'done'
        ? html`<p class="notice notice-ok" role="status">Fatto: ${account.company} è approvata e le ho scritto. Pagamento a fattura: ${account.allow_invoice ? 'sì' : 'no (solo carta)'} · sconto: ${account.discount_percent || 0}%.</p>`
        : html`<p class="muted">${state === 'already' ? 'Questa agenzia è già stata approvata.' : 'Questa richiesta non è più in attesa (è stata rifiutata o sospesa).'}</p>`}
    <p class="btn-row"><a class="btn btn-outline" href="/admin/partners/${account.id}">Apri la scheda dell’agenzia</a></p>
  </div>`}
</div></section>`;
  return page(ctx, { title, path: `/${lang}/b2b/approve`, body, noindex: true });
}

function pendingPage(ctx, acct) {
  const { t, lang, u, app } = ctx;
  // le tariffe base, in sola lettura: chi aspetta l'approvazione sa già quanto costa (si prenota dopo, con le condizioni che le saranno riservate)
  const rateServices = acct.status === 'pending' ? SERVICES.filter((s) => app.rates.has(s, 'b2b')) : [];
  const fixedTours = acct.status === 'pending' ? app.content.tours.filter((x) => x.active && x.pricing !== 'hourly' && openTo(app.rates.get(), x, 'b2b')) : [];
  const chip = { pending: 'chip-warn', rejected: 'chip-err', suspended: 'chip-err' }[acct.status];
  const body = html`
<section class="page-head"><div class="wrap narrow">
  ${breadcrumbs(ctx, [[t('nav.home'), `/${lang}/`], [t('nav.agencyArea')]])}
  <h1>${acct.company}</h1><p class="muted">${whoOf(ctx).name} · ${whoOf(ctx).email}</p>
</div></section>
<section class="section tight"><div class="wrap narrow">
  <div class="card pad"><h2>${t('b2b.status')}</h2>
    <p><span class="chip ${chip}">${t(`b2b.st.${acct.status}`)}</span></p>
    <p class="muted">${t(`b2b.st.${acct.status}.text`)}</p>
    <div class="btn-row"><a class="btn btn-outline" href="${u('/contact')}">${t('nav.contact')}</a><form method="post" action="${u('/b2b/logout')}"><button class="btn btn-outline" type="submit">${t('b2b.logout')}</button></form></div>
  </div>
</div></section>
${acct.status === 'pending' && (rateServices.length || fixedTours.length)
    ? html`<section class="section tight"><div class="wrap">
  <h2 class="h-sub">${t('b2b.pending.rates')}</h2><p class="muted sub-lead">${t('b2b.pending.ratesLead')}</p>
  ${rateServices.length ? ratesBlock(ctx, { channel: 'b2b', services: rateServices, discountPercent: 0 }) : ''}
  ${fixedTours.length ? html`<h3 class="h-sub spaced">${t('partner.rates.fixed')}</h3>${fixedRatesTable(ctx, acct, fixedTours)}` : ''}
</div></section>`
    : ''}`;
  return page(ctx, { title: t('nav.agencyArea'), path: `/${lang}/b2b/account`, body, noindex: true, activeNav: 'b2b-account' });
}


/**
 * Il tariffario a ore, la prima cosa che vede un'agenzia: per ogni servizio mezza giornata, giornata intera e ora in più,
 * più i supplementi festivi e gli auricolari. Le cifre sono quelle che pagherà lei (con le sue condizioni).
 */
function tariffario(ctx, acct) {
  const { t, u, app } = ctx;
  const services = SERVICES.filter((s) => app.rates.has(s, 'b2b'));
  if (!services.length) return '';
  const cards = services.map((service) => rateCard(ctx, { service, channel: 'b2b', account: acct })).filter((x) => String(x));
  return html`<div class="tariff-head"><div><h2 id="tariffario">${t('partner.tariff.title')}</h2><p class="muted">${t('partner.tariff.lead')}</p></div>
    <a class="small" href="${u('/b2b/rates')}">${t('partner.tariff.all')} →</a></div>
  <div class="rate-grid">${cards}</div>
  <div class="rate-extras">${supplementsBox(ctx, { earpieces: services.includes('guide'), only: ['festivo', 'earpieces'] })}</div>
  ${ratesNotes(ctx, { channel: 'b2b' })}`;
}

/** «Segnala un'agenzia collega»: il messaggio già scritto con il collegamento al modulo di richiesta (WhatsApp, email, copia, menu di condivisione). */
function shareCard(ctx, { url, count }) {
  const { t, app } = ctx;
  const site = app.cfg.site.name;
  const text = t('ref.msg', { site });
  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  const mail = `mailto:?subject=${encodeURIComponent(t('ref.mailSubject', { site }))}&body=${encodeURIComponent(`${text}\n\n${url}`)}`;
  return html`<section class="card pad share-card spaced" id="segnala" data-share data-url="${url}" data-text="${text}" data-title="${t('ref.mailSubject', { site })}" data-copied="${t('ref.copied')}">
  <h2 class="h-sub">${t('ref.title')}</h2>
  <p class="muted">${t('ref.lead', { site })}</p>
  <p class="share-msg">${text} <a href="${url}" rel="noopener">${url}</a></p>
  <div class="btn-row">
    <a class="btn btn-gold" href="${wa}" target="_blank" rel="noopener">${t('ref.whatsapp')}</a>
    <a class="btn btn-outline" href="${mail}">${t('ref.email')}</a>
    <button class="btn btn-outline" type="button" data-share-copy>${t('ref.copy')}</button>
    <button class="btn btn-outline" type="button" data-share-native hidden>${t('ref.native')}</button>
  </div>
  ${count ? html`<p class="small muted">${t('ref.count', { n: count })}</p>` : ''}
</section>`;
}

/**
 * «Da fare»: le cose che aspettano una mossa dell'agenzia (opzioni che scadono, telefono mancante, date liberate, proposte di programma pronte),
 * ognuna con il pulsante che la risolve. Senza nulla da fare il riquadro non c'è.
 * items: vedi partnerTodo.
 */
function todoBox(ctx, items) {
  const { t, lang, u, app } = ctx;
  if (!items?.length) return '';
  const tourTitle = (slug) => app.content.tour(slug)?.i18n[lang]?.title ?? slug;
  const who = (b) => b.client_ref || b.name;
  const row = (title, text, href, cta, gold = false) => html`<li class="ag-todo-item"><span class="ag-todo-text"><strong>${title}</strong><small>${text}</small></span><a class="btn ${gold ? 'btn-gold' : 'btn-outline'} btn-sm" href="${href}">${cta}</a></li>`;
  const rows = items.slice(0, 6).map((x) => {
    if (x.kind === 'option') {
      const b = x.booking;
      return row(t('home.todo.option'), t('home.todo.optionText', { who: who(b), tour: tourTitle(b.tour_slug), date: fmtDate(b.date, lang, 'short'), left: timeLeft(t, Math.max(0, x.untilMs - Date.now())) }), `${x.groupRef ? u(`/b2b/packages/${x.groupRef}`) : u(`/b2b/bookings/${b.ref}`)}#option`, t('home.todo.optionCta'), true);
    }
    if (x.kind === 'phone') {
      const b = x.booking;
      return row(t('home.todo.phone'), t('home.todo.phoneText', { who: who(b), tour: tourTitle(b.tour_slug), date: fmtDate(b.date, lang, 'short') }), `${u(`/b2b/bookings/${b.ref}`)}?open=edit#edit`, t('home.todo.phoneCta'));
    }
    if (x.kind === 'wait') {
      const e = x.entry;
      const tour = app.content.tour(e.tour_slug);
      return row(t('home.todo.wait'), `${tourTitle(e.tour_slug)}, ${fmtDate(e.date, lang, 'short')} · ${t('avail.pax', { n: e.pax })}`, `${u('/book')}?d=${e.date}&pax=${e.pax}&tour=${encodeURIComponent(e.tour_slug)}${e.hours != null && tour?.chooseHours ? `&hours=${e.hours}` : ''}#giorno`, t('wl.book'), true);
    }
    const p = x.program;
    const quote = !!p.quote_series; // il preventivo della guida: PV-…, non «proposta di programma»
    return row(t(quote ? 'home.todo.quote' : 'home.todo.program'), `${p.client_ref ? `${p.client_ref} · ` : ''}${programNo(p)}${p.valid_until ? ` · ${t(quote ? 'pg.q.validUntil' : 'pg.validUntil', { date: fmtDate(p.valid_until, lang, 'date') })}` : ''}`, `/${lang}/programs/${p.ref}?t=${p.token}`, t(quote ? 'home.todo.quoteCta' : 'home.todo.programCta'));
  });
  return html`<section class="card pad ag-todo" aria-labelledby="ag-todo-title"><h2 id="ag-todo-title">${t('home.todo.title')} <span class="chip chip-warn">${items.length}</span></h2><ul class="ag-todo-list">${rows}</ul></section>`;
}

/**
 * Le tre cose che un'agenzia fa qui, una per scheda: prenotare (o opzionare), vedere le prenotazioni, pagare le fatture.
 * Sotto, tre collegamenti piccoli: i preventivi per i suoi clienti, la pagina con team, logo e dati di fatturazione, e la guida.
 * summary: vedi partnerSummary (se manca, le schede mostrano solo i pulsanti).
 */
function homeActions(ctx, summary) {
  const { t, lang, u } = ctx;
  const due = summary?.due;
  const late = !!due?.overdueCount;
  const bookingsLine = summary
    ? html`${summary.upcoming.count ? t('home.bookings.upcoming', { n: summary.upcoming.count }) : t('home.bookings.none')}${summary.options.count ? html`<br>${t('home.bookings.options', { n: summary.options.count })}` : ''}`
    : '';
  const payLine = !summary ? '' : late ? html`<strong class="tone-late">${t('home.pay.overdue', { amount: formatMoney(due.overdueCents, lang) })}</strong>` : due.cents ? html`<strong>${t('home.pay.due', { amount: formatMoney(due.cents, lang) })}</strong>` : html`<span class="muted">${t('home.pay.ok')}</span>`;
  return html`<div class="home-actions">
    <article class="card pad home-card home-card-main"><h2>${t('home.new.title')}</h2><p>${t('home.new.text')}</p><a class="btn btn-gold btn-lg" href="${u('/book')}" data-tour="new">${t('partner.nav.new')}</a></article>
    <article class="card pad home-card"><h2>${t('home.bookings.title')}</h2>${bookingsLine ? html`<p>${bookingsLine}</p>` : ''}<a class="btn btn-outline" href="${u('/b2b/bookings')}">${t('home.bookings.cta')}</a></article>
    <article class="card pad home-card"><h2>${t('home.pay.title')}</h2>${payLine ? html`<p>${payLine}</p>` : ''}<a class="btn ${late ? 'btn-gold' : 'btn-outline'}" href="${u('/b2b/invoices')}">${t('home.pay.cta')}</a></article>
  </div>
  <p class="home-more"><a href="${u('/b2b/quotes')}">${t('quotes.nav')}</a><a href="${u('/b2b/programs')}">${t('pg.agency.listTitle')}</a><a href="${u('/b2b/agency')}">${t('home.agency')}</a><a href="${u('/b2b/help')}">${t('partner.nav.help')}</a></p>`;
}

/**
 * La prima pagina dell'area agenzie: tariffe e condizioni dell'agenzia, con i pulsanti per prenotare e per andare alle prenotazioni.
 * Per un account non ancora approvato mostra la pagina di stato.
 */
export function accountPage(ctx, { acct, flash = '', tutorial = false, share = null, summary = null, todo = [] }) {
  if (acct.status !== 'approved') return pendingPage(ctx, acct);
  const { t, u } = ctx;
  const body = html`
<section class="page-head partner-head"><div class="wrap">
  <div class="account-head">
    <div><p class="eyebrow">${t('nav.agencyArea')}</p><h1>${acct.company}</h1><p class="muted">${whoOf(ctx).name} · ${whoOf(ctx).email}</p></div>
  </div>
</div></section>
<section class="section tight tariff-section" aria-labelledby="tariffario"><div class="wrap">
  ${flash === 'welcome' ? html`<div class="notice notice-ok" role="status">${t('b2b.flash.welcome')}</div>` : ''}
  ${tutorial ? tutorialBanner(ctx) : ''}
  ${whoOf(ctx).owner && billingGaps(acct).length ? html`<div class="notice notice-info" role="note">${t('billing.missing', { list: gapWords(t, acct) })} <a href="${u('/b2b/billing')}">${t('billing.complete')} →</a></div>` : ''}
  ${todoBox(ctx, todo)}
  ${homeActions(ctx, summary)}
  ${tariffario(ctx, acct)}
  <details class="terms-strip card spaced"><summary>${t('partner.terms.title')} <span class="muted">· ${acct.discount_percent ? `−${acct.discount_percent}%` : t('b2b.baseRate')} · ${acct.allow_invoice ? t('b2b.payInvoiceCard') : t('b2b.payCardOnly')}</span></summary>
    ${termsFacts(ctx, acct)}
    <p class="small"><a href="${u('/b2b/rates')}">${t('partner.terms.all')} →</a></p>
  </details>
  ${share ? shareCard(ctx, share) : ''}
</div></section>`;
  return page(ctx, { title: t('partner.nav.home'), path: `/${ctx.lang}/b2b/account`, body: tutorial ? html`${body}${tutorialDialog(ctx, { auto: true, mark: true })}` : body, noindex: true, activeNav: 'b2b-account', area: 'partner', scripts: raw(`${share ? `<script src="/js/share.js?v=${ctx.app.assetVersion}" defer></script>` : ''}${tutorial ? `<script src="/js/tutorial.js?v=${ctx.app.assetVersion}" defer></script>` : ''}`) });
}

/**
 * Le prenotazioni dell'agenzia: riepilogo, ricerca e filtri, elenco con le azioni di ogni giorno (o calendario).
 * list: { rows, counts, total, page, pages, view } · summary: vedi partnerSummary · filters: vedi parseFilters.
 */
export function bookingsPage(ctx, { acct, team = false, filters, list, summary, flash = '', mode = 'list', calendar = null, feedUrl = '' }) {
  const { t, lang, u, app } = ctx;
  const { content } = app;
  const base = u('/b2b/bookings');
  const searching = hasSearch(filters);
  // link che conservano ricerca e date e cambiano solo ciò che serve (scheda, pagina)
  const qs = (over = {}) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: filters.q, from: filters.from, to: filters.to, bfrom: filters.bfrom, bto: filters.bto, mine: filters.mine ? '1' : '', view: filters.view, ...over })) if (v) p.set(k, String(v));
    return p.toString() ? `?${p}` : '';
  };
  const detail = (b) => u(`/b2b/bookings/${b.ref}`);
  const flashKey = FLASH.includes(flash) ? `booking.flash.${flash}` : '';
  const month = fmtMonth(summary.month.month, lang);

  const kpi = (href, label, value, note, tone = '') => html`<a class="kpi ${tone}" href="${href}"><span class="kpi-l">${label}</span><strong class="kpi-n">${value}</strong><span class="kpi-s">${note}</span></a>`;
  const optionsSoon = summary.options.nextMs != null && summary.options.nextMs - Date.now() < 48 * 3600_000;

  const body = html`
<section class="page-head partner-head"><div class="wrap">
  <div class="account-head">
    <div><p class="eyebrow">${acct.company}</p><h1>${t('partner.nav.bookings')}</h1></div>
    <div class="btn-row"><a class="btn btn-gold btn-lg" href="${u('/book')}">${t('partner.nav.new')}</a></div>
  </div>
</div></section>
<section class="section tight"><div class="wrap">
  ${flashKey ? html`<div class="notice notice-${/error|expired|locked/.test(flash) ? 'err' : 'ok'}" role="status">${t(flashKey)}</div>` : ''}

  <div class="kpis">
    ${kpi(`${base}?view=upcoming`, t('partner.kpi.upcoming'), summary.upcoming.count, t('partner.kpi.pax', { n: summary.upcoming.pax }))}
    ${kpi(`${base}?view=options`, t('partner.kpi.options'), summary.options.count, summary.options.nextMs ? t('partner.kpi.optNext', { when: fmtInstant(summary.options.nextMs, lang) }) : t('partner.kpi.optNone'), optionsSoon ? 'kpi-warn' : '')}
    ${kpi(`${base}?view=all&from=${summary.month.month}-01&to=${summary.month.month}-${String(daysInMonth(summary.month.month)).padStart(2, '0')}`, t('partner.kpi.month', { month }), summary.month.count, formatMoney(summary.month.cents, lang))}
    ${kpi(`${u('/b2b/invoices')}`, t('partner.kpi.due'), formatMoney(summary.due.cents, lang), summary.due.overdueCount ? t('partner.kpi.dueOverdue', { amount: formatMoney(summary.due.overdueCents, lang) }) : summary.due.cents ? t('partner.kpi.dueNote') : t('partner.kpi.dueNone'), summary.due.overdueCount ? 'kpi-due kpi-warn' : summary.due.cents ? 'kpi-due' : '')}
  </div>


  <div class="agenda-head spaced"><h2 class="h-sub">${t('b2b.myBookings')}</h2>
    <nav class="tabs view-tabs" aria-label="${t('partner.view.aria')}"><a href="${base}?v=list" ${mode === 'list' ? raw('aria-current="page"') : ''}>${t('partner.view.list')}</a><a href="${base}?v=cal" ${mode === 'cal' ? raw('aria-current="page"') : ''}>${t('partner.view.cal')}</a></nav></div>
  ${mode === 'cal' && calendar
    ? agencyCalendar(ctx, calendar)
    : html`
  <div class="tabs-bar">
    <div class="tabs" role="tablist" aria-label="${t('b2b.myBookings')}">
      ${PARTNER_VIEWS.map((v) => html`<a class="tab" role="tab" href="${base}${qs({ view: v, page: '' })}" aria-selected="${v === filters.view ? 'true' : 'false'}" ${v === filters.view ? raw('aria-current="page"') : ''}>${t(`partner.tab.${v}`)} <span class="tab-n">${list.counts[v]}</span></a>`)}
    </div>
    ${list.total ? html`<span class="tabs-export small"><a href="${u('/b2b/bookings.xlsx')}${qs({ page: '' })}">${t('partner.exportXlsx')}</a> · <a href="${u('/b2b/bookings.csv')}${qs({ page: '' })}">${t('partner.export')}</a></span>` : ''}
  </div>

  <form class="filters" method="get" action="${base}">
    ${filters.explicit ? html`<input type="hidden" name="view" value="${filters.view}">` : ''}
    ${filters.mine ? html`<input type="hidden" name="mine" value="1">` : ''}
    <label class="field filters-q"><span class="sr-only">${t('partner.search.label')}</span><input type="search" name="q" value="${filters.q}" maxlength="80" placeholder="${t('partner.search.ph')}" autocomplete="off"></label>
    <button class="btn btn-dark" type="submit">${t('partner.search.btn')}</button>
    <details class="filters-more" ${filters.from || filters.to || filters.bfrom || filters.bto ? raw('open') : ''}><summary>${t('partner.filter.dates')}</summary>
      <div class="filters-dates">
        <label class="field"><span class="label">${t('partner.filter.depFrom')}</span><input type="date" name="from" value="${filters.from}"></label>
        <label class="field"><span class="label">${t('partner.filter.depTo')}</span><input type="date" name="to" value="${filters.to}"></label>
        <label class="field"><span class="label">${t('partner.filter.bookFrom')}</span><input type="date" name="bfrom" value="${filters.bfrom}"></label>
        <label class="field"><span class="label">${t('partner.filter.bookTo')}</span><input type="date" name="bto" value="${filters.bto}"></label>
      </div>
    </details>
    ${searching || team ? html`<p class="filters-links small">${team ? html`<a href="${base}${qs({ mine: filters.mine ? '' : '1', page: '' })}">${filters.mine ? t('partner.filter.team') : t('partner.filter.mine')}</a>` : ''}${searching && team ? ' · ' : ''}${searching ? html`<a href="${base}?view=${filters.view}">${t('partner.filter.clear')}</a>` : ''}</p>` : ''}
  </form>

  ${list.rows.length
    ? html`<div class="table-wrap card"><table class="table table-stack partner-table"><thead><tr>
        <th>${t('partner.col.file')}</th><th>${t('s.service')}</th><th>${t('s.date')}</th><th class="num">${t('s.guests')}</th><th>${t('b2b.state')}</th><th class="num">${t('s.total')}</th><th><span class="sr-only">${t('partner.col.actions')}</span></th></tr></thead><tbody>
      ${list.rows.map((b) => {
        const tour = content.tour(b.tour_slug);
        return html`<tr class="pb-${b.status}">
          <td data-label="${t('partner.col.file')}"><a class="pb-title" href="${detail(b)}">${b.client_ref || b.name}</a><small class="muted">${b.client_ref ? `${b.name} · ` : ''}${b.ref}${b.group_ref ? html` · <a href="${u(`/b2b/packages/${b.group_ref}`)}">${t('pkg.chip', { ref: b.group_ref })}</a>` : ''}</small>${team && b.booked_by_name ? html`<small class="muted">${t('partner.by', { name: b.booked_by_name })}</small>` : ''}</td>
          <td data-label="${t('s.service')}">${tour?.i18n[lang].title ?? b.tour_slug}<small class="muted">${b.start_time}–${b.end_time}</small></td>
          <td data-label="${t('s.date')}"><strong>${fmtDate(b.date, lang, 'short')}</strong><small class="muted">${t('partner.bookedOn', { date: fmtDate(nowRome(Date.parse(b.created_at)).date, lang, 'short') })}</small></td>
          <td class="num" data-label="${t('s.guests')}">${partyCompact(partyOfBooking(b))}</td>
          <td data-label="${t('b2b.state')}">${statusChip(ctx, b)}</td>
          <td class="num" data-label="${t('s.total')}">${formatMoney(b.total_cents, lang, b.currency)}</td>
          <td class="pb-actions"><div class="pb-actions-in">
            ${b.status === 'option' ? html`<a class="btn btn-gold btn-sm" href="${detail(b)}#option">${t('partner.act.confirm')}</a>` : html`<a class="btn btn-outline btn-sm" href="${detail(b)}">${t('partner.act.open')}</a>`}
            ${b.status === 'confirmed' ? html`<a class="btn btn-outline btn-sm" href="${detail(b)}/voucher.pdf" target="_blank" rel="noopener">${t('partner.act.voucher')}</a>` : ''}
            ${b.invoice ? html`<a class="btn btn-outline btn-sm" href="${u(`/b2b/invoices/${b.invoice.id}/pdf`)}" target="_blank" rel="noopener">${t('partner.act.invoice', { n: b.invoice.number })}</a>` : ''}
            ${b.status === 'confirmed' || b.status === 'cancelled' || b.status === 'expired' ? html`<a class="btn-text" href="${rebookHref(ctx, b)}">${t('partner.act.again')}</a>` : ''}
            ${b.status === 'option'
              ? html`<form method="post" action="${u(`/booking/${b.ref}/option/release`)}" data-confirm="${t('booking.optionReleaseAsk')}"><input type="hidden" name="t" value="${b.token}"><input type="hidden" name="next" value="${base}"><button class="btn btn-link-danger btn-sm" type="submit">${t('partner.act.release')}</button></form>`
              : ''}
          </div></td></tr>`;
      })}
    </tbody></table></div>
    ${list.pages > 1
      ? html`<nav class="pager" aria-label="${t('partner.page.aria')}">
        ${list.page > 1 ? html`<a class="btn btn-outline btn-sm" href="${base}${qs({ page: list.page - 1 })}">‹ ${t('partner.page.prev')}</a>` : html`<span></span>`}
        <span class="muted small">${t('partner.page.of', { n: list.page, total: list.pages })}</span>
        ${list.page < list.pages ? html`<a class="btn btn-outline btn-sm" href="${base}${qs({ page: list.page + 1 })}">${t('partner.page.next')} ›</a>` : html`<span></span>`}
      </nav>`
      : ''}`
    : html`<div class="card pad center empty-state">
        <p>${searching ? t('partner.results.none') : list.counts.all ? t('partner.results.noneHere') : t('partner.results.empty')}</p>
        <p class="btn-row center">${searching ? html`<a class="btn btn-outline" href="${base}?view=${filters.view}">${t('partner.filter.clear')}</a>` : html`<a class="btn btn-gold" href="${u('/book')}">${t('partner.nav.new')}</a>`}</p>
      </div>`}`}
  ${feedUrl ? html`<div class="card pad spaced" id="calendario-telefono">
    <h2 class="h-sub">${t('feed.title')}</h2>
    <p class="small">${t('feed.text')}</p>
    <p class="copy-line"><input class="copy-field" id="feed-url" readonly value="${feedUrl}" data-select-all aria-label="${t('feed.title')}"><button type="button" class="btn btn-outline btn-sm" data-copy="#feed-url" data-copied="${t('invpay.copied')}">${t('invpay.copy')}</button></p>
    <p class="small muted">${t('feed.how')}</p>
    <p class="small muted">${t('feed.privacy')}</p>
    <form method="post" action="${u('/b2b/calendar/rotate')}" data-confirm="${t('feed.rotateAsk')}"><button class="btn btn-link-danger" type="submit">${t('feed.rotate')}</button></form>
  </div>` : ''}
</div></section>`;
  return page(ctx, { title: t('partner.nav.bookings'), path: `/${lang}/b2b/bookings`, body, noindex: true, activeNav: 'b2b-bookings', area: 'partner' });
}

/** Tariffe e condizioni dell'account: solo ciò che vale per l'agenzia (mai i prezzi al pubblico). */
export function ratesPage(ctx, { acct }) {
  const { t, lang, u, app } = ctx;
  const rateServices = SERVICES.filter((s) => app.rates.has(s, 'b2b'));
  const fixedTours = app.content.tours.filter((x) => x.active && x.pricing !== 'hourly' && openTo(app.rates.get(), x, 'b2b'));
  const canQuote = hasHourlyProducts(ctx, 'b2b');
  const body = html`
<section class="page-head"><div class="wrap">
  ${breadcrumbs(ctx, [homeCrumb(ctx), [t('partner.nav.rates')]])}
  <div class="account-head"><div><h1>${t('partner.rates.title')}</h1><p class="lead">${t('partner.rates.lead')}</p></div>
    <div class="btn-row"><a class="btn btn-gold" href="${u('/book')}">${t('partner.nav.new')}</a>${canQuote ? html`<a class="btn btn-outline" href="${u('/hourly')}">${t('b2b.ratesCta')}</a>` : ''}</div></div>
</div></section>
<section class="section tight"><div class="wrap">
  <div class="card pad"><h2>${t('partner.terms.title')}</h2>${termsFacts(ctx, acct)}</div>
  ${rateServices.length
    ? html`<h2 class="h-sub spaced">${t('hourly.ratesYours')}</h2><p class="muted sub-lead">${t('b2b.ratesPartnerLead')}</p>
    ${ratesBlock(ctx, { channel: 'b2b', services: rateServices, discountPercent: partnerTerms(acct) })}`
    : ''}
  ${fixedTours.length ? html`<h2 class="h-sub spaced">${t('partner.rates.fixed')}</h2>${fixedRatesTable(ctx, acct, fixedTours)}` : ''}
</div></section>`;
  return page(ctx, { title: t('partner.nav.rates'), path: `/${lang}/b2b/rates`, body, noindex: true, activeNav: 'b2b-rates', area: 'partner' });
}

/** I tour a prezzo fisso con il prezzo che paga l'agenzia (nelle sue condizioni: per chi è in attesa, quelle base). */
function fixedRatesTable(ctx, acct, tours) {
  const { t, lang } = ctx;
  return html`<div class="table-wrap card"><table class="table"><thead><tr><th>${t('s.service')}</th><th class="num">${t('b2b.yours')}</th></tr></thead><tbody>
      ${tours.map((x) => html`<tr><td>${x.i18n[lang].title}<br><small class="muted">${fmtDuration(x.durationMin, lang)} · ${x.model === 'person' ? t('price.perPerson') : t('price.perGroup')}</small></td><td class="num"><strong>${formatMoney(unitPriceFor(x, 'b2b', acct), lang)}</strong></td></tr>`)}
    </tbody></table></div>`;
}

/** Fatture e note di credito emesse all'agenzia, con la copia in PDF, lo stato del pagamento e come pagare. */
export function invoicesPage(ctx, { acct, invoices, due, flash = '' }) {
  const { t, lang, u, app } = ctx;
  const today = nowRome().date;
  const states = new Map(invoices.map((i) => [i.id, payState(i, today)]));
  const late = [...states.values()].filter((x) => x.state === 'overdue');
  const lateByCard = invoices.filter((i) => states.get(i.id).state === 'overdue' && app.invoices.canPayByCard(i)); // quelle che il pagamento unico può saldare
  const body = html`
<section class="page-head"><div class="wrap">
  ${breadcrumbs(ctx, [homeCrumb(ctx), [t('partner.nav.invoices')]])}
  <div class="account-head"><div><h1>${t('partner.inv.title')}</h1><p class="lead">${t('partner.inv.lead')}</p></div>
    <div class="btn-row"><a class="btn btn-outline" href="${u('/b2b/statement')}">${t('stmt.title')}</a></div></div>
</div></section>
<section class="section tight"><div class="wrap">
  ${['paid', 'canceled', 'nothing'].includes(flash) ? html`<div class="notice notice-${flash === 'paid' ? 'ok' : 'info'}" role="status">${t(`partner.inv.flash.${flash}`)}</div>` : ''}
  ${late.length
    ? html`<div class="notice notice-err overdue-note" role="alert"><p>${t(lateByCard.length ? (lateByCard.length > 1 ? 'partner.inv.overdueCardAll' : 'partner.inv.overdueCard') : 'partner.inv.overdue', { n: late.length, amount: formatMoney(late.reduce((a, x) => a + x.dueCents, 0), lang) })}</p>
      ${lateByCard.length > 1 ? html`<form method="post" action="${u('/b2b/invoices/pay-all')}"><button class="btn btn-gold" type="submit">${t('partner.inv.payAll')} · ${formatMoney(lateByCard.reduce((a, i) => a + states.get(i.id).dueCents, 0), lang)}</button></form>` : ''}</div>`
    : ''}
  ${due.cents ? html`<div class="notice notice-info" role="note">${t('partner.inv.due', { amount: formatMoney(due.cents, lang) })}</div>` : ''}
  ${invoices.length
    ? html`<div class="table-wrap card"><table class="table table-stack partner-table"><thead><tr><th>${t('partner.inv.number')}</th><th>${t('s.date')}</th><th>${t('partner.inv.type')}</th><th>${t('partner.inv.payment')}</th><th class="num">${t('s.total')}</th><th><span class="sr-only">PDF</span></th></tr></thead><tbody>
      ${invoices.map((i) => {
        const st = states.get(i.id);
        const pending = st.state === 'open' || st.state === 'overdue';
        return html`<tr>
        <td data-label="${t('partner.inv.number')}"><strong>${i.number}</strong></td>
        <td data-label="${t('s.date')}">${fmtDate(i.issue_date, lang, 'short')}</td>
        <td data-label="${t('partner.inv.type')}">${i.doc_type === 'TD04' ? t('partner.inv.td04') : t('partner.inv.td01')}</td>
        <td data-label="${t('partner.inv.payment')}">${i.doc_type === 'TD04' ? '—' : html`<span class="chip ${{ paid: 'chip-ok', settled: 'chip-ok', credited: '', open: 'chip-warn', overdue: 'chip-err' }[st.state]}">${stateText(t, lang, i, st)}</span>${pending && st.dueCents !== i.total_cents ? html`<small class="muted">${t('invpay.toPay')}: ${formatMoney(st.dueCents, lang, i.currency)}</small>` : ''}`}</td>
        <td class="num" data-label="${t('s.total')}">${formatMoney(i.total_cents, lang, i.currency)}</td>
        <td class="pb-actions"><div class="pb-actions-in">${pending && i.pay_ref
          ? (app.invoices.canPayByCard(i)
            ? html`<a class="btn ${st.state === 'overdue' ? 'btn-gold' : 'btn-outline'} btn-sm" href="/pay/resume/${i.pay_ref}?t=${i.pay_token}&amp;lang=${lang}">${t('partner.inv.payNow')}</a><a class="btn-text" href="/${lang}/invoices/${i.pay_ref}?t=${i.pay_token}">${t('partner.inv.transfer')}</a>`
            : html`<a class="btn btn-outline btn-sm" href="/${lang}/invoices/${i.pay_ref}?t=${i.pay_token}">${t('partner.inv.howToPay')}</a>`)
          : ''}<a class="btn btn-outline btn-sm" href="${u(`/b2b/invoices/${i.id}/pdf`)}" target="_blank" rel="noopener">${t('partner.inv.pdf')}</a></div></td></tr>`;
      })}
    </tbody></table></div>`
    : html`<div class="card pad center empty-state"><p>${t('partner.inv.none')}</p></div>`}
  <p class="small muted">${acct.allow_invoice ? t('partner.inv.howInvoice') : t('partner.inv.howCard')}</p>
</div></section>`;
  return page(ctx, { title: t('partner.nav.invoices'), path: `/${lang}/b2b/invoices`, body, noindex: true, activeNav: 'b2b-invoices', area: 'partner' });
}
