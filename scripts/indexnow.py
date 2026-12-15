"""Prévient Bing et les autres moteurs IndexNow des pages publiées ou modifiées récemment.

    python scripts/indexnow.py            # pages dont le sitemap en ligne indique une date des 2 derniers jours
    python scripts/indexnow.py --jours 7  # fenêtre plus large
    python scripts/indexnow.py --toutes   # tout le sitemap (première soumission)
    python scripts/indexnow.py --essai    # n'envoie rien, affiche ce qui partirait

La clé est publique par conception : le fichier docs/<clé>.txt est servi à la racine du site et prouve que le site
appartient à celui qui envoie. Le script lit le sitemap EN LIGNE (déjà débarrassé des brouillons et des notes programmées),
donc il ne signale jamais une page qui n'est pas publique. Un échec n'arrête pas le déploiement (voir le workflow).
"""
import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import date, timedelta

HOTE = "infofaillite.be"
CLE = "ee6cbb6dac6a125df8d6b8a2a81a222f"
SITEMAP = f"https://{HOTE}/sitemap.xml"
POINT = "https://api.indexnow.org/IndexNow"


def lire(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "infofaillite-indexnow/1.0"})
    return urllib.request.urlopen(req, timeout=30).read().decode("utf-8")


def urls_du_sitemap(xml: str) -> list[tuple[str, str]]:
    return re.findall(r"<loc>([^<]+)</loc>\s*(?:<lastmod>([^<]*)</lastmod>)?", xml)


def choisir(paires: list[tuple[str, str]], jours: int | None) -> list[str]:
    if jours is None:
        return [u for u, _ in paires]
    limite = (date.today() - timedelta(days=jours)).isoformat()
    return [u for u, d in paires if d and d >= limite]


def envoyer(urls: list[str]) -> int:
    corps = json.dumps({"host": HOTE, "key": CLE, "keyLocation": f"https://{HOTE}/{CLE}.txt", "urlList": urls}).encode()
    req = urllib.request.Request(POINT, data=corps, method="POST", headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        return urllib.request.urlopen(req, timeout=30).status
    except urllib.error.HTTPError as e:  # 200 et 202 sont des succès ; 4xx dit pourquoi
        print(f"IndexNow a répondu {e.code} : {e.read().decode('utf-8', 'replace')[:200]}", file=sys.stderr)
        return e.code


def main() -> int:
    p = argparse.ArgumentParser(description="Soumission IndexNow des pages récentes.")
    p.add_argument("--jours", type=int, default=2, help="fenêtre en jours (défaut : 2)")
    p.add_argument("--toutes", action="store_true", help="soumettre tout le sitemap")
    p.add_argument("--essai", action="store_true", help="ne rien envoyer")
    a = p.parse_args()
    urls = choisir(urls_du_sitemap(lire(SITEMAP)), None if a.toutes else a.jours)
    print(f"{len(urls)} URL à signaler" + (" (essai)" if a.essai else ""))
    for u in urls[:10]:
        print(" ", u)
    if a.essai or not urls:
        return 0
    statut = envoyer(urls)
    print(f"IndexNow : HTTP {statut}")
    return 0 if statut in (200, 202) else 1


if __name__ == "__main__":
    sys.exit(main())
