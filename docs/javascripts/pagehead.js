/**
 * Titre du hero de page : les deux derniers mots passent en bleu, comme sur l'accueil.
 * Sans JavaScript, le titre reste tout en sombre.
 */
(function () {
  var h = document.querySelector(".ifa-pagehead h1");
  if (!h || h.querySelector("em")) return;
  h.querySelectorAll(".headerlink").forEach(function (a) { a.remove(); });
  if (h.children.length) return;
  var mots = h.textContent.trim().split(/\s+/);
  if (mots.length < 3) return;
  var n = mots.length > 4 ? 2 : 1;
  var debut = mots.slice(0, mots.length - n).join(" ");
  var fin = mots.slice(mots.length - n).join(" ");
  h.textContent = "";
  h.appendChild(document.createTextNode(debut + " "));
  var em = document.createElement("em");
  em.textContent = fin;
  h.appendChild(em);
})();
