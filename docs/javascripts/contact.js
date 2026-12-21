/* Formulaire de contact d'infofaillite.be : envoie la question au poste du site (courriel à l'avocat).
   Délégation d'évènements : marche aussi après une navigation instantanée. Bouton flottant : visible après un défilement,
   caché quand le formulaire est à l'écran. */
(function () {
  var POSTE = "https://poste-infofaillite.162.55.160.4.nip.io/api/contact";
  var MIN = 10; // longueur minimale de la question, annoncée dans le message d'erreur
  var MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  document.addEventListener("submit", function (ev) {
    var form = ev.target.closest && ev.target.closest("[data-ifa-contact]");
    if (!form) return;
    ev.preventDefault();
    var err = form.querySelector(".ifa-contact__erreur"), ok = form.querySelector(".ifa-contact__ok"), btn = form.querySelector("button[type=submit]");
    var f = new FormData(form);
    var d = {
      nom: (f.get("nom") || "").trim(), courriel: (f.get("courriel") || "").trim(), telephone: (f.get("telephone") || "").trim(),
      profil: f.get("profil") || "", message: (f.get("message") || "").trim(), site_web: f.get("site_web") || "",
      consentement: f.get("consentement") === "on", page: location.href, page_titre: document.title
    };
    // Message d'erreur bien visible : encadré rouge, ramené à l'écran, et le champ fautif reçoit le curseur.
    function montrer(t, champ) {
      err.textContent = t; err.hidden = false;
      var c = champ && form.querySelector("[name=" + champ + "]");
      Array.prototype.forEach.call(form.querySelectorAll("[aria-invalid]"), function (e) { e.removeAttribute("aria-invalid"); });
      if (c) { c.setAttribute("aria-invalid", "true"); try { c.focus({ preventScroll: true }); } catch (e) {} }
      try { err.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
    }
    err.hidden = true;
    if (!d.nom) return montrer("Indiquez votre nom.", "nom");
    if (!MAIL.test(d.courriel)) return montrer("Indiquez une adresse électronique valide, pour que l'avocat puisse vous répondre.", "courriel");
    if (d.message.length < MIN) return montrer("Votre question est trop courte : écrivez au moins " + MIN + " caractères (il en manque " + (MIN - d.message.length) + ").", "message");
    if (!d.consentement) return montrer("Sans votre accord, le cabinet ne peut pas utiliser ces informations pour vous répondre.", "consentement");
    btn.disabled = true; var texte = btn.textContent; btn.textContent = "Envoi…";
    fetch(POSTE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (!x.ok) { montrer((x.j && x.j.erreur) || "L'envoi a échoué. Réessayez dans un instant."); btn.disabled = false; btn.textContent = texte; return; }
        form.classList.add("is-sent"); ok.hidden = false; btn.hidden = true; btn.style.display = "none"; btn.textContent = texte;
        try { ok.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
        Array.prototype.forEach.call(form.querySelectorAll("label, fieldset, .ifa-contact__row, .ifa-cp__row"), function (e) { e.hidden = true; });
      })
      .catch(function () { montrer("Le serveur ne répond pas. Réessayez dans un instant."); btn.disabled = false; btn.textContent = texte; });
  });

  function flottant() {
    var b = document.querySelector("[data-ifa-floatcta]"), s = document.getElementById("contact-cabinet");
    if (!b || !s) return;
    var r = s.getBoundingClientRect(), vu = r.top < window.innerHeight && r.bottom > 0;
    b.classList.toggle("is-on", window.scrollY > 500 && !vu);
  }
  window.addEventListener("scroll", flottant, { passive: true });
  window.addEventListener("resize", flottant);
  document.addEventListener("DOMContentLoaded", flottant);
})();

/* Courriel du cabinet décodé côté navigateur (anti-collecte) */
(function () {
  document.querySelectorAll("[data-ifa-mail]").forEach(function (a) {
    try { a.href = "mailto:" + atob(a.dataset.u) + "@" + atob(a.dataset.d); } catch (e) {}
  });
})();
