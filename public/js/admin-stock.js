// «Cerca immagini libere»: la ricerca parte dal browser (gli archivi trattano da robot le richieste di un server), l'immagine
// scelta si scarica, si ridimensiona qui (JPEG, 1600 px e 640 px, come ogni foto caricata) e si aggiunge alla libreria
// con il suo credito. Archivi: Wikimedia Commons, The Met, Art Institute of Chicago (nessuna chiave).
(function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var short = function (t, n) { return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
  /* i dati di Commons sono HTML scritto da altri: se ne legge solo il testo, senza eseguire né caricare niente */
  var plain = function (h) { return new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); };
  var PD = /public domain|^pd\b|cc0|pubblico dominio/i;

  // Agli archivi non si dice da quale pagina arriva la richiesta (Referer): non serve a loro e il server delle immagini di Wikimedia
  // è il più schizzinoso. Se una regola di sicurezza del sito blocca qualcosa, lo si ricorda per dirlo a chi usa il pannello.
  var blocked = '';
  document.addEventListener('securitypolicyviolation', function (e) { blocked = e.blockedURI + ' (' + e.effectiveDirective + ')'; });
  var why = function (msg) { return blocked ? msg + ' Bloccato dalle regole di sicurezza del sito: ' + blocked : msg; };
  var fetchOpts = { referrerPolicy: 'no-referrer' };

  function json(u) {
    return fetch(u, fetchOpts).then(function (r) {
      if (r.status === 429) throw new Error('L’archivio ha chiesto di rallentare: riprova fra qualche minuto.');
      if (!r.ok) throw new Error('L’archivio ha risposto con un errore (' + r.status + ').');
      return r.json();
    }, function () { throw new Error('Non riesco a contattare l’archivio: controlla la connessione e riprova.'); });
  }
  function blobOf(u) {
    blocked = '';
    return fetch(u, fetchOpts).then(function (r) {
      if (!r.ok) throw new Error('Immagine non disponibile (' + r.status + ').');
      return r.blob();
    }, function () { throw new Error(why('Non riesco a scaricare l’immagine.')); });
  }
  var item = function (o) { o.credit = [o.title && '«' + o.title + '»', o.author, o.site, o.license].filter(Boolean).join(', '); return o; };

  // ─ archivi: ognuno restituisce { items: [{ thumb, fulls: [url…], title, author, license, cite, credit, creditUrl }], more }
  function commonsUrl(p) {
    var q = { action: 'query', format: 'json', origin: '*', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'ObjectName|Artist|LicenseShortName' };
    for (var k in p) q[k] = p[k];
    return 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams(q);
  }
  function commons(q, page, again) {
    return json(commonsUrl({ generator: 'search', gsrnamespace: 6, gsrsearch: 'filetype:bitmap ' + q, gsrlimit: 12, gsroffset: page * 12, iiurlwidth: 330 })).then(function (d) {
      if (d.error) {
        // la ricerca di Wikimedia a volte è sovraccarica: un secondo tentativo dopo qualche istante di solito basta
        if (!again && /busy|ratelimit/i.test(d.error.code)) return wait(2500).then(function () { return commons(q, page, true); });
        throw new Error(/busy/i.test(d.error.code) ? 'Wikimedia è molto occupato in questo momento: riprova fra qualche secondo.' : 'Wikimedia non ha accettato la ricerca (' + d.error.code + ').');
      }
      var items = Object.values((d.query && d.query.pages) || {}).sort(function (a, b) { return a.index - b.index; }).reduce(function (out, p) {
        var i = p.imageinfo && p.imageinfo[0];
        if (!i || !i.thumburl) return out;
        var m = i.extmetadata || {}, license = plain(m.LicenseShortName && m.LicenseShortName.value) || 'licenza sulla pagina';
        out.push(item({
          thumb: i.thumburl, site: 'Wikimedia Commons', license: license,
          title: short(plain(m.ObjectName && m.ObjectName.value) || p.title.replace(/^File:|\.\w+$/g, ''), 90),
          author: short(plain(m.Artist && m.Artist.value), 60),
          cite: !PD.test(license),
          // la copia da 1280 px basta per il sito ed è molto più leggera dell'originale; se l'originale è più piccolo si usa quello
          fulls: [i.width > 1280 ? i.thumburl.replace('/330px-', '/1280px-') : i.url],
          creditUrl: 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')).replace(/%3A/g, ':')
        }));
        return out;
      }, []);
      return { items: items, more: !!d.continue };
    });
  }

  var MET = 'https://collectionapi.metmuseum.org/public/collection/';
  // solo il secondo dominio delle immagini del Met si può scaricare dal browser
  var metOpen = function (u) { return u.replace('//images.metmuseum.org/', '//images2.metmuseum.org/'); };
  function met(q, page) {
    return json(MET + 'v1.1/search?' + new URLSearchParams({ q: q, hasImages: true, isPublicDomain: true, limit: 12, offset: page * 12 })).then(function (s) {
      return Promise.all((s.objectIDs || []).map(function (id) { return json(MET + 'v1/objects/' + id).catch(function () { return null; }); })).then(function (all) {
        var items = all.filter(function (o) { return o && o.isPublicDomain && o.primaryImageSmall; }).map(function (o) {
          return item({
            thumb: o.primaryImageSmall, site: 'The Met', license: 'CC0', cite: false,
            title: short(o.title || '', 90), author: short(o.artistDisplayName || '', 60),
            fulls: [o.primaryImage, o.primaryImageSmall].filter(Boolean).map(metOpen), creditUrl: o.objectURL || ''
          });
        });
        return { items: items, more: (page + 1) * 12 < (s.total || 0) };
      });
    });
  }

  function artic(q, page) {
    return json('https://api.artic.edu/api/v1/artworks/search?' + new URLSearchParams({ q: q, 'query[term][is_public_domain]': true, limit: 20, page: page + 1, fields: 'id,title,image_id,artist_title' })).then(function (d) {
      var items = d.data.filter(function (o) { return o.image_id; }).map(function (o) {
        var at = function (w) { return 'https://www.artic.edu/iiif/2/' + o.image_id + '/full/' + w + ',/0/default.jpg'; };
        return item({
          thumb: at(200), site: 'Art Institute of Chicago', license: 'CC0', cite: false,
          title: short(o.title || '', 90), author: short(o.artist_title || '', 60),
          fulls: [at(1686), at(843)], // se l'originale è più piccolo di 1686 px il sito rifiuta: si scende di misura
          creditUrl: 'https://www.artic.edu/artworks/' + o.id
        });
      });
      return { items: items, more: d.pagination.current_page < d.pagination.total_pages };
    });
  }
  var cache = {};
  var ARCHIVES = { commons: commons, met: met, artic: artic };

  // ─ scaricamento, ridimensionamento e aggiunta alla libreria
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
  function download(urls, i) {
    return blobOf(urls[i]).catch(function (e) {
      if (i + 1 < urls.length) return download(urls, i + 1); // l'originale non c'è o è troppo grande: si prova la copia più piccola
      throw e;
    });
  }
  function add(it) {
    return download(it.fulls, 0).then(bitmapOf).then(function (bmp) {
      var large = render(bmp, 1600, 0.85), small = render(bmp, 640, 0.8);
      return fetch('/admin/media', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ large: large.url, small: small.url, width: large.w, height: large.h, credit: it.credit, creditUrl: it.creditUrl || '', creditRequired: !!it.cite })
      }).then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.ok) throw new Error(j.error || 'Caricamento non riuscito.'); return j; }); });
    });
  }

  document.querySelectorAll('[data-stock]').forEach(function (box) {
    var src = box.querySelector('[data-stock-src]'), q = box.querySelector('[data-stock-q]');
    var go = box.querySelector('[data-stock-go]'), more = box.querySelector('[data-stock-more]');
    var status = box.querySelector('[data-stock-status]'), results = box.querySelector('[data-stock-results]');
    var page = 0, busy = false, last = null, round = 0, queue = [], running = 0, failed = 0;

    // Le anteprime si caricano poche alla volta, con qualche nuovo tentativo: i server delle immagini (Wikimedia soprattutto)
    // rispondono «troppe richieste» se se ne chiedono venti insieme.
    function pump() {
      while (running < 4 && queue.length) {
        (function (job) {
          running += 1;
          var img = job.img, tries = 0;
          function done(ok) {
            running -= 1;
            if (!ok && job.round === round) {
              img.classList.add('stock-noimg'); failed += 1;
              if (failed === 1) diagnose(job.url);
            }
            pump();
          }
          function attempt() {
            if (job.round !== round) return done(true); // nuova ricerca nel frattempo
            img.onload = function () { done(true); };
            img.onerror = function () {
              tries += 1;
              if (tries < 2) setTimeout(attempt, 2500); else done(false);
            };
            blocked = '';
            img.removeAttribute('src'); img.referrerPolicy = 'no-referrer'; img.src = job.url;
          }
          attempt();
        })(queue.shift());
      }
    }
    function diagnose(url) { // perché non si carica: lo si legge una volta e lo si dice (le immagini restano da scegliere dal titolo)
      var say = function (reason) {
        if (!/^(Scegli|Alcune)/.test(status.textContent)) return;
        status.textContent = 'Alcune anteprime non si caricano (' + reason + '): puoi comunque sceglierle dal titolo, oppure riprova fra poco. ';
        var a = document.createElement('a'); // aprendola da sola si vede cosa risponde l'archivio
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Apri la prima anteprima';
        status.appendChild(a);
      };
      var seen = blocked;
      if (seen) return say('bloccate dalle regole di sicurezza del sito: ' + seen);
      fetch(url, fetchOpts).then(function (r) { say(r.ok ? 'l’archivio le rallenta' : 'l’archivio risponde ' + r.status); }, function () { say('l’archivio non le consegna al browser'); });
    }

    function show(items) {
      items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'stock-item'; b.title = it.credit;
        var img = document.createElement('img');
        img.alt = '';
        queue.push({ img: img, url: it.thumb, round: round });
        var cap = document.createElement('span'); cap.className = 'small';
        cap.textContent = (it.title || 'Senza titolo') + ' · ' + it.license; // sempre come testo: i dati arrivano da altri siti
        b.appendChild(img); b.appendChild(cap);
        b.addEventListener('click', function () { choose(it, b); });
        results.appendChild(b);
      });
      pump();
    }
    function search(next) {
      if (busy) return;
      var text = next && last ? last.q : q.value.trim(), archive = next && last ? last.src : src.value;
      if (text.length < 2) { status.textContent = 'Scrivi almeno due lettere da cercare.'; return; }
      busy = true; if (!next) { page = 0; results.textContent = ''; round += 1; queue = []; failed = 0; } more.hidden = true;
      last = { q: text, src: archive };
      status.textContent = 'Cerco…';
      var key = archive + '|' + text.toLowerCase() + '|' + page; // la stessa ricerca ripetuta non richiede di nuovo l'archivio
      (cache[key] ? Promise.resolve(cache[key]) : ARCHIVES[archive](text, page).then(function (j) { cache[key] = j; return j; }))
        .then(function (j) {
          show(j.items);
          status.textContent = results.children.length ? 'Scegli l’immagine da aggiungere alla libreria.' : 'Nessun risultato: prova altre parole (su Wikimedia in inglese ne trovi di più).';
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
