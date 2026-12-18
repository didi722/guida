// Preventivo per un'agenzia: dati dell'azienda scelta e righe in più su richiesta.
(function () {
  var form = document.querySelector('[data-quote-form]');
  if (!form) return;
  var select = form.querySelector('[data-agency]');
  if (select) select.addEventListener('change', function () {
    var o = select.options[select.selectedIndex];
    if (!o || !o.value) return;
    var name = form.querySelector('[name="name"]');
    var contact = form.querySelector('[name="contact"]');
    var lang = form.querySelector('[name="lang"]');
    if (name) name.value = o.getAttribute('data-company') || '';
    if (contact && o.getAttribute('data-contact')) contact.value = o.getAttribute('data-contact');
    if (lang && o.getAttribute('data-lang')) lang.value = o.getAttribute('data-lang');
  });
  var addBtn = form.querySelector('[data-add-row]');
  var hiddenRows = form.querySelectorAll('[data-extra]');
  if (addBtn && hiddenRows.length) {
    addBtn.hidden = false;
    addBtn.addEventListener('click', function () {
      var next = form.querySelector('[data-extra][hidden]');
      if (next) next.hidden = false;
      if (!form.querySelector('[data-extra][hidden]')) addBtn.hidden = true;
    });
  }
})();

// Il prezzo di ogni riga mentre la si scrive, con le voci (festivo, notturno, auricolari) e la possibilità di abbuonarle.
(function () {
  var form = document.querySelector('[data-quote-form]');
  if (!form || !window.fetch) return;
  var fmt = function (c) { return (c / 100).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }); };
  var waiveAll = form.querySelector('[data-waive-all]');
  var totalEl = form.querySelector('[data-total]');
  var rows = Array.prototype.slice.call(form.querySelectorAll('[data-row]'));
  var timers = {};
  var SURCH = ['festivo', 'superfestivo', 'night'];

  function val(row, name) { var el = row.querySelector('[name="' + name + '"]'); return el ? el.value : ''; }
  function waivedOf(row) { return (row.getAttribute('data-waive') || '').split(',').filter(Boolean); }
  function extrasCents() {
    var sum = 0;
    form.querySelectorAll('[name="x_price"]').forEach(function (i) {
      var n = parseFloat(String(i.value).trim().replace(',', '.'));
      if (isFinite(n) && n > 0) sum += Math.round(n * 100);
    });
    return sum;
  }
  function recomputeTotal() {
    if (!totalEl) return;
    var sum = extrasCents();
    var any = false;
    rows.forEach(function (row) { if (row._cents != null) { sum += row._cents; any = true; } });
    totalEl.textContent = any || sum ? fmt(sum) : '—';
  }
  function render(row, data) {
    var box = row.querySelector('[data-live]');
    if (!box) return;
    box.innerHTML = '';
    row._cents = null;
    if (!data || !data.ok) {
      if (data && data.error) { var e = document.createElement('p'); e.className = 'small field-error'; e.textContent = data.error; box.appendChild(e); }
      recomputeTotal();
      return;
    }
    var waived = waivedOf(row);
    var total = 0;
    var list = document.createElement('div');
    list.className = 'quote-lines';
    data.lines.forEach(function (l) {
      var line = document.createElement('label');
      line.className = 'quote-line small';
      var isWaived = l.waived || waived.indexOf(l.key) >= 0;
      if (l.waivable) {
        var cb = document.createElement('input');
        cb.type = 'checkbox'; cb.name = 'w_' + row.getAttribute('data-row'); cb.value = l.key; cb.checked = isWaived;
        cb.setAttribute('aria-label', 'Abbuona: ' + l.label);
        cb.addEventListener('change', function () {
          var set = waivedOf(row).filter(function (k) { return k !== l.key; });
          if (cb.checked) set.push(l.key);
          row.setAttribute('data-waive', set.join(','));
          if (waiveAll) waiveAll.checked = false;
          refresh(row);
        });
        line.appendChild(cb);
      }
      var name = document.createElement('span');
      name.textContent = ' ' + l.label + (l.waivable && !isWaived ? ' · spunta per abbuonare' : '');
      var amount = document.createElement('strong');
      amount.className = 'num';
      amount.textContent = ' ' + (isWaived ? 'abbuonato' : fmt(l.cents));
      if (isWaived) { name.style.textDecoration = 'line-through'; amount.className += ' muted'; } else total += l.cents;
      line.appendChild(name); line.appendChild(amount);
      list.appendChild(line);
    });
    box.appendChild(list);
    if (data.conflicts && data.conflicts.length) {
      var w = document.createElement('p'); w.className = 'small field-error'; w.textContent = '⚠ Già occupato in agenda: ' + data.conflicts.join('; '); box.appendChild(w);
    }
    var sum = document.createElement('p');
    sum.className = 'small';
    var strong = document.createElement('strong');
    strong.textContent = 'Questa riga: ' + fmt(total);
    sum.appendChild(strong);
    if (data.listCents != null && data.listCents !== total) {
      var m = document.createElement('span'); m.className = 'muted'; m.textContent = ' (da listino: ' + fmt(data.listCents) + ')'; sum.appendChild(m);
    }
    box.appendChild(sum);
    row._cents = total;
    recomputeTotal();
  }
  function refresh(row) {
    var date = val(row, 'r_date'); var hours = val(row, 'r_hours');
    if (!date || !hours) { render(row, null); return; }
    var body = new URLSearchParams();
    body.set('date', date); body.set('start', val(row, 'r_start')); body.set('service', val(row, 'r_service')); body.set('hours', hours); body.set('price', val(row, 'r_price'));
    body.set('series', (form.querySelector('[data-series]') || {}).value || '');
    body.set('pax', (form.querySelector('[name="pax"]') || {}).value || '');
    body.set('agency', (form.querySelector('[name="agency"]') || {}).value || '');
    // il calcolo parte sempre senza abbuoni: le voci abbuonate si segnano qui e si tolgono dal totale
    waivedOf(row).forEach(function (k) { body.append('w', k); });
    if (waiveAll && waiveAll.checked) body.set('waiveAll', '1');
    fetch('/admin/quote/row', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: body.toString(), credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (d) { render(row, d); })
      .catch(function () { render(row, null); });
  }
  function later(row) { clearTimeout(timers[row.getAttribute('data-row')]); timers[row.getAttribute('data-row')] = setTimeout(function () { refresh(row); }, 250); }

  rows.forEach(function (row) {
    row.addEventListener('input', function (e) { if (e.target && /^r_/.test(e.target.name || '') && e.target.name !== 'r_desc') later(row); });
    row.addEventListener('change', function (e) { if (e.target && /^r_/.test(e.target.name || '') && e.target.name !== 'r_desc') later(row); });
    refresh(row);
  });
  ['pax', 'agency'].forEach(function (n) {
    var el = form.querySelector('[name="' + n + '"]');
    if (el) { el.addEventListener('input', function () { rows.forEach(later); }); el.addEventListener('change', function () { rows.forEach(later); }); }
  });
  form.querySelectorAll('[name="x_price"]').forEach(function (i) { i.addEventListener('input', recomputeTotal); });
  form.addEventListener('quote-cleared', recomputeTotal);
  if (waiveAll) waiveAll.addEventListener('change', function () {
    rows.forEach(function (row) {
      var set = waivedOf(row).filter(function (k) { return SURCH.indexOf(k) < 0; });
      if (waiveAll.checked) set = set.concat(SURCH);
      row.setAttribute('data-waive', set.join(','));
      refresh(row);
    });
  });
})();

// Rimuovere un servizio: la riga si svuota e sparisce (si può riaggiungere con «Aggiungi un servizio»); l'ultima rimasta si svuota soltanto.
(function () {
  var form = document.querySelector('[data-quote-form]');
  if (!form) return;
  form.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-remove-row]');
    if (!btn) return;
    var row = btn.closest('[data-row]');
    if (!row) return;
    row.querySelectorAll('input[type="date"], input[type="time"], input[type="text"], input:not([type])').forEach(function (i) { i.value = ''; });
    row.querySelectorAll('select').forEach(function (sel) { sel.selectedIndex = 0; });
    row.setAttribute('data-waive', '');
    var live = row.querySelector('[data-live]');
    if (live) live.innerHTML = '';
    row._cents = null;
    row.dispatchEvent(new CustomEvent('quote-cleared', { bubbles: true }));
    var visible = form.querySelectorAll('[data-row]:not([hidden])');
    if (visible.length > 1) {
      row.setAttribute('data-extra', '');
      row.hidden = true;
      var add = form.querySelector('[data-add-row]');
      if (add) add.hidden = false;
    }
  });
  // «Segna come accettato»: chiede conferma prima di creare le prenotazioni
  form.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-confirm-button]');
    if (b && !window.confirm(b.getAttribute('data-confirm-button'))) e.preventDefault();
  });
  var target = document.querySelector('#creato') || document.querySelector('#riepilogo');
  if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center' });
  // dopo «Crea preventivo» il PDF si scarica da solo
  var auto = document.querySelector('[data-auto-download]');
  if (auto) setTimeout(function () { auto.click(); }, 150);
  // se cambi qualcosa dopo il riepilogo, «Crea preventivo» sparisce: va rivisto
  var create = form.querySelector('[data-create]');
  if (create) {
    var hideCreate = function (e) { if (e.target && e.target.closest && e.target.closest('.quote-accept')) return; create.hidden = true; var s = form.querySelector('#riepilogo'); if (s) s.style.opacity = '.55'; };
    form.addEventListener('input', hideCreate);
    form.addEventListener('change', hideCreate);
    form.addEventListener('quote-cleared', hideCreate);
  }
  // il calendario di un servizio nuovo si apre nel mese del servizio precedente (di partenza quello del primo)
  function setStarts() {
    var last = '';
    form.querySelectorAll('[data-row]').forEach(function (row) {
      var d = row.querySelector('input[name="r_date"]');
      if (!d) return;
      if (d.value) last = d.value; else if (last) d.setAttribute('data-start', last); else d.removeAttribute('data-start');
    });
  }
  setStarts();
  form.addEventListener('change', setStarts);
})();
