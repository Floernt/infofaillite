/**
 * Fenêtre de recherche d'infofaillite.be.
 * La recherche Zensical vit dans un shadow DOM ouvert : le CSS du site n'y entre pas.
 * Ce script y injecte une feuille de style (habillage aux couleurs du site), traduit
 * les quelques textes anglais, et retire l'extrait quand il répète le titre.
 */
(function () {
  var CSS = [
    ".e{--letter-spacing:-.005em;--color-highlight:#0051ff;--color-highlight-transparent:#0051ff14;--color-background-subtle:238 243 255;--color-foreground:10 22 51}",
    ".e{font-family:'Plus Jakarta Sans',var(--font-family)}",
    ".p{background:rgba(10,22,51,.38)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
    ".n{width:min(760px,94vw)!important;height:min(640px,82vh)!important;border-radius:22px!important;background:#fff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:0 40px 90px -20px rgba(10,22,51,.45),0 0 0 1px rgba(10,22,51,.06)!important}",
    ".w{padding:14px 18px!important;gap:10px!important;border-bottom:1px solid #e6ebf5!important}",
    ".f input{font-size:18px!important;font-weight:500;letter-spacing:0!important;color:#0a1633!important}",
    ".f input::placeholder{color:#7b869c;font-weight:400}",
    ".k{padding:8px 0 14px}",
    ".b{margin:0 10px!important;gap:2px!important;line-height:1.4!important}",
    ".A{color:#7b869c!important;font-size:12px!important;font-weight:600;letter-spacing:.06em!important;text-transform:uppercase;padding:10px 24px 6px!important;margin:0!important}",
    ".a{padding:13px 14px!important;border-radius:14px!important}",
    ".a.h:before,.a:hover:before{background:#f1f5ff!important}",
    ".x{font-size:16px!important;font-weight:700;line-height:1.35;color:#0a1633;letter-spacing:-.01em;word-spacing:.08em}",
    ".t{display:flex!important;flex-wrap:wrap;margin-top:4px!important;font-size:13px!important;line-height:1.45;color:#5b667d!important;gap:0 6px!important}",
    ".t li{white-space:normal!important}",
    ".a mark{color:#0051ff!important;font-weight:700}",
    ".a u,.v u{text-decoration:none!important;background:none!important;box-shadow:none!important}",
    ".a{align-items:center}",
    ".s{margin:-10px -4px -10px 0!important}",
    ".s .r svg{stroke:#0051ff;opacity:1}",
    ".i{background:#f6f8fd!important;width:220px}",
    ".i.l{width:0!important}",
    ".F{font-size:15px!important;font-weight:700!important;color:#0a1633}",
    ".I{font-size:12px!important;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.6!important}",
    ".o{font-size:13px!important}",
    ".r svg{stroke:#0a1633}",
    "@media (max-width:680px){.n{width:100%!important;height:100%!important;border-radius:0!important}}"
  ].join("\n");

  var TEXTES = { "Filters": "Filtres", "Tags": "Rubriques" };

  function norm(t) { return (t || "").replace(/\s+/g, " ").trim().toLowerCase(); }

  function retoucher(sr) {
    var input = sr.querySelector("input");
    if (input && input.placeholder !== "Rechercher : faillite, créancier, délais…") {
      input.placeholder = "Rechercher : faillite, créancier, délais…";
    }
    sr.querySelectorAll("h3, h4").forEach(function (h) {
      var t = TEXTES[h.textContent.trim()];
      if (t) h.textContent = t;
    });
    // « 919 results » → « 919 résultats »
    var walker = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      if (/^\s*results?\s*$/.test(n.nodeValue)) n.nodeValue = " résultats";
    }
    // Extrait identique au titre : on le retire
    sr.querySelectorAll("ol > li > a").forEach(function (a) {
      var h = a.querySelector("h2");
      var menu = a.querySelector("menu");
      if (!h || !menu) return;
      var items = menu.querySelectorAll("li");
      if (items.length === 1 && norm(items[0].textContent) === norm(h.textContent)) menu.remove();
    });
  }

  function brancher(host) {
    var sr = host.shadowRoot;
    if (!sr || sr.__ifa) return;
    sr.__ifa = true;
    var st = document.createElement("style");
    st.textContent = CSS;
    sr.appendChild(st);
    new MutationObserver(function () { retoucher(sr); }).observe(sr, { childList: true, subtree: true });
    retoucher(sr);
  }

  function chercher() {
    var kids = document.body.children;
    for (var i = 0; i < kids.length; i++) if (kids[i].shadowRoot) brancher(kids[i]);
  }

  new MutationObserver(chercher).observe(document.body, { childList: true });
  chercher();
})();
