"""Aggiorna l'indice HTML dal catalogo e dalla sitemap. Eseguire dalla radice con Python 3."""
import json, re, sys, unicodedata
import xml.etree.ElementTree as ET
from html import escape, unescape
from pathlib import Path

base = "https://cpcpcp106-coder.github.io/Per-Me/"
page = Path("da-dove-cominciare.html")
start, end = "<!-- indice-guide:inizio -->", "<!-- indice-guide:fine -->"
extras = {
 "modelli-e-strumenti.html": [
  "Strumenti e assistenza",
  "Modelli e strumenti gratuiti"
 ],
 "dove-chiedere-aiuto.html": [
  "Strumenti e assistenza",
  "Dove chiedere aiuto per una pratica"
 ],
 "scadenze-del-mese.html": [
  "Strumenti e assistenza",
  "Scadenze del mese"
 ],
 "metodo.html": [
  "Il progetto",
  "Come verifichiamo le guide"
 ],
 "chi-siamo.html": [
  "Il progetto",
  "Il progetto Per Me"
 ],
 "app/": [
  "Il progetto",
  "Leggere le guide senza Internet"
 ],
 "monitoraggio.html": [
  "Il progetto",
  "Monitoraggio delle fonti"
 ],
 "strumenti/verbale-riconsegna-locazione.html": [
  "Casa e autonomia quotidiana",
  "Verbale di riconsegna della casa in affitto"
 ],
 "gradimento.html": [
  "Il progetto",
  "Gli articoli più votati"
 ],
 "prova-lettori.html": [
  "Il progetto",
  "Aiutaci a migliorare le guide"
 ],
 "app/menu-mediterraneo.html": [
  "Menù e spesa",
  "Menù mediterraneo e lista della spesa"
 ],
 "strumenti/orientamento-benefici.html": [
  "Agevolazioni e diritti",
  "Quali aiuti posso verificare?"
 ],
 "strumenti/costo-pasto-mediterraneo.html": [
  "Menù e spesa",
  "Costo di un pasto mediterraneo"
 ],
 "strumenti/costo-spesa-settimanale.html": [
  "Menù e spesa",
  "Quanto costa la spesa della settimana?"
 ],
 "da-dove-cominciare.html": [
  "Strumenti e assistenza",
  "Da dove cominciare? Trova le guide per argomento"
 ],
 "calcolatore-pensione-italia-estero.html": [
  "Pensionati all’estero",
  "Calcolatore della pensione in Italia e all’estero"
 ],
 "strumenti/bilancio-familiare.html": [
  "Soldi e lavoro",
  "Bilancio familiare mensile"
 ],
 "instagram.html": [
  "Il progetto",
  "Le guide viste su Instagram"
 ],
 "menu-mediterraneo-21-27-dicembre-2026.html": [
  "Menù e spesa",
  "Menù mediterraneo 21–27 dicembre 2026"
 ],
 "donne-che-fanno-rete.html": [
  "Agevolazioni e diritti",
  "Donne che fanno rete e Reddito di libertà"
 ],
 "turesta-fvg.html": [
  "Viaggi e piccole partenze",
  "TUReSTA in Friuli Venezia Giulia 2026"
 ],
 "assegno-sociale-redditi-domanda-inps.html": [
  "Pensione e invalidità",
  "Assegno sociale e redditi nella domanda INPS"
 ],
 "digitale-memoria-telefono-foto.html": [
  "Digitale quotidiano",
  "Memoria del telefono piena? Libera spazio senza perdere le foto"
 ],
 "coltivaitalia-terreni-incolti.html": [
  "Agevolazioni e diritti",
  "Terreni incolti e ColtivaItalia"
 ],
 "cuba-nostro-di-chi.html": [
  "Opinioni di Enrico",
  "Cuba. «Nostro» di chi?"
 ],
 "cuba-enrico.html": [
  "Opinioni di Enrico",
  "Cuba, prima o poi"
 ],
 "ricetta-spaghetti-aglio-olio-peperoncino.html": [
  "Dieta mediterranea scientifica",
  "Spaghetti aglio, olio e peperoncino per una persona"
 ],
 "donne-che-fanno-rete-lorena-fornasir.html": ["Agevolazioni e diritti","Lorena Fornasir e la sedia di piazza Libertà"],
 "13-consigli-in-cucina.html": ["Dieta mediterranea scientifica","13 consigli in cucina"],
 "umami-senza-sale-aggiunto.html": ["Dieta mediterranea scientifica","Umami senza alghe e senza sale aggiunto"],
 "prefermenti.html": ["Pane, pizza e lievito madre","Biga e poolish: prefermenti per pane e pizza"],
 "7-proporzioni-in-cucina.html": ["Dieta mediterranea scientifica","7 proporzioni in cucina"],
 "inps-disabilita-progetto-di-vita.html": ["Pensione e invalidità","Disabilità: come chiedere il progetto di vita individuale"]
}
labels = {v["path"]: (v["category"], v["title"]) for v in json.loads(Path("gradimento-articoli.json").read_text(encoding="utf-8"))}
labels.update(extras)
aliases = {"Soldi & Lavoro":"Soldi e lavoro","Agevolazioni e diritti — Scheda locale FVG":"Agevolazioni e diritti","Trasporti":"Viaggi e piccole partenze","Pasta madre e LI.CO.LI.":"Pane, pizza e lievito madre","Tutor AI essenziale":"Intelligenza artificiale","Pensione e invalidità":"Pensioni, invalidità e servizi INPS"}
groups = {}
seen = set()
for loc in ET.parse("sitemap.xml").iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc"):
    url = loc.text
    if not url.startswith(base) or url in seen:
        raise ValueError(url)
    seen.add(url)
    path = url[len(base):]
    if path in ("", page.name):
        continue
    if not re.fullmatch(r"(?:[a-z0-9-]+/)*(?:[a-z0-9-]+\.html)?",path):
        raise ValueError(path)
    if path in labels:
        group,title = labels[path]
    else:
        source = Path(path + ("index.html" if path.endswith("/") else "")).read_text(encoding="utf-8")
        title = unescape(re.search(r"<title>(.*?)</title>",source,re.I|re.S)[1]).split(" | ")[0].strip()
        group = "Altre guide"
    if path.startswith("menu-"):
        group = "Menù e spesa"
    groups.setdefault(aliases.get(group, group),[]).append((title,path))

def key(s):
    return unicodedata.normalize("NFKD",s.casefold())
lines = [start,'<section id="indice-guide" aria-labelledby="titolo-indice-guide">',
         '<h2 id="titolo-indice-guide">Tutte le guide per argomento</h2>',
         '<p>Tocca un argomento per vedere le guide e gli strumenti. Toccalo di nuovo per chiudere l’elenco.</p>']
for name in sorted(groups,key=key):
    items = groups[name]
    lines.append(f'<details><summary>{escape(name)} ({len(items)})</summary><ul>')
    for title,path in sorted(items,key=lambda pair:key(pair[0])):
        lines.append(f'<li><a href="{escape(path)}">{escape(title)}</a></li>')
    lines.append('</ul></details>')
lines.extend(['<p><a href="#contenuto">Torna ai percorsi iniziali</a></p>','</section>',end])
old = page.read_text(encoding="utf-8")
if old.count(start)!=1 or old.count(end)!=1:
    raise ValueError("Marcatori indice mancanti o duplicati")
new = old.split(start)[0] + "\n".join(lines) + old.split(end)[1]
if "--check" in sys.argv:
    if new!=old:
        sys.exit("Rigenerare con python3 scripts/indice-guide.py")
else:
    page.write_text(new,encoding="utf-8")
print(len(seen),"URL,",len(groups),"argomenti,",sum(map(len,groups.values())),"collegamenti")
