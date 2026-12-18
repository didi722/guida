// Nuovo programma: cercare l'azienda cliente nell'elenco e riempire i dati del suo referente.
(function () {
  var form = document.querySelector('[data-program-form]');
  if (!form) return;
  var select = form.querySelector('[data-agency]');
  var search = form.querySelector('[data-agency-search]');
  if (!select) return;
  function fill() {
    var o = select.options[select.selectedIndex];
    if (!o || !o.value) return;
    [['name', 'name'], ['email', 'email'], ['lang', 'lang']].forEach(function (pair) {
      var el = form.querySelector('[name="' + pair[0] + '"]');
      if (el && o.getAttribute('data-' + pair[1])) el.value = o.getAttribute('data-' + pair[1]);
    });
    var company = form.querySelector('[name="company"]');
    if (company) company.value = o.getAttribute('data-company') || '';
    var channel = form.querySelector('[name="channel"]');
    if (channel) channel.value = 'b2b';
  }
  select.addEventListener('change', fill);
  if (search) search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase();
    Array.prototype.forEach.call(select.options, function (o) {
      if (!o.value) { o.hidden = false; return; }
      o.hidden = q !== '' && o.text.toLowerCase().indexOf(q) === -1;
    });
    var shown = Array.prototype.filter.call(select.options, function (o) { return o.value && !o.hidden; });
    if (q && shown.length === 1) { select.value = shown[0].value; fill(); }
  });
})();

(function () {
  var form = document.getElementById('proposal-form');
  if (!form) return;
  var box = form.querySelector('[data-prows]');
  var addBtn = form.querySelector('[data-add-row]');
  var sum = form.querySelector('[data-sum]');

  function toCents(v) {
    var n = parseFloat(String(v).trim().replace(',', '.'));
    return isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
  }
  function recalc() {
    var total = 0;
    form.querySelectorAll('input[name="d_price"]').forEach(function (i) { total += toCents(i.value); });
    if (sum) sum.textContent = (total / 100).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
  }
  function numberRows() {
    box.querySelectorAll('.prow').forEach(function (row, i) { var n = row.querySelector('.prow-n'); if (n) n.textContent = String(i + 1); });
  }
  function nextDay(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + 1));
    return d.toISOString().slice(0, 10);
  }

  form.addEventListener('input', function (e) { if (e.target && e.target.name === 'd_price') recalc(); });
  recalc();

  if (addBtn && box) {
    addBtn.hidden = false;
    addBtn.addEventListener('click', function () {
      var rows = box.querySelectorAll('.prow');
      var last = rows[rows.length - 1];
      var copy = last.cloneNode(true);
      // il selettore di date (datepicker.js) si rimette da solo sui campi nuovi: dalla copia si toglie quello della riga di partenza
      copy.querySelectorAll('.dp').forEach(function (wrap) {
        var n = wrap.querySelector('input');
        n.classList.remove('dp-native');
        n.removeAttribute('data-dp-ready');
        n.removeAttribute('aria-hidden');
        n.removeAttribute('tabindex');
        wrap.replaceWith(n);
      });
      copy.querySelectorAll('input, textarea').forEach(function (el) {
        if (el.name === 'd_date') el.value = nextDay(last.querySelector('[name="d_date"]').value);
        else if (el.name === 'd_start' || el.name === 'd_end') el.value = last.querySelector('[name="' + el.name + '"]').value;
        else el.value = '';
      });
      var flag = copy.querySelector('.prow-flag');
      if (flag) flag.remove();
      box.appendChild(copy);
      numberRows();
      var title = copy.querySelector('[name="d_title"]');
      if (title) title.focus();
    });
  }
})();
