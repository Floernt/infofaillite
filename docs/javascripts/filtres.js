/**
 * Filtres des actualités : les thèmes sont repliés sur une rangée ;
 * le bouton « Tous les thèmes » les déplie, « Réduire » les replie.
 * Les filtres eux-mêmes sont construits par actualites.js.
 */
(function () {
  function brancher() {
    var f = document.querySelector(".ifa-filters");
    if (!f || f.querySelector(".ifa-filters__more")) return !!f;
    var rows = f.querySelectorAll(".ifa-filters__row");
    var themes = rows[rows.length - 1];
    if (!themes || rows.length < 2) return false;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ifa-filters__more";
    b.setAttribute("aria-expanded", "false");
    f.appendChild(b);
    var maj = function () {
      var ouvert = f.classList.contains("is-open");
      var n = themes.querySelectorAll(".ifa-tag").length - 1;
      b.textContent = ouvert ? "Réduire" : "Voir tous les thèmes (" + n + ")";
      b.setAttribute("aria-expanded", ouvert ? "true" : "false");
    };
    b.addEventListener("click", function () { f.classList.toggle("is-open"); maj(); });
    maj();
    return true;
  }
  if (!brancher()) {
    var obs = new MutationObserver(function () { if (brancher()) obs.disconnect(); });
    obs.observe(document.body, { childList: true, subtree: true });
  }
})();
