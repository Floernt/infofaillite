/* Liens vers la recherche du Moniteur belge : fait glisser la date de début (30 derniers jours, ou data-jours).
   Une recherche bornée répond en quelques secondes, la liste complète en près d'une minute.
   Compatible navigation instantanée. Sans JavaScript, le lien garde la date de début écrite dans la page et reste juste. */
(function () {
  function deuxChiffres(n) { return (n < 10 ? "0" : "") + n; }
  function debut(jours) {
    var d = new Date();
    d.setDate(d.getDate() - jours);
    return d.getFullYear() + "-" + deuxChiffres(d.getMonth() + 1) + "-" + deuxChiffres(d.getDate());
  }
  function init() {
    document.querySelectorAll('a[href*="/cgi/rech_res.pl"][href*="pdd="]').forEach(function (a) {
      var jours = parseInt(a.dataset.jours, 10) || 30;
      a.setAttribute("href", a.getAttribute("href").replace(/([?&]pdd=)\d{4}-\d{2}-\d{2}/, "$1" + debut(jours)));
    });
  }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
