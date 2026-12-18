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
