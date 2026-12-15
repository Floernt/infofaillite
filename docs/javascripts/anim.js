/* Animations d'apparition d'infofaillite.be : les blocs entrent au défilement (fondu + glissement, en cascade), le hero se
   monte à l'ouverture, le chiffre Statbel monte jusqu'à sa valeur. Rien n'est caché si JavaScript est coupé ou si le
   visiteur a demandé moins d'animations (prefers-reduced-motion). Compatible navigation instantanée (document$). */
(function () {
  var reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduit || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("ifa-js");

  var GROUPES = [
    [".ifa-about__head > *", 90], [".ifa-eq__card, .ifa-eq__op, .ifa-eq__result", 100],
    [".ifa-phases__head > *", 90], [".ifa-stairs li", 140], [".ifa-deadlines li", 100], [".ifa-urgent > *", 120],
    [".ifa-featured__title, .ifa-feat", 110], [".ifa-tiles .ifa-tile", 100], [".ifa-homefaq__head > *, .ifa-faq__item", 80],
    [".ifa-method__card", 0], [".ifa-subtile", 50], [".ifa-next__card", 100], [".ifa-answer, .ifa-figures li", 90], [".ifa-contact__card", 0]
  ];

  function format(n, sep) { return sep ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : String(n); }
  function monter(racine) {
    var cibles = racine.matches && racine.matches("[data-count]") ? [racine] : racine.querySelectorAll("[data-count]");
    Array.prototype.forEach.call(cibles, function (el) {
      if (el.dataset.fait) return; el.dataset.fait = "1";
      var fin = parseInt(el.dataset.count, 10), sep = el.dataset.sep || "", unite = el.dataset.unit || "", t0 = null, duree = 1100;
      function pas(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / duree), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
        el.textContent = format(v, sep) + unite;
        if (k < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    });
  }

  function init() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); monter(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    GROUPES.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el, i) {
        if (el.classList.contains("ifa-rv")) return;
        el.classList.add("ifa-rv"); el.style.setProperty("--d", (Math.min(i, 8) * g[1] / 1000) + "s"); io.observe(el);
      });
    });

    var hero = document.querySelector(".ifa-hero");
    if (hero && !hero.dataset.anim) {
      hero.dataset.anim = "1";
      var seq = hero.querySelectorAll("h1, .ifa-lead, .ifa-ctas, .ifa-hero__ask, .ifa-hero__statue, .ifa-hero__card");
      Array.prototype.forEach.call(seq, function (el, i) {
        el.classList.add("ifa-rv"); el.style.setProperty("--d", (0.08 + i * 0.11) + "s");
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); monter(el); }); });
      });
    }
    // sécurité : rien ne doit rester caché si l'observateur n'a pas déclenché (page rechargée au milieu, impression)
    setTimeout(function () {
      document.querySelectorAll(".ifa-rv:not(.is-in)").forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.top < window.innerHeight) { el.classList.add("is-in"); monter(el); }
      });
    }, 1800);
  }

  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
