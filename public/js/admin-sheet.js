// Editor delle schede PDF: una pagina in formato presentazione da riempire (testi e immagini), con le stesse posizioni del PDF (server/pdf-sheet.js).
(function () {
  var root = document.querySelector('.sheet-app');
  var dataEl = document.getElementById('sheet-data');
  if (!root || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var cur = 0, dirty = false, picking = null;
  var $ = function (s) { return root.querySelector(s); };
  var slide = $('[data-slide]'), list = $('[data-pages]'), statusEl = $('[data-status]'), warnEl = $('[data-warnings]');
  var titleIn = $('[data-sheet-title]'), langSel = $('[data-sheet-lang]'), layoutSel = $('[data-layout]');
  var picker = $('[data-picker]'), grid = $('[data-picker-grid]'), pickStatus = $('[data-picker-status]');

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    return e;
  }
  function place(e, box) { e.style.left = box[0] + '%'; e.style.top = box[1] + '%'; e.style.width = box[2] + '%'; e.style.height = box[3] + '%'; }
  function markDirty() { dirty = true; statusEl.textContent = 'Modifiche non salvate.'; }
  function newPage(layout) {
    var spec = D.layouts[layout], p = { layout: layout, title: '', images: [] };
    spec.fields.forEach(function (f) { if (f !== 'title') p[f] = ''; });
    for (var i = 0; i < spec.images; i++) p.images.push(null);
    return p;
  }
  function fitImages(p) {
    var n = D.layouts[p.layout].images;
    while (p.images.length < n) p.images.push(null);
    p.images.length = n;
  }
  var PLACE = {
    title: 'Titolo della pagina', subtitle: 'Una riga che racconta il tour', text: 'Scrivi qui. Elenchi: una riga per voce, con «- » all’inizio.',
    head1: 'Titolo colonna', head2: 'Titolo colonna', text2: 'Scrivi qui. Elenchi: una riga per voce, con «- » all’inizio.',
  };

  function renderList() {
    list.innerHTML = '';
    D.pages.forEach(function (p, i) {
      var li = el('li');
      var b = el('button', 'sheet-thumb' + (i === cur ? ' is-current' : ''), { type: 'button' });
      b.appendChild(el('span', 'sheet-thumb-n', { text: String(i + 1) }));
      var t = el('span', 'sheet-thumb-t');
      t.appendChild(el('strong', '', { text: p.title || '(senza titolo)' }));
      t.appendChild(el('small', 'muted', { text: D.layouts[p.layout].label }));
      b.appendChild(t);
      b.addEventListener('click', function () { cur = i; render(); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function renderSlide() {
    var p = D.pages[cur], spec = D.layouts[p.layout];
    slide.innerHTML = '';
    slide.className = 'sheet-slide layout-' + p.layout;
    var hd = el('div', 'sheet-hd'); hd.style.height = D.header + '%';
    hd.appendChild(el('strong', 'sheet-hd-name', { text: D.brand.name }));
    hd.appendChild(el('small', 'sheet-hd-tag', { text: (D.brand.tagline[D.lang] || D.brand.tagline.it || '').toUpperCase() }));
    hd.appendChild(el('span', 'sheet-hd-contact', { text: D.brand.contact.join('\n') }));
    slide.appendChild(hd);
    var boxes = spec.boxes;
    spec.fields.forEach(function (f) {
      var multi = f === 'text' || f === 'text2' || f === 'subtitle' || (f === 'title' && p.layout === 'cover');
      var e = el(multi ? 'textarea' : 'input', 'sheet-f sheet-f-' + f + (p.layout === 'cover' && f === 'title' ? ' is-cover' : ''), { placeholder: PLACE[f] || '', 'aria-label': PLACE[f] || f });
      if (!multi) e.setAttribute('maxlength', f === 'title' ? '120' : '80');
      else e.setAttribute('maxlength', f === 'subtitle' ? '200' : '3000');
      e.value = p[f] || '';
      place(e, boxes[f]);
      e.addEventListener('input', function () { p[f] = e.value; markDirty(); if (f === 'title') renderListSoft(); });
      slide.appendChild(e);
    });
    if (p.layout !== 'cover') { var rule = el('div', 'sheet-rule'); rule.style.top = ((boxes.title[1] + boxes.title[3]) + 0.2) + '%'; rule.style.left = boxes.title[0] + '%'; slide.appendChild(rule); }
    (boxes.images || []).forEach(function (box, k) {
      var b = el('button', 'sheet-img', { type: 'button', 'aria-label': 'Scegli un’immagine' });
      place(b, box);
      var name = p.images[k];
      if (name) { var m = D.media.filter(function (x) { return x.name === name; })[0]; b.style.backgroundImage = 'url(/media/' + (m ? m.small : name) + ')'; b.classList.add('has-img'); }
      b.appendChild(el('span', 'sheet-img-hint', { text: name ? 'Cambia immagine' : '+ Immagine' }));
      b.addEventListener('click', function () { openPicker(k); });
      slide.appendChild(b);
    });
    var ft = el('div', 'sheet-ft'); ft.style.height = D.footer + '%';
    ft.appendChild(el('span', '', { text: D.brand.line }));
    ft.appendChild(el('span', '', { text: (cur + 1) + ' / ' + D.pages.length }));
    slide.appendChild(ft);
    layoutSel.value = p.layout;
  }
  function renderListSoft() {
    var b = list.querySelectorAll('.sheet-thumb')[cur];
    if (b) b.querySelector('strong').textContent = D.pages[cur].title || '(senza titolo)';
  }
  function render() { renderList(); renderSlide(); }

  // ───── immagini ─────
  function renderGrid(selected) {
    grid.innerHTML = '';
    D.media.forEach(function (m) {
      var b = el('button', 'media-choice' + (m.name === selected ? ' is-selected' : ''), { type: 'button' });
      var img = el('img', '', { src: '/media/' + m.small, alt: '', loading: 'lazy' });
      b.appendChild(img);
      b.addEventListener('click', function () { choose(m.name); });
      grid.appendChild(b);
    });
    if (!D.media.length) grid.appendChild(el('p', 'muted', { text: 'Non hai ancora caricato foto: usa il pulsante qui sotto.' }));
  }
  function openPicker(k) { picking = k; pickStatus.textContent = ''; renderGrid(D.pages[cur].images[k]); picker.showModal ? picker.showModal() : picker.setAttribute('open', ''); }
  function closePicker() { picker.close ? picker.close() : picker.removeAttribute('open'); picking = null; }
  function choose(name) { if (picking == null) return; D.pages[cur].images[picking] = name; markDirty(); closePicker(); renderSlide(); }
  picker.addEventListener('stock-added', function (e) {
    var j = e.detail;
    if (!D.media.some(function (m) { return m.name === j.name; })) D.media.unshift({ name: j.name, small: j.small });
    choose(j.name);
  });
  $('[data-picker-none]').addEventListener('click', function () { choose(null); });
  $('[data-picker-close]').addEventListener('click', closePicker);

  function loadBitmap(file) {
    if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(function () { return viaImage(file); });
    return viaImage(file);
  }
  function viaImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Il file non è un’immagine leggibile.')); };
      img.src = url;
    });
  }
  function render1(src, maxSide, quality) {
    var w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight, k = Math.min(1, maxSide / Math.max(w0, h0));
    var w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k)), c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(src, 0, 0, w, h);
    var url = c.toDataURL('image/jpeg', quality);
    while (url.length * 0.75 > 3.6e6 && quality > 0.5) { quality -= 0.1; url = c.toDataURL('image/jpeg', quality); }
    return { url: url, w: w, h: h };
  }
  $('[data-picker-file]').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    pickStatus.textContent = 'Carico…';
    loadBitmap(file).then(function (bmp) {
      var large = render1(bmp, 1600, 0.85), small = render1(bmp, 640, 0.8);
      return fetch('/admin/media', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ large: large.url, small: small.url, width: large.w, height: large.h }) })
        .then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error(j.error || 'Caricamento non riuscito.'); return j; }); });
    }).then(function (j) {
      if (!D.media.some(function (m) { return m.name === j.name; })) D.media.unshift({ name: j.name, small: j.small });
      ev.target.value = '';
      choose(j.name);
    }).catch(function (e) { pickStatus.textContent = e.message; ev.target.value = ''; });
  });

  // ───── grassetto e corsivo: si racchiude il testo scelto tra asterischi ─────
  var lastField = null;
  slide.addEventListener('focusin', function (e) { if (e.target.tagName === 'TEXTAREA') lastField = e.target; });
  root.querySelectorAll('[data-fmt]').forEach(function (b) {
    b.addEventListener('mousedown', function (e) { e.preventDefault(); }); // non fa perdere la selezione
    b.addEventListener('click', function () {
      var t = lastField && document.body.contains(lastField) ? lastField : null;
      if (!t) { statusEl.textContent = 'Clicca prima nella casella di testo, poi seleziona le parole.'; return; }
      var m = b.getAttribute('data-fmt'), a = t.selectionStart, z = t.selectionEnd, v = t.value, sel = v.slice(a, z);
      if (/\s$|^\s/.test(sel)) { var lead = sel.length - sel.trimStart().length, trail = sel.length - sel.trimEnd().length; a += lead; z -= trail; sel = v.slice(a, z); }
      t.value = v.slice(0, a) + m + sel + m + v.slice(z);
      var pos = sel ? z + 2 * m.length : a + m.length;
      t.focus(); t.setSelectionRange(sel ? a + m.length : pos, sel ? z + m.length : pos);
      t.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });

  // ───── pagine ─────
  $('[data-add]').addEventListener('click', function () {
    if (D.pages.length >= D.maxPages) { statusEl.textContent = 'Il massimo è ' + D.maxPages + ' pagine.'; return; }
    D.pages.splice(cur + 1, 0, newPage($('[data-add-layout]').value)); cur += 1; markDirty(); render();
  });
  layoutSel.addEventListener('change', function () { var p = D.pages[cur]; p.layout = layoutSel.value; fitImages(p); D.layouts[p.layout].fields.forEach(function (f) { if (p[f] == null) p[f] = ''; }); markDirty(); render(); });
  $('[data-up]').addEventListener('click', function () { if (cur > 0) { D.pages.splice(cur - 1, 0, D.pages.splice(cur, 1)[0]); cur -= 1; markDirty(); render(); } });
  $('[data-down]').addEventListener('click', function () { if (cur < D.pages.length - 1) { D.pages.splice(cur + 1, 0, D.pages.splice(cur, 1)[0]); cur += 1; markDirty(); render(); } });
  $('[data-dup]').addEventListener('click', function () {
    if (D.pages.length >= D.maxPages) return;
    D.pages.splice(cur + 1, 0, JSON.parse(JSON.stringify(D.pages[cur]))); cur += 1; markDirty(); render();
  });
  $('[data-del]').addEventListener('click', function () {
    if (D.pages.length < 2) { statusEl.textContent = 'Deve restare almeno una pagina.'; return; }
    if (!window.confirm('Eliminare questa pagina?')) return;
    D.pages.splice(cur, 1); cur = Math.min(cur, D.pages.length - 1); markDirty(); render();
  });
  titleIn.addEventListener('input', function () { D.title = titleIn.value; markDirty(); });
  langSel.addEventListener('change', function () { D.lang = langSel.value; markDirty(); renderSlide(); });

  // ───── salvataggio e PDF ─────
  function showWarnings(list) {
    warnEl.innerHTML = '';
    if (!list || !list.length) { warnEl.hidden = true; return; }
    var ul = el('ul', 'plain');
    list.forEach(function (w) { ul.appendChild(el('li', '', { text: w })); });
    warnEl.appendChild(el('strong', '', { text: 'Nel PDF:' }));
    warnEl.appendChild(ul);
    warnEl.hidden = false;
  }
  function save() {
    statusEl.textContent = 'Salvo…';
    return fetch('/admin/sheets/' + D.id, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: D.title, lang: D.lang, pages: D.pages }) })
      .then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error('Salvataggio non riuscito.'); return j; }); })
      .then(function (j) { dirty = false; var d = new Date(); statusEl.textContent = 'Salvato alle ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '.'; showWarnings(j.warnings); return j; })
      .catch(function (e) { statusEl.textContent = e.message; throw e; });
  }
  $('[data-save]').addEventListener('click', function () { save().catch(function () {}); });
  $('[data-preview]').addEventListener('click', function () {
    var w = window.open('', '_blank');
    save().then(function () { var u = '/admin/sheets/' + D.id + '.pdf?inline=1&t=' + Date.now(); if (w) w.location = u; else location.href = u; }).catch(function () { if (w) w.close(); });
  });
  $('[data-download]').addEventListener('click', function () { save().then(function () { location.href = '/admin/sheets/' + D.id + '.pdf'; }).catch(function () {}); });
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save().catch(function () {}); } });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  titleIn.value = D.title; langSel.value = D.lang;
  render();
})();
