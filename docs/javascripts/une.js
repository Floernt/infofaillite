/* Accueil : carrousel « À la une » (flèches, glisser, aimantation) et panneaux des trois conditions (un seul ouvert).
   Compatible navigation instantanée. Sans JavaScript, la rangée défile quand même au doigt ou à la molette. */
(function () {
  function carrousel() {
    var box = document.querySelector(".ifa-featured");
    if (!box || box.dataset.ok) return;
    var cartes = box.querySelectorAll(":scope > .ifa-feat");
    if (!cartes.length) return;
    box.dataset.ok = "1";
    var piste = document.createElement("div");
    piste.className = "ifa-feat-track";
    cartes[0].parentNode.insertBefore(piste, cartes[0]);
    Array.prototype.forEach.call(cartes, function (c) { piste.appendChild(c); });
    var titre = box.querySelector(".ifa-featured__title");
    var ctrl = document.createElement("div");
    ctrl.className = "ifa-feat-ctrl";
    ctrl.innerHTML = '<button type="button" aria-label="Notes précédentes" data-d="-1"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
                     '<button type="button" aria-label="Notes suivantes" data-d="1"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    var tete = document.createElement("div");
    tete.className = "ifa-feat-head";
    titre.parentNode.insertBefore(tete, titre);
    tete.appendChild(titre); tete.appendChild(ctrl);
    function pas() { var c = piste.querySelector(".ifa-feat"); return (c ? c.getBoundingClientRect().width : 320) + 16; }
    function etat() {
      var max = piste.scrollWidth - piste.clientWidth - 2;
      ctrl.children[0].disabled = piste.scrollLeft <= 2;
      ctrl.children[1].disabled = piste.scrollLeft >= max;
      ctrl.hidden = max <= 0;
    }
    ctrl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      piste.scrollBy({ left: pas() * parseInt(b.dataset.d, 10), behavior: "smooth" });
    });
    piste.addEventListener("scroll", etat, { passive: true });
    window.addEventListener("resize", etat);
    // glisser à la souris
    var x0 = null, s0 = 0, bouge = false;
    piste.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; x0 = e.clientX; s0 = piste.scrollLeft; bouge = false; });
    window.addEventListener("pointermove", function (e) { if (x0 === null) return; var d = e.clientX - x0; if (Math.abs(d) > 4) { bouge = true; piste.classList.add("is-drag"); } piste.scrollLeft = s0 - d; });
    window.addEventListener("pointerup", function () { x0 = null; setTimeout(function () { piste.classList.remove("is-drag"); }, 0); });
    piste.addEventListener("click", function (e) { if (bouge) { e.preventDefault(); e.stopPropagation(); bouge = false; } }, true);
    etat();
  }

  function panneaux() {
    document.querySelectorAll("[data-ifa-panels]").forEach(function (zone) {
      if (zone.dataset.ok) return; zone.dataset.ok = "1";
      var liste = zone.querySelectorAll(".ifa-panel:not(.ifa-panel--result)");
      function ouvrir(p) { Array.prototype.forEach.call(liste, function (x) { x.classList.toggle("is-active", x === p); }); }
      Array.prototype.forEach.call(liste, function (p) {
        p.addEventListener("mouseenter", function () { ouvrir(p); });
        p.addEventListener("focus", function () { ouvrir(p); });
        p.addEventListener("click", function () { ouvrir(p); });
      });
    });
  }

  function init() { carrousel(); panneaux(); }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
