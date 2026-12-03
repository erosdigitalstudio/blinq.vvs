(function () {
  "use strict";
  var D = window.BLINQ || {};
  var R = document.documentElement;
  var L = R.lang === "en" ? "en" : "it";
  var BASE = R.getAttribute("data-base") || "";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var movimento = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var T = {
    it: {
      disponibile: "Disponibile", esaurito: "Esaurito momentaneamente", nessuno: "Nessun colore disponibile",
      acquista: "Acquista", paga: "Paga", telegram: "Ordina su Telegram",
      introLink: "Dopo il pagamento mandaci questo messaggio su Telegram, così sappiamo quale orologio spedirti:",
      introTg: "Gli ordini per ora si chiudono su Telegram. Mandaci questo messaggio:",
      esauritoBtn: "Esaurito momentaneamente", dimostrativa: "Immagine dimostrativa",
      avvisoEsaurito: "Questo modello è finito per ora. Scrivici su Telegram e ti avvisiamo quando torna.",
      messaggio: function (m, c) { return "Ciao! Vorrei blinq " + m + " su GA-2100 " + c.toLowerCase() + "."; },
      copiato: "Copiato", copia: "Copia il messaggio", su: "su GA-2100",
      invia: "Vai al pagamento", invio: "Invio in corso...",
      ricevuto: "Ordine ricevuto. Ti portiamo al pagamento...",
      erCampi: "Compila tutti i campi obbligatori.", erEmail: "Controlla l'indirizzo email.",
      erPrivacy: "Per continuare accetta privacy e condizioni di vendita.",
      erInvio: "L'ordine non è partito. Riprova tra poco o scrivici su Telegram."
    },
    en: {
      disponibile: "Available", esaurito: "Temporarily sold out", nessuno: "No colour available",
      acquista: "Buy now", paga: "Pay", telegram: "Order on Telegram",
      introLink: "After paying, send us this message on Telegram so we know which watch to ship:",
      introTg: "For now, orders are completed on Telegram. Send us this message:",
      esauritoBtn: "Temporarily sold out", dimostrativa: "Demo image",
      avvisoEsaurito: "This model is sold out for now. Message us on Telegram and we'll let you know when it's back.",
      messaggio: function (m, c) { return "Hi! I'd like blinq " + m + " on a " + c.toLowerCase() + " GA-2100."; },
      copiato: "Copied", copia: "Copy message", su: "on GA-2100",
      invia: "Continue to payment", invio: "Sending...",
      ricevuto: "Order received. Taking you to payment...",
      erCampi: "Please fill in all required fields.", erEmail: "Please check your email address.",
      erPrivacy: "To continue, accept the privacy policy and terms of sale.",
      erInvio: "Your order didn't go through. Try again shortly or message us on Telegram."
    }
  }[L];

  var euro = function (n) {
    var o = { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 };
    return L === "en" ? "€" + n.toLocaleString("en-GB", o) : n.toLocaleString("it-IT", o) + " €";
  };
  var tg = "https://t.me/" + D.telegram;
  var nomeColore = function (c) { return D.colori[c] ? D.colori[c][L] : c; };
  var foto = function (k, c, w) { return BASE + "assets/img/combo/" + k + "-" + c + "-" + (w || 1200) + ".webp"; };

  /* ---------- disponibilità: dati del sito meno le vendite online ---------- */
  var venduti = { casse: {}, colori: {} };
  var resta = function (gruppo, k) { var x = D[gruppo][k]; return x ? x.disponibili - (venduti[gruppo][k] || 0) : 0; };
  var ok = function (k, c) { return resta("casse", k) > 0 && (c ? resta("colori", c) > 0 : true); };

  function carica() {
    if (!window.fetch || location.protocol === "file:") return Promise.resolve();
    var tempo = new Promise(function (r) { setTimeout(r, 1500); });
    var richiesta = fetch("/.netlify/functions/disponibilita", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.casse && j.colori) venduti = j; })
      .catch(function () {});
    return Promise.race([richiesta, tempo]);
  }

  /* ---------- testi comuni ---------- */
  function testi() {
    $$("[data-prezzo]").forEach(function (el) { el.textContent = euro(D.prezzo); });
    $$("[data-telegram]").forEach(function (el) { el.href = tg; });
    $$("[data-telegram-nome]").forEach(function (el) { el.textContent = "@" + D.telegram; });
    $$("[data-email]").forEach(function (el) { el.textContent = D.email; });
    $$("[data-anno]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- menu ---------- */
  function menu() {
    var apri = $(".apri-menu"), pannello = $("#tendina-scopri");
    if (apri && pannello) {
      var chiudi = function () { apri.setAttribute("aria-expanded", "false"); pannello.hidden = true; };
      apri.addEventListener("click", function (e) {
        e.stopPropagation();
        var aperto = apri.getAttribute("aria-expanded") === "true";
        apri.setAttribute("aria-expanded", String(!aperto)); pannello.hidden = aperto;
      });
      document.addEventListener("click", function (e) { if (!pannello.contains(e.target)) chiudi(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
    }
    var ham = $(".hamburger"), mob = $("#menu-mobile");
    if (ham && mob) {
      ham.addEventListener("click", function () {
        var aperto = ham.getAttribute("aria-expanded") === "true";
        ham.setAttribute("aria-expanded", String(!aperto));
        mob.hidden = aperto;
        document.body.style.overflow = aperto ? "" : "hidden";
      });
    }
    var testata = $(".testata");
    if (testata) {
      var su = function () { testata.classList.toggle("scorsa", window.scrollY > 10); };
      su(); window.addEventListener("scroll", su, { passive: true });
    }
  }

  /* ---------- stato dei modelli nelle schede ---------- */
  function stati() {
    $$("[data-stato-modello]").forEach(function (el) {
      var si = ok(el.getAttribute("data-stato-modello"));
      el.textContent = si ? T.disponibile : T.esaurito;
      el.classList.toggle("no", !si);
    });
    $$("[data-combo]").forEach(function (el) {
      var p = el.getAttribute("data-combo").split("-");
      if (!ok(p[0], p[1])) el.classList.add("finito");
    });
  }

  /* ---------- immagine con dissolvenza ---------- */
  function cambiaFoto(img, src, alt) {
    if (!img || img.getAttribute("src") === src) return;
    if (!movimento) { img.src = src; img.alt = alt; return; }
    var pre = new Image();
    pre.onload = function () {
      img.classList.add("sfuma");
      setTimeout(function () { img.src = src; img.alt = alt; img.classList.remove("sfuma"); }, 180);
    };
    pre.src = src;
  }

  /* ---------- configuratore (home, pagine modello, pagamento) ---------- */
  function configuratori() {
    $$("[data-config]").forEach(function (box) {
      var fisso = box.getAttribute("data-modello");
      var gruppoCasse = $("[data-casse]", box), gruppoColori = $("[data-colori]", box);
      var scelta = { k: fisso || null, c: null };
      var dalLink = (location.hash || "").replace("#", "").split("-");
      if (!fisso && D.casse[dalLink[0]]) scelta.k = dalLink[0];
      var coloreLink = D.colori[dalLink[dalLink.length - 1]] ? dalLink[dalLink.length - 1] : null;

      if (gruppoCasse) {
        Object.keys(D.casse).forEach(function (k) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "scelta-cassa"; b.setAttribute("role", "radio");
          b.dataset.valore = k; b.textContent = D.casse[k].nome; b.setAttribute("aria-checked", "false");
          if (!ok(k)) { b.setAttribute("aria-disabled", "true"); b.title = T.esaurito; }
          gruppoCasse.appendChild(b);
        });
      }
      Object.keys(D.colori).forEach(function (c) {
        var col = D.colori[c];
        var b = document.createElement("button");
        b.type = "button"; b.className = "colore"; b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false"); b.dataset.valore = c;
        b.setAttribute("aria-label", col[L]); b.title = col[L];
        b.style.background = col.cinturino; b.style.setProperty("--q", col.quadrante);
        gruppoColori.appendChild(b);
      });

      function disabilita() {
        $$(".colore", gruppoColori).forEach(function (b) {
          var si = scelta.k ? ok(scelta.k, b.dataset.valore) : resta("colori", b.dataset.valore) > 0;
          if (si) b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true");
          b.setAttribute("aria-label", D.colori[b.dataset.valore][L] + (si ? "" : ", " + T.esaurito));
        });
      }
      function segna(gruppo, v) { $$("[role=radio]", gruppo).forEach(function (x) { x.setAttribute("aria-checked", String(x.dataset.valore === v)); }); }

      function aggiorna() {
        var k = scelta.k, c = scelta.c, nomeC = c ? nomeColore(c) : "";
        $$("[data-colore-nome]", box).forEach(function (el) { el.textContent = c ? nomeC : T.nessuno; });
        $$("[data-modello-nome]", box).forEach(function (el) { el.textContent = k ? "blinq " + D.casse[k].nome : ""; });
        var alt = k && c ? "blinq " + k + " " + T.su + " " + nomeC.toLowerCase() : "";
        if (k && c) {
          $$("[data-anteprima]", box).forEach(function (img) { cambiaFoto(img, foto(k, c), alt); });
          var gal = $("[data-galleria]");
          if (gal && fisso) {
            var img = $(".galleria-principale img", gal), nota = $(".galleria-principale .nota-ill", gal);
            cambiaFoto(img, foto(k, c), alt); img.classList.add("piena");
            if (nota) { nota.hidden = false; nota.textContent = T.dimostrativa; }
            var mini = $$(".miniature button", gal);
            mini.forEach(function (x, i) { x.setAttribute("aria-pressed", String(i === 0)); });
            if (mini[0]) {
              mini[0].dataset.src = foto(k, c); mini[0].dataset.alt = alt; mini[0].dataset.piena = "1"; mini[0].dataset.nota = T.dimostrativa;
              $("img", mini[0]).src = foto(k, c, 600);
            }
          }
        }
        var btn = $("[data-acquista]", box), paga = $("[data-paga]", box), avviso = $("[data-avviso]", box);
        var disponibile = k && c && ok(k, c);
        if (avviso) avviso.hidden = true;
        if (btn) {
          if (!k || !ok(k)) {
            btn.textContent = T.esauritoBtn; btn.setAttribute("aria-disabled", "true"); btn.removeAttribute("href");
            if (avviso) { avviso.hidden = false; avviso.textContent = T.avvisoEsaurito; }
          } else if (disponibile) {
            btn.removeAttribute("aria-disabled");
            btn.textContent = btn.getAttribute("data-testo") || T.acquista;
            btn.href = "pagamento.html#" + k + "-" + c;
          } else { btn.setAttribute("aria-disabled", "true"); }
        }
        $$("[data-campo-modello]", box).forEach(function (el) { el.value = k ? "blinq " + D.casse[k].nome : ""; });
        $$("[data-campo-colore]", box).forEach(function (el) { el.value = c ? nomeC : ""; });
        $$("[data-campo-prezzo]", box).forEach(function (el) { el.value = euro(D.prezzo); });
        $$("[data-invia]", box).forEach(function (el) {
          if (disponibile) { el.disabled = false; el.textContent = T.invia + " · " + euro(D.prezzo); }
          else { el.disabled = true; el.textContent = T.esauritoBtn; }
        });
        if (paga) {
          var msg = $("[data-messaggio]", box), tgBox = $("[data-telegram-box]", box), intro = $("[data-intro]", box);
          if (!disponibile) { paga.setAttribute("aria-disabled", "true"); paga.textContent = T.esauritoBtn; if (tgBox) tgBox.hidden = true; }
          else {
            paga.removeAttribute("aria-disabled");
            if (D.linkPagamento) {
              paga.textContent = T.paga + " " + euro(D.prezzo); paga.href = D.linkPagamento;
              if (intro) intro.textContent = T.introLink;
            } else {
              paga.textContent = T.telegram; paga.href = tg;
              if (intro) intro.textContent = T.introTg;
            }
            paga.target = "_blank"; paga.rel = "noopener";
            if (tgBox) tgBox.hidden = false;
            if (msg) msg.textContent = T.messaggio(D.casse[k].nome, nomeC);
          }
        }
        if (box.hasAttribute("data-aggiorna-hash") && k && c && history.replaceState) history.replaceState(null, "", "#" + k + "-" + c);
      }

      function scegliCassa(v) {
        if (!v || !ok(v)) return;
        scelta.k = v; segna(gruppoCasse, v); disabilita();
        if (!scelta.c || !ok(v, scelta.c)) {
          var primo = $(".colore:not([aria-disabled=true])", gruppoColori); scelta.c = primo ? primo.dataset.valore : null;
          segna(gruppoColori, scelta.c);
        }
        aggiorna();
      }
      function scegliColore(v) {
        var b = $('.colore[data-valore="' + v + '"]', gruppoColori);
        if (!b || b.getAttribute("aria-disabled") === "true") return;
        scelta.c = v; segna(gruppoColori, v); aggiorna();
      }
      var tastiera = function (gruppo, fn) {
        gruppo.addEventListener("keydown", function (e) {
          if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return;
          var opz = $$("[role=radio]:not([aria-disabled=true])", gruppo), i = opz.indexOf(document.activeElement);
          if (i < 0) return; e.preventDefault();
          var n = opz[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : opz.length - 1)) % opz.length];
          n.focus(); fn(n.dataset.valore);
        });
      };
      if (gruppoCasse) {
        gruppoCasse.addEventListener("click", function (e) { var b = e.target.closest("[role=radio]"); if (b) scegliCassa(b.dataset.valore); });
        tastiera(gruppoCasse, scegliCassa);
      }
      gruppoColori.addEventListener("click", function (e) { var b = e.target.closest(".colore"); if (b) scegliColore(b.dataset.valore); });
      tastiera(gruppoColori, scegliColore);

      var copia = $("[data-copia]", box);
      if (copia) copia.addEventListener("click", function () {
        var t = $("[data-messaggio]", box).textContent;
        var fatto = function () { copia.textContent = T.copiato; setTimeout(function () { copia.textContent = T.copia; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(fatto, function () {});
      });

      var ordine = $("[data-ordine]", box);
      if (ordine) ordine.addEventListener("submit", function (e) {
        e.preventDefault();
        var esito = $("[data-esito]", ordine), invia = $("[data-invia]", ordine);
        esito.className = "esito"; esito.textContent = "";
        var vuoto = $$("input[required], textarea[required]", ordine).filter(function (x) { return x.type === "checkbox" ? !x.checked : !x.value.trim(); })[0];
        if (vuoto) { esito.classList.add("errore"); esito.textContent = vuoto.type === "checkbox" ? T.erPrivacy : T.erCampi; vuoto.focus(); return; }
        var mail = $("input[type=email]", ordine);
        if (!mail.checkValidity()) { esito.classList.add("errore"); esito.textContent = T.erEmail; mail.focus(); return; }
        invia.disabled = true; invia.textContent = T.invio;
        fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(ordine)).toString() })
          .then(function (r) {
            if (!r.ok) throw new Error();
            esito.classList.add("ok"); esito.textContent = T.ricevuto;
            if (D.linkPagamento) setTimeout(function () { location.href = D.linkPagamento; }, 700);
          })
          .catch(function () {
            invia.disabled = false; invia.textContent = T.invia + " · " + euro(D.prezzo);
            esito.classList.add("errore"); esito.textContent = T.erInvio;
          });
      });

      if (!scelta.k || !ok(scelta.k)) scelta.k = Object.keys(D.casse).filter(function (k) { return ok(k); })[0] || Object.keys(D.casse)[0];
      if (gruppoCasse) segna(gruppoCasse, scelta.k);
      disabilita();
      var iniziale = coloreLink && ok(scelta.k, coloreLink) ? coloreLink : null;
      if (!iniziale) { var p = $(".colore:not([aria-disabled=true])", gruppoColori); iniziale = p ? p.dataset.valore : null; }
      scelta.c = iniziale; segna(gruppoColori, iniziale);
      aggiorna();
    });
  }

  /* ---------- galleria delle pagine modello ---------- */
  function gallerie() {
    $$("[data-galleria]").forEach(function (g) {
      var grande = $(".galleria-principale img", g), nota = $(".galleria-principale .nota-ill", g);
      $$(".miniature button", g).forEach(function (b) {
        b.addEventListener("click", function () {
          $$(".miniature button", g).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          cambiaFoto(grande, b.dataset.src, b.dataset.alt || "");
          grande.classList.toggle("piena", b.dataset.piena === "1");
          if (nota) { nota.hidden = !b.dataset.nota; nota.textContent = b.dataset.nota || ""; }
        });
      });
    });
  }

  /* ---------- carosello ---------- */
  function caroselli() {
    $$("[data-carosello]").forEach(function (c) {
      var pista = $(".pista", c), prec = $("[data-prec]", c), succ = $("[data-succ]", c);
      var passo = function (dir) {
        var el = $(".pista > *", c); var w = el ? el.getBoundingClientRect().width + 14 : 300;
        pista.scrollBy({ left: dir * w, behavior: movimento ? "smooth" : "auto" });
      };
      if (prec) prec.addEventListener("click", function () { passo(-1); });
      if (succ) succ.addEventListener("click", function () { passo(1); });
      pista.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); passo(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); passo(-1); }
      });
      var bordi = function () {
        if (prec) prec.disabled = pista.scrollLeft < 8;
        if (succ) succ.disabled = pista.scrollLeft + pista.clientWidth > pista.scrollWidth - 8;
      };
      pista.addEventListener("scroll", bordi, { passive: true }); bordi();
    });
  }

  /* ---------- movimento: comparsa delle sezioni e luce sulla finestra ---------- */
  function animazioni() {
    if (!movimento || !("IntersectionObserver" in window)) return;
    R.classList.add("anima");
    var io = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add("visto"); io.unobserve(v.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-rivela]").forEach(function (el) { io.observe(el); });

    var fin = $(".apertura .finestra");
    if (fin && window.matchMedia("(pointer: fine)").matches) {
      var area = fin.closest(".apertura");
      area.addEventListener("pointermove", function (e) {
        var r = fin.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        fin.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
        fin.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      });
      area.addEventListener("pointerleave", function () {
        fin.style.setProperty("--rx", "0deg"); fin.style.setProperty("--ry", "0deg");
      });
    }
  }

  testi(); menu(); gallerie(); caroselli(); animazioni();
  carica().then(function () { stati(); configuratori(); });
})();
