// Agenda › Programmi › Preventivo per un'agenzia: la richiesta arrivata per email diventa un PDF con il dettaglio dei costi.
import { html, raw } from '../html.js';
import { LANGS, LANG_META } from '../langs.js';
import { HOUR_STEP, MAX_HOURS, SERVICES } from '../rates.js';
import { MAX_EXTRAS, MAX_ROWS, quoteNo } from '../guideQuote.js';
import { formatMoney } from '../util.js';
import { adminLayout } from './admin.js';

const SERVICE_NAME = { guide: 'Guida', assistant: 'Assistente in loco', leader: 'Tour leader', meetgreet: 'Meet & greet' };
const eur = (c) => formatMoney(c, 'it');
const sel = (c) => (c ? raw('selected') : '');
const HOURS = Array.from({ length: MAX_HOURS / HOUR_STEP }, (_, i) => (i + 1) * HOUR_STEP);
const hoursText = (h) => String(h).replace('.', ',');

/**
 * @param {object} o agencies (elenco), values (i campi del modulo già puliti), computed (risultato di computeQuote o null), errors, rowsShown
 */
export function guideQuotePage(ctx, { agencies, values, computed = null, errors = [], blocked = null, published = null, accepted = null, conflicts = {} }) {
  const v = values;
  const rows = Array.from({ length: MAX_ROWS }, (_, i) => v.rows[i] ?? { date: '', start: '', service: 'guide', hours: '', desc: '', price: '' });
  const extras = Array.from({ length: MAX_EXTRAS }, (_, i) => v.extras[i] ?? { desc: '', price: '' });
  const shown = Math.max(3, v.rows.length + (computed ? 1 : 0));
  const result = (i) => computed?.rows.find((r) => r.no === i + 1 && r.ok);
  const body = html`
<p class="back-link"><a href="/admin/programs">← Programmi</a></p>
<p class="muted">Una richiesta arrivata per email: scegli i servizi, il sito calcola il prezzo dal tuo listino agenzie (festivi, notturno e auricolari compresi) e scarichi il PDF con il dettaglio dei costi, da allegare alla tua risposta. Non invia nulla e non salva nulla.</p>
${errors.length ? html`<div class="notice notice-error" role="alert"><ul class="plain">${errors.map((e) => html`<li>${e}</li>`)}</ul></div>` : ''}
${Object.keys(conflicts).length ? html`<div class="notice notice-err" role="alert"><strong>Attenzione: alcune ore sono già occupate nella tua agenda.</strong><ul class="plain">${Object.entries(conflicts).map(([no, list]) => html`<li>Riga ${no}: ${list.join('; ')}</li>`)}</ul></div>` : ''}
${accepted ? html`<div class="notice notice-ok" role="status">Preventivo accettato: ${accepted.created.length ? html`${accepted.group ? html`creato il pacchetto <strong>${accepted.group.ref}</strong> con ${accepted.created.length} servizi` : 'creata 1 prenotazione'} per l’agenzia (${accepted.created.map((b) => html`<a href="/admin/bookings/${b.id}">${b.ref}</a>`).reduce((a, x) => (a === null ? x : html`${a}, ${x}`), null)})` : 'le prenotazioni c’erano già'}, confermate e visibili nella sua area. Valgono le condizioni di annullo di sempre.</div>` : ''}
${published ? html`<div class="notice ${published.kept ? 'notice-err' : 'notice-ok'}" role="status">${published.kept ? html`La proposta ${published.ref} è già stata ${published.status === 'declined' ? 'rifiutata' : published.status === 'closed' ? 'chiusa' : 'accettata'} da ${published.company}: non l’ho modificata.` : html`<a href="/admin/programs/${published.id}">Proposta ${published.ref}</a> visibile a ${published.company} nella sua area partner, tra le cose da fare, con i pulsanti per accettarla o rifiutarla. ${published.mailed ? html`<strong>Le ho mandato l’email</strong> con il link per rispondere.` : published.alreadyMailed ? html`L’avevo già avvisata per email: non la rimando.` : published.mailFailed ? html`<strong>L’email non è partita</strong> (controlla le impostazioni SMTP): avvisala tu o riprova dalla pagina della proposta.` : html`Non le ho mandato nessuna email (puoi farlo dalla pagina della proposta o con la spunta «Avvisa l’agenzia»).`} Due giorni prima della scadenza le arriva un promemoria, se era stata avvisata.`}</div>` : ''}
${blocked ? html`<div class="notice ${blocked.over ? 'notice-err' : 'notice-ok'}" role="status">${blocked.days} ${blocked.days === 1 ? 'servizio bloccato' : 'servizi bloccati'} nelle tue disponibilità${blocked.until ? ` fino al ${blocked.until.split('-').reverse().join('/')}: dopo quella data si liberano da soli` : ''} (in Agenda ${blocked.hold ? 'li vedi nel programma' : 'li trovi come «Preventivo»'}).${blocked.over ? ' Attenzione: in alcuni di questi orari hai già prenotazioni.' : ''}</div>` : ''}
<form method="post" action="/admin/quote" class="card pad form" data-quote-form>
  <input type="hidden" name="blockSeries" data-series value="${v.blockSeries ?? ''}">
  <h2>A chi</h2>
  ${quoteNo(v.blockSeries) ? html`<p class="small muted">Preventivo n. <strong>${quoteNo(v.blockSeries)}</strong> (generato dal sito: compare nel PDF e nelle prenotazioni)</p>` : ''}
  <div class="form-grid">
    <label class="field"><span class="label">Azienda cliente <em>(agenzia registrata come partner: usa le sue tariffe)</em></span><select name="agency" data-agency><option value="">— nessuna —</option>${agencies.map((a) => html`<option value="${a.id}" data-company="${a.company}" data-contact="${a.contact_name ?? ''}" data-lang="${a.lang ?? ''}" ${sel(String(v.agency ?? '') === String(a.id))}>${a.company}${a.discount_percent > 0 || a.has_own_rates ? ' · tariffe dedicate' : ''}</option>`)}</select></label>
    <label class="field"><span class="label">Intestato a</span><input name="name" maxlength="160" value="${v.name}" placeholder="Nome dell’agenzia o del cliente"></label>
    <label class="field"><span class="label">Referente</span><input name="contact" maxlength="120" value="${v.contact}"></label>
    <label class="field"><span class="label">Lingua del PDF</span><select name="lang">${LANGS.map((l) => html`<option value="${l}" ${sel(v.lang === l)}>${LANG_META[l].name}</option>`)}</select></label>
    <label class="field"><span class="label">Persone <em>(servono per gli auricolari)</em></span><input name="pax" inputmode="numeric" maxlength="3" value="${v.pax || ''}"></label>
    <label class="field"><span class="label">Valido fino al</span><input type="date" name="validUntil" value="${v.validUntil}"></label>
    <label class="field"><span class="label">Riferimento pratica dell’agenzia <em>(facoltativo, lo scrive lei: il numero del preventivo e quello della prenotazione li genera il sito)</em></span><input name="clientRef" maxlength="120" value="${v.clientRef}"></label>
  </div>
  <h2>Servizi</h2>
  <p class="small muted">Ogni riga è un servizio. L’<strong>orario di inizio</strong> serve solo per il supplemento notturno. Con un <strong>prezzo concordato</strong> il listino non si usa per quella riga.</p>
  <label class="check"><input type="checkbox" name="waiveAll" value="1" data-waive-all ${v.waiveAll ? raw('checked') : ''}> <span><strong>Abbuona tutti i sovrapprezzi</strong> (festivo e notturno) <em class="muted">— per esempio in un programma di più giorni. Puoi anche abbuonare una singola voce nella riga.</em></span></label>
  ${rows.map((r, i) => html`<div class="card pad quote-row" data-row="${i}" data-waive="${(r.waive ?? []).join(',')}" ${i >= shown ? raw('data-extra hidden') : ''}>
    <div class="form-grid">
      <label class="field"><span class="label">Data</span><input type="date" name="r_date" value="${r.date}"></label>
      <label class="field"><span class="label">Inizio</span><input type="time" name="r_start" value="${r.start}"></label>
      <label class="field"><span class="label">Servizio</span><select name="r_service">${SERVICES.map((s) => html`<option value="${s}" ${sel(r.service === s)}>${SERVICE_NAME[s]}</option>`)}</select></label>
      <label class="field"><span class="label">Ore</span><select name="r_hours"><option value="">—</option>${HOURS.map((h) => html`<option value="${hoursText(h)}" ${sel(hoursText(h) === String(r.hours).replace('.', ','))}>${hoursText(h)}</option>`)}</select></label>
      <label class="field field-wide"><span class="label">Descrizione <em>(compare nel PDF)</em></span><input name="r_desc" maxlength="300" value="${r.desc}"></label>
      <label class="field"><span class="label">Prezzo concordato (€) <em>(facoltativo)</em></span><input name="r_price" inputmode="decimal" value="${r.price}"></label>
    </div>
    <p class="btn-row"><button class="btn btn-link-danger btn-sm" type="button" data-remove-row>Rimuovi questo servizio</button></p>
    <div class="quote-live" data-live aria-live="polite">${conflicts[i + 1] ? html`<p class="small field-error">⚠ Già occupato: ${conflicts[i + 1].join('; ')}</p>` : ''}${result(i) ? html`<p class="small"><strong>${eur(result(i).totalCents)}</strong>${result(i).lines.length > 1 ? html` · ${result(i).lines.map((l) => `${l.label}: ${l.waived ? 'abbuonato' : eur(l.cents)}`).join(' · ')}` : ''}${result(i).listCents != null && result(i).listCents !== result(i).totalCents ? html` <span class="muted">(da listino: ${eur(result(i).listCents)})</span>` : ''}</p>` : ''}</div>
  </div>`)}
  <p class="btn-row"><button class="btn btn-outline btn-sm" type="button" data-add-row hidden>+ Aggiungi un servizio</button></p>
  <h2>Altre voci <em class="muted small">(facoltative: un importo qualsiasi, per esempio auricolari o biglietti)</em></h2>
  <div class="form-grid">${extras.map((x) => html`<label class="field field-wide"><span class="label">Descrizione</span><input name="x_desc" maxlength="200" value="${x.desc}"></label><label class="field"><span class="label">Importo (€)</span><input name="x_price" inputmode="decimal" value="${x.price}"></label>`)}</div>
  <label class="field"><span class="label">Note nel PDF <em>(cosa non è incluso, condizioni… «{data}» diventa la data di «Valido fino al»)</em></span><textarea name="notes" rows="4" maxlength="1500">${v.notesRaw ?? v.notes}</textarea></label>
  <label class="check"><input type="checkbox" name="publish" value="1" ${v.publish ? raw('checked') : ''}> <span><strong>Mostra il preventivo all’agenzia come proposta</strong> <em class="muted">— serve l’azienda cliente scelta tra i partner e la data «Valido fino al». Diventa una <em>proposta di programma</em>: l’agenzia la trova tra le cose da fare nella sua area, con il dettaglio dei costi, e può accettarla o rifiutarla. Rifacendo il preventivo si aggiorna; togliendo la spunta sparisce (se non ha già risposto).</em></span></label>
  <label class="check"><input type="checkbox" name="notifyAgency" value="1" ${v.notifyAgency ? raw('checked') : ''}> <span><strong>Avvisa l’agenzia per email</strong> <em class="muted">— le arriva la proposta con il link per accettarla o rifiutarla (una sola volta, anche se rifai il preventivo). Se l’hai avvisata, <strong>due giorni prima della scadenza</strong> le arriva anche un promemoria. Funziona con la spunta qui sopra.</em></span></label>
  <label class="check"><input type="checkbox" name="block" value="1" ${v.block ? raw('checked') : ''}> <span><strong>Blocca queste ore nelle mie disponibilità</strong> <em class="muted">— ogni servizio occupa il suo orario (dall’inizio per la durata), oppure tutto il giorno se non scrivi l’orario. <strong>Il blocco finisce alla data «Valido fino al»</strong>: dopo, le ore si liberano da sole (se l’agenzia accetta, restano sue). Vale quando premi «Calcola» o «Scarica il PDF»; rifacendo si aggiorna, togliendo la spunta si toglie.</em></span></label>
  <div class="card pad quote-total"><span class="label">Totale</span> <strong class="num" data-total>${computed ? eur(computed.totalCents) : '—'}</strong></div>
  <div class="btn-row"><button class="btn btn-outline" type="submit" name="action" value="calc">Calcola</button><button class="btn btn-gold" type="submit" name="action" value="pdf">Scarica il PDF</button></div>
  <div class="card pad">
    <p class="small muted"><strong>L’agenzia ha accettato il preventivo</strong> (al telefono, per email…)? Ogni servizio diventa una <strong>prenotazione dell’agenzia</strong>, confermata, con il prezzo del preventivo e le <strong>condizioni di annullo di sempre</strong>; la trova nella sua area, in Prenotazioni. Serve l’azienda cliente e l’orario di inizio di ogni riga. Le «altre voci» si sommano alla prima prenotazione. Il blocco delle ore e la proposta all’agenzia, se c’erano, non servono più e si tolgono.</p>
    <label class="check"><input type="checkbox" name="sendMail" value="1"> Manda all’agenzia la conferma per email</label>
    <button class="btn btn-outline" type="submit" name="action" value="accept" data-confirm-button="Segnare il preventivo come accettato e creare le prenotazioni dell’agenzia?">Segna come accettato → crea le prenotazioni</button>
  </div>
</form>`;
  return adminLayout(ctx, { title: 'Preventivo per un’agenzia', active: '/admin/programs', body, scripts: `<script src="/js/admin-quote.js?v=${ctx.app.assetVersion}" defer></script>` });
}
