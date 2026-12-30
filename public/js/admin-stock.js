// «Cerca immagini libere»: cerca negli archivi (la ricerca la fa il server), scarica l'immagine scelta, la ridimensiona
// nel browser (JPEG, 1600 px e 640 px, come ogni foto caricata) e la aggiunge alla libreria con il suo credito.
(function () {
  function bitmapOf(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob).catch(function () { return viaImage(blob); });
    return viaImage(blob);
  }
  function viaImage(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Immagine non leggibile.')); };
      img.src = url;
    });
  }
  function render(src, maxSide, quality) {
    var w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight, k = Math.min(1, maxSide / Math.max(w0, h0));
    var w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k)), c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(src, 0, 0, w, h);
    var url = c.toDataURL('image/jpeg', quality);
    while (url.length * 0.75 > 3.6e6 && quality > 0.5) { quality -= 0.1; url = c.toDataURL('image/jpeg', quality); }
    return { url: url, w: w, h: h };
  }
  function fetchBlob(urls, i) {
    return fetch('/admin/media/stock/img?big=1&u=' + encodeURIComponent(urls[i]), { credentials: 'same-origin' }).then(function (res) {
      if (res.ok) return res.blob();
      if (i + 1 < urls.length) return fetchBlob(urls, i + 1); // l'originale è troppo pesante: si prova la copia più piccola
      return res.text().then(function (t) { throw new Error(t || 'Immagine non disponibile.'); });
    });
  }
  function add(item) {
    return fetchBlob(item.fulls, 0).then(bitmapOf).then(function (bmp) {
      var large = render(bmp, 1600, 0.85), small = render(bmp, 640, 0.8);
      return fetch('/admin/media', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ large: large.url, small: small.url, width: large.w, height: large.h, credit: item.credit, creditUrl: item.creditUrl || '', creditRequired: !!item.cite }),
      }).then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error(j.error || 'Caricamento non riuscito.'); return j; }); });
    });
  }

  document.querySelectorAll('[data-stock]').forEach(function (box) {
    var src = box.querySelector('[data-stock-src]'), q = box.querySelector('[data-stock-q]');
    var go = box.querySelector('[data-stock-go]'), more = box.querySelector('[data-stock-more]');
    var status = box.querySelector('[data-stock-status]'), results = box.querySelector('[data-stock-results]');
    var page = 0, busy = false;

    function show(items) {
      items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'stock-item'; b.title = it.credit;
        var img = document.createElement('img');
        var thumbUrl = '/admin/media/stock/img?u=' + encodeURIComponent(it.thumb);
        img.addEventListener('error', function () { // anteprima non arrivata: si legge il motivo e lo si mostra una volta sola
          if (status.dataset.thumbErr) return;
          status.dataset.thumbErr = '1';
          fetch(thumbUrl, { credentials: 'same-origin' }).then(function (r) { return r.ok ? 'Anteprima non caricata.' : r.text(); })
            .then(function (t) { status.textContent = 'Alcune anteprime non si caricano: ' + t; });
        });
        img.src = thumbUrl; img.alt = ''; img.loading = 'lazy';
        var cap = document.createElement('span'); cap.className = 'small';
        cap.textContent = (it.title || 'Senza titolo') + ' · ' + it.license; // sempre come testo: i dati arrivano da altri siti
        b.appendChild(img); b.appendChild(cap);
        b.addEventListener('click', function () { choose(it, b); });
        results.appendChild(b);
      });
    }
    function search(next) {
      if (busy) return;
      var text = q.value.trim();
      if (text.length < 2) { status.textContent = 'Scrivi almeno due lettere da cercare.'; return; }
      busy = true; delete status.dataset.thumbErr; if (!next) { page = 0; results.textContent = ''; } more.hidden = true;
      status.textContent = 'Cerco…';
      fetch('/admin/media/stock/search?src=' + encodeURIComponent(src.value) + '&q=' + encodeURIComponent(text) + '&page=' + page, { credentials: 'same-origin' })
        .then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error(j.error || 'Ricerca non riuscita.'); return j; }); })
        .then(function (j) {
          show(j.items);
          status.textContent = results.children.length ? 'Scegli l’immagine da aggiungere alla libreria.' : 'Nessun risultato: prova altre parole (in inglese ne trovi di più su Wikimedia).';
          more.hidden = !(j.more && j.items.length); page += 1;
        })
        .catch(function (e) { status.textContent = e.message; })
        .then(function () { busy = false; });
    }
    function choose(it, btn) {
      if (busy) return;
      busy = true; btn.disabled = true;
      status.textContent = 'Aggiungo l’immagine…';
      add(it).then(function (j) {
        status.textContent = 'Aggiunta alla libreria, con il credito.';
        var picker = box.closest('[data-media-picker]'), dialog = box.closest('dialog');
        if (dialog) dialog.dispatchEvent(new CustomEvent('stock-added', { detail: j }));
        else if (picker) picker.dispatchEvent(new CustomEvent('media-added', { detail: j }));
        else location.href = '/admin/media?ok=stock';
      }).catch(function (e) { status.textContent = e.message; btn.disabled = false; })
        .then(function () { busy = false; });
    }
    go.addEventListener('click', function () { search(false); });
    more.addEventListener('click', function () { search(true); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(false); } }); // dentro un modulo: Invio non lo invia
  });
})();
