(function () {
  "use strict";
  var D = window.BLINQ || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var due = function (n) { n = parseInt(n, 10); return (n < 10 ? "0" : "") + n; };
  var euro = function (n) {
    return n.toLocaleString("it-IT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  };
  var rata = Math.round((D.prezzo / D.rate) * 100) / 100;
  var venduti = (D.venduti || []).map(due);
  var rimasti = D.totalePezzi - venduti.length;
  var tg = "https://t.me/" + D.telegram;

  /* ---------- testi comuni ---------- */
  $$("[data-prezzo]").forEach(function (el) { el.textContent = euro(D.prezzo); });
  $$("[data-rata]").forEach(function (el) { el.textContent = euro(rata); });
  $$("[data-telegram]").forEach(function (el) { el.href = tg; });
  $$("[data-telegram-nome]").forEach(function (el) { el.textContent = "@" + D.telegram; });
  $$("[data-email]").forEach(function (el) { el.textContent = D.email; });
  $$("[data-anno]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-rimasti]").forEach(function (el) { el.textContent = rimasti; });
  $$("[data-totale]").forEach(function (el) { el.textContent = D.totalePezzi; });

  /* ---------- menu ---------- */
  var apri = $(".apri-menu"), pannello = $("#tendina-scopri");
  if (apri && pannello) {
    var chiudi = function () { apri.setAttribute("aria-expanded", "false"); pannello.hidden = true; };
    apri.addEventListener("click", function (e) {
      e.stopPropagation();
      var aperto = apri.getAttribute("aria-expanded") === "true";
      apri.setAttribute("aria-expanded", String(!aperto)); pannello.hidden = aperto;
    });
    document.addEventListener("click", function (e) { if (!pannello.contains(e.target)) chiudi(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { chiudi(); } });
  }
  var ham = $(".hamburger"), mob = $("#menu-mobile");
  if (ham && mob) {
    ham.addEventListener("click", function () {
      var aperto = ham.getAttribute("aria-expanded") === "true";
      ham.setAttribute("aria-expanded", String(!aperto));
      ham.setAttribute("aria-label", aperto ? "Apri il menu" : "Chiudi il menu");
      mob.hidden = aperto;
      document.body.style.overflow = aperto ? "" : "hidden";
    });
  }

  /* ---------- contatore a ottagoni ---------- */
  $$("[data-pezzi]").forEach(function (ol) {
    ol.innerHTML = "";
    for (var i = 1; i <= D.totalePezzi; i++) {
      var n = due(i), v = venduti.indexOf(n) > -1;
      var li = document.createElement("li");
      li.className = v ? "venduto" : "libero";
      li.innerHTML = '<a href="pezzo-' + n + '.html" aria-label="Pezzo ' + n + (v ? ", venduto" : ", disponibile") + '">' + n + "</a>";
      ol.appendChild(li);
    }
  });

  /* ---------- griglia dei pezzi (pagina Drop 001) ---------- */
  $$("[data-griglia-pezzi]").forEach(function (ol) {
    ol.innerHTML = "";
    for (var i = 1; i <= D.totalePezzi; i++) {
      var n = due(i), v = venduti.indexOf(n) > -1;
      var li = document.createElement("li");
      li.className = v ? "venduto" : "libero";
      li.innerHTML = '<a href="pezzo-' + n + '.html"><span class="ott">' + n + "</span><span>" + (v ? "Venduto" : "Disponibile") + "</span></a>";
      ol.appendChild(li);
    }
  });

  /* ---------- stato dei modelli ---------- */
  var modelloDisponibile = function (k) { return rimasti > 0 && D.casse[k] && D.casse[k].disponibili > 0; };
  $$("[data-stato-modello]").forEach(function (el) {
    var ok = modelloDisponibile(el.getAttribute("data-stato-modello"));
    el.textContent = ok ? "Disponibile" : "Esaurito momentaneamente";
    el.classList.toggle("no", !ok);
  });

  /* ---------- galleria ---------- */
  $$("[data-galleria]").forEach(function (g) {
    var grande = $(".galleria-principale img", g), nota = $(".galleria-principale .nota-ill", g);
    $$(".miniature button", g).forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".miniature button", g).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        grande.src = b.dataset.src; grande.alt = b.dataset.alt || "";
        grande.classList.toggle("piena", b.dataset.piena === "1");
        if (nota) { nota.hidden = !b.dataset.nota; nota.textContent = b.dataset.nota || ""; }
      });
    });
  });

  /* ---------- configuratore prodotto ---------- */
  $$("[data-prodotto]").forEach(function (box) {
    var k = box.getAttribute("data-prodotto");
    var gruppo = $("[data-colori]", box), etichetta = $("[data-colore-nome]", box);
    var btn = $("[data-acquista]", box), avviso = $("[data-avviso]", box);
    var scelto = null, modOk = modelloDisponibile(k);

    Object.keys(D.colori).forEach(function (c) {
      var col = D.colori[c], ok = modOk && col.disponibili > 0;
      var b = document.createElement("button");
      b.type = "button"; b.className = "colore"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false"); b.dataset.valore = c;
      b.setAttribute("aria-label", col.nome + (ok ? "" : ", esaurito momentaneamente"));
      b.style.background = col.cinturino; b.style.setProperty("--q", col.quadrante);
      if (!ok) b.setAttribute("aria-disabled", "true");
      gruppo.appendChild(b);
    });

    var galleria = $("[data-galleria]");
    var foto = function () {
      if (!galleria || !scelto) return;
      var img = $(".galleria-principale img", galleria), nota = $(".galleria-principale .nota-ill", galleria);
      img.src = "assets/img/combo/" + k + "-" + scelto + "-1200.webp";
      img.alt = "blinq " + k + " su GA-2100 " + D.colori[scelto].nome.toLowerCase();
      img.classList.add("piena");
      if (nota) { nota.hidden = false; nota.textContent = "Immagine dimostrativa"; }
      var mini = $$(".miniature button", galleria);
      mini.forEach(function (x, i) { x.setAttribute("aria-pressed", String(i === 0)); });
      if (mini[0]) {
        mini[0].dataset.src = img.src; mini[0].dataset.alt = img.alt;
        mini[0].dataset.piena = "1"; mini[0].dataset.nota = "Immagine dimostrativa";
        var ti = $("img", mini[0]); ti.src = "assets/img/combo/" + k + "-" + scelto + "-600.webp";
      }
    };
    var seleziona = function (b) {
      if (!b || b.getAttribute("aria-disabled") === "true") return;
      $$(".colore", gruppo).forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
      scelto = b.dataset.valore; aggiorna(); foto();
    };
    gruppo.addEventListener("click", function (e) { seleziona(e.target.closest(".colore")); });
    gruppo.addEventListener("keydown", function (e) {
      if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return;
      var opz = $$(".colore:not([aria-disabled=true])", gruppo), i = opz.indexOf(document.activeElement);
      if (i < 0) return; e.preventDefault();
      var n = opz[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : opz.length - 1)) % opz.length];
      n.focus(); seleziona(n);
    });

    function aggiorna() {
      etichetta.textContent = scelto ? D.colori[scelto].nome : "Nessun colore disponibile";
      if (avviso) avviso.hidden = true;
      if (!modOk) {
        btn.textContent = "Esaurito momentaneamente"; btn.setAttribute("aria-disabled", "true"); btn.removeAttribute("href");
        if (avviso) { avviso.hidden = false; avviso.innerHTML = 'Questo modello è finito per ora. <a href="lista.html">Mettiti in lista</a> e ti avvisiamo quando torna.'; }
        return;
      }
      if (!scelto) { btn.setAttribute("aria-disabled", "true"); return; }
      btn.removeAttribute("aria-disabled");
      if (!D.stripeLink) {
        btn.textContent = "Prenota su Telegram"; btn.href = tg; btn.target = "_blank"; btn.rel = "noopener";
        if (avviso) { avviso.hidden = false; avviso.textContent = "Il pagamento online apre con il lancio. Fino ad allora prenoti il tuo pezzo su Telegram, scrivendo modello e colore."; }
      } else {
        btn.textContent = "Acquista · " + euro(D.prezzo);
        btn.href = D.stripeLink + (D.stripeLink.indexOf("?") > -1 ? "&" : "?") + "client_reference_id=" + k + "_" + scelto;
        btn.removeAttribute("target");
      }
    }
    var dalLink = (location.hash || "").replace("#", "");
    var iniziale = D.colori[dalLink] ? $('.colore[data-valore="' + dalLink + '"]:not([aria-disabled=true])', gruppo) : null;
    seleziona(iniziale || $(".colore:not([aria-disabled=true])", gruppo));
    aggiorna();
  });

  /* ---------- pagina di un pezzo ---------- */
  $$("[data-pezzo]").forEach(function (box) {
    var n = due(box.getAttribute("data-pezzo"));
    var v = venduti.indexOf(n) > -1, p = (D.pezzi || {})[n];
    var stato = $("[data-pezzo-stato]", box), dett = $("[data-pezzo-dettagli]", box), cta = $("[data-pezzo-cta]", box);
    if (!v) {
      stato.textContent = "Disponibile. Questo numero può essere tuo.";
      dett.innerHTML = "";
      cta.hidden = false;
    } else {
      stato.textContent = "Venduto.";
      cta.hidden = true;
      if (p) {
        dett.innerHTML = "<dl class=\"scheda\">" +
          "<div><dt>Modello</dt><dd>blinq " + (D.casse[p.cassa] ? D.casse[p.cassa].nome : p.cassa) + "</dd></div>" +
          "<div><dt>Orologio</dt><dd>GA-2100 " + (D.colori[p.colore] ? D.colori[p.colore].nome.toLowerCase() : p.colore) + "</dd></div>" +
          (p.gra ? "<div><dt>Certificato GRA</dt><dd>" + p.gra + "</dd></div>" : "") +
          (p.spedito ? "<div><dt>Spedito il</dt><dd>" + new Date(p.spedito).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) + "</dd></div>" : "") +
          "</dl>";
      }
    }
  });

  /* ---------- verifica ---------- */
  var ver = $("[data-verifica]");
  if (ver) {
    var out = $("[data-esito-verifica]");
    var mostra = function (valore) {
      var cifre = String(valore || "").replace(/\D/g, "");
      if (!cifre) return;
      var num = parseInt(cifre, 10), n = due(num), p = (D.pezzi || {})[n];
      out.hidden = false; out.className = "esito-verifica";
      if (num < 1 || num > D.totalePezzi) {
        out.innerHTML = "<p><strong>Il numero " + n + " non esiste nel Drop " + D.drop + ".</strong></p><p class=\"muto\">I pezzi vanno da 01 a " + due(D.totalePezzi) + ". Il numero è sulla card che trovi nella scatola.</p>";
      } else if (!p) {
        out.innerHTML = "<p><strong>Il pezzo " + n + "/" + D.totalePezzi + " non è ancora stato registrato.</strong></p><p class=\"muto\">Registriamo ogni pezzo il giorno in cui lo spediamo. Se hai già ricevuto il tuo e non lo trovi, scrivici su Telegram.</p>";
      } else {
        out.classList.add("ok");
        out.innerHTML = "<p><strong>Pezzo autentico blinq vvs</strong></p><dl>" +
          "<dt>Numero</dt><dd>" + n + "/" + D.totalePezzi + " · Drop " + D.drop + "</dd>" +
          "<dt>Modello</dt><dd>blinq " + (D.casse[p.cassa] ? D.casse[p.cassa].nome : p.cassa) + "</dd>" +
          "<dt>Orologio</dt><dd>GA-2100 " + (D.colori[p.colore] ? D.colori[p.colore].nome.toLowerCase() : p.colore) + "</dd>" +
          (p.gra ? "<dt>Certificato GRA</dt><dd>" + p.gra + "</dd>" : "") +
          (p.spedito ? "<dt>Spedito il</dt><dd>" + new Date(p.spedito).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) + "</dd>" : "") +
          "</dl>";
      }
    };
    ver.addEventListener("submit", function (e) { e.preventDefault(); mostra($("input", ver).value); });
    var h = (location.hash || "").replace("#", "");
    if (/^\d{1,2}$/.test(h)) { $("input", ver).value = h; mostra(h); }
  }

  /* ---------- lista d'attesa (Netlify Forms) ---------- */
  $$("[data-attesa]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var esito = $(".esito", f), email = $("input[type=email]", f);
      esito.className = "esito";
      if (!email.checkValidity() || !email.value) {
        esito.textContent = "Scrivi un indirizzo email completo, per esempio nome@gmail.com.";
        esito.classList.add("errore"); email.focus(); return;
      }
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(f)).toString() })
        .then(function (r) {
          if (!r.ok) throw new Error();
          esito.textContent = "Sei in lista. Ti scriviamo prima che apra il Drop 002.";
          esito.classList.add("ok"); f.reset();
        })
        .catch(function () {
          esito.textContent = "L'iscrizione non è andata a buon fine. Riprova tra poco o scrivici su Telegram.";
          esito.classList.add("errore");
        });
    });
  });
})();
