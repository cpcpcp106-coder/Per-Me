#!/usr/bin/env python3
"""Audit statico riproducibile di Per Me. Non certifica fonti, browser, PWA Android o WCAG."""
from __future__ import annotations
import datetime as dt
import argparse
import json
import posixpath
import re
import subprocess
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "monitoraggio" / "ultimo-audit-statico.json"
ORIGIN = "cpcpcp106-coder.github.io"
PREFIX = "/Per-Me/"

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids=set(); self.refs=[]; self.images=[]; self.headings=[]; self.title=[]
        self._title=False;self.description=False;self.noindex=False;self.canonical=False
        self.skip=False;self.external_buttons=0
        self.figures_open=0;self.figure_closing_without_open=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="figure":self.figures_open+=1
        if a.get("id"):self.ids.add(a["id"])
        if tag in ("a","img","link","script"):
            key="href" if tag in ("a","link") else "src"
            if a.get(key):self.refs.append((tag,a[key]))
        if tag=="img":self.images.append({"src":a.get("src"),"has_alt":"alt" in a,"alt":a.get("alt")})
        if tag in ("h1","h2","h3","h4","h5","h6"):self.headings.append(tag)
        if tag=="title":self._title=True
        if tag=="a" and "skip" in a.get("class","").split():self.skip=True
        if tag=="meta":
            if a.get("name","").lower()=="description" and a.get("content"):self.description=True
            if a.get("name","").lower()=="robots" and "noindex" in a.get("content","").lower():self.noindex=True
        if tag=="link" and a.get("rel","").lower()=="canonical":self.canonical=True
    def handle_endtag(self,tag):
        if tag=="title":self._title=False
        if tag=="figure":
            if self.figures_open:self.figures_open-=1
            else:self.figure_closing_without_open+=1
    def handle_data(self,data):
        if self._title:self.title.append(data)

def resolve(source,ref):
    if ref.startswith(("mailto:","tel:","javascript:","data:")):return None,None,"action"
    u=urlsplit(ref)
    if u.scheme in ("http","https"):
        if u.netloc.lower()!=ORIGIN or not u.path.startswith(PREFIX):return None,None,"external"
        p=u.path[len(PREFIX):]
    elif u.scheme:return None,None,"external"
    else:
        p=u.path
        if p.startswith(PREFIX):p=p[len(PREFIX):]
        elif p.startswith("/"):return p,u.fragment,"outside_root"
        elif p:p=posixpath.join(posixpath.dirname(source),p)
        else:p=source
    path=posixpath.normpath(unquote(p))
    if path in ("","."):path="index.html"
    if path.endswith("/"):path+="index.html"
    if path.startswith("../"):return path,u.fragment,"outside_root"
    return path,unquote(u.fragment),"local"

def source_state():
    """Distingue la revisione Git dalla copia locale effettivamente controllata."""
    def git(*args):
        try:
            return subprocess.check_output(
                ["git", "-C", str(ROOT), *args], text=True,
                stderr=subprocess.DEVNULL, timeout=5).strip()
        except (OSError, subprocess.SubprocessError):
            return None
    commit = git("rev-parse", "HEAD")
    dirty = git("status", "--porcelain", "--untracked-files=normal")
    return {"commit": commit, "branch": git("branch", "--show-current"),
            "working_tree_modified": dirty != "" if dirty is not None else None}

def main(output=None):
    now=dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    pages=sorted(path for path in ROOT.rglob("*.html")
                 if not any(part.startswith(".") or part in {"node_modules", "_site"}
                            for part in path.relative_to(ROOT).parts))
    parsers={}
    for path in pages:
        p=Page();p.feed(path.read_text(encoding="utf-8"));parsers[path.relative_to(ROOT).as_posix()]=p
    ricette={r["id"] for r in json.loads((ROOT/"dati"/"ricette-mediterranee.json").read_text(encoding="utf-8"))["ricette"]}
    missing=[]; anchors=[]; ext=[]; local=[]; actions=0
    inventory=[];invalid_controls=[];figure_issues=[]
    for name,p in parsers.items():
        per_missing=[];per_local=0;per_ext=0
        for tag,ref in p.refs:
            target,fragment,kind=resolve(name,ref)
            if kind=="action":actions+=1;continue
            if kind=="external":ext.append((name,ref));per_ext+=1;continue
            if kind=="outside_root":
                entry={"page":name,"ref":ref,"target":target,"issue":"fuori_radice"}
                missing.append(entry);per_missing.append(entry);continue
            per_local+=1;local.append((name,ref))
            check=ROOT/target
            if check.is_dir():check=check/"index.html"
            if not check.is_file():
                entry={"page":name,"ref":ref,"target":target,"issue":"file_mancante"}
                missing.append(entry);per_missing.append(entry)
            elif fragment and target in parsers and fragment not in parsers[target].ids and not (
                target=="app/menu-mediterraneo.html" and fragment.startswith("ricetta=") and fragment[8:] in ricette
            ):
                anchors.append({"page":name,"ref":ref,"target":target,"anchor":fragment})
        text=(ROOT/name).read_text(encoding="utf-8")
        for offset,char in enumerate(text):
            if ord(char)<32 and char not in "\t\n\r\f":
                invalid_controls.append({"page":name,"codepoint":f"U+{ord(char):04X}",
                                         "line":text.count("\n",0,offset)+1})
        if p.figures_open or p.figure_closing_without_open:
            figure_issues.append({"page":name,"unclosed":p.figures_open,
                                  "closing_without_open":p.figure_closing_without_open})
        numeric=len(re.findall(r"\b\d{1,3}(?:[.,]\d+)?\s*(?:€|euro|giorni|mesi|anni|rate|%)\b|\barticolo\s+\d+|\blegge\s+n?\.?\s*\d+",text,re.I))
        inventory.append({"file":name,"title":"".join(p.title).strip(),"h1":p.headings.count("h1"),
            "images":len(p.images),"images_without_alt":sum(not x["has_alt"] for x in p.images),
            "links_local":per_local,"links_external":per_ext,"missing_local":len(per_missing),
            "noindex":p.noindex,"canonical":p.canonical,"description":p.description,
            "skip_link":p.skip,"candidate_numeric_legal_mentions":numeric})
    manifest=json.loads((ROOT/"app/manifest.webmanifest").read_text(encoding="utf-8"))
    icon_checks=[{"src":x["src"],"present":(ROOT/"app"/x["src"]).is_file(),"purpose":x.get("purpose")} for x in manifest.get("icons",[])]
    sw=(ROOT/"app/sw.js").read_text(encoding="utf-8")
    shell=re.search(r"\bSHELL\s*=\s*\[([^\]]+)\]",sw,re.S)
    shell_files=re.findall(r"['\"]([^'\"]+)['\"]",shell.group(1)) if shell else []
    menu=re.search(r"""\bMENU\s*=\s*['"]([^'"]+)['"]""",sw)
    if menu:shell_files.append(menu.group(1))
    menu_assets=re.search(r"\bMENU_ASSETS\s*=\s*\[([^\]]+)\]",sw,re.S)
    if menu_assets:shell_files.extend(re.findall(r"['\"]([^'\"]+)['\"]",menu_assets.group(1)))
    shell_missing=[]
    for src in shell_files:
        name=src.split("?")[0]
        target=ROOT/"app"/name
        if target.is_dir():target=target/"index.html"
        if not target.is_file():shell_missing.append(src)
    sitemap=(ROOT/"sitemap.xml").read_text(encoding="utf-8")
    sitemap_paths=set()
    for url in re.findall(r"<loc>([^<]+)</loc>",sitemap):
        v=urlsplit(url);p=v.path[len(PREFIX):] if v.path.startswith(PREFIX) else v.path.lstrip("/")
        p=p or "index.html"
        if p.endswith("/"):p+="index.html"
        sitemap_paths.add(p)
    indexable=set(n for n,p in parsers.items() if not p.noindex and n!="googled120465f7b693b08.html")
    failures={"broken_files":len(missing),"broken_anchors":len(anchors),
              "sitemap_missing":len(indexable-sitemap_paths),
              "sitemap_excess":len(sitemap_paths-indexable),
              "manifest_icons_missing":sum(not x["present"] for x in icon_checks),
              "sw_shell_missing":len(shell_missing),
              "invalid_html_controls":len(invalid_controls),"figure_structure":len(figure_issues)}
    report={"date_utc":now,"method":"HTMLParser sulla copia di lavoro indicata in source + risoluzione locale; verifica solamente statica",
        "source":source_state(),"status":"FAIL" if any(failures.values()) else "PASS",
        "errors":{name:count for name,count in failures.items() if count},
        "html_structure":{"invalid_controls":invalid_controls,"figure_issues":figure_issues},
        "scope":{"html_total":len(pages),"editorial_pages":len(indexable),
                 "technical_pages":len(pages)-len(indexable),
                 "guide_pages":sum(x.startswith(("debiti-guida-","agevolazioni-guida-")) or x.startswith(("aoi-","assegno-ordinario","cedolino-pensione","contributi-inps-","inps-prestazione","redditi-red-","riesame-ricorso","verbale-invalidita","come-leggere-busta","dal-lordo","ccnl-","controllare-cedolino","ore-ferie","stipendio-diminuito")) for x in parsers)},
        "links":{"local_occurrences":len(local),"external_occurrences":len(ext),
                 "external_unique":len(set(u for _,u in ext)),"actions":actions,
                 "broken_local":missing,"broken_anchors":anchors},
        "seo":{"indexable_pages":sorted(indexable),"sitemap_pages":sorted(sitemap_paths),
               "missing_from_sitemap":sorted(indexable-sitemap_paths),
               "sitemap_not_indexable":sorted(sitemap_paths-indexable)},
        "pwa_static":{"manifest_valid":True,"icons":icon_checks,"service_worker_shell_files":shell_files,
                      "missing_shell_files":shell_missing,
                      "offline_content_in_localStorage":True,
                      "installation_test_on_android":"NON_ESEGUITO",
                      "offline_test_on_android":"NON_ESEGUITO",
                      "one_icon_verified":"NON_ESEGUITO"},
        "inventario":inventory,
        "limits":["La conformita WCAG 2.2 AA non e attestata senza test visivi e di tastiera",
                  "Collegamenti esterni enumerati ma non verificati HTTP o semanticamente da questo script",
                  "Menzioni numeriche/normative non equivalgono a proposizioni atomiche verificate",
                  "Nessun test Android installazione, offline o cache effettivo"]
    }
    destination=Path(output) if output is not None else OUT
    destination.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("PER ME AUDIT STATICO",json.dumps({
        "html":len(pages),"local":len(local),"external":len(ext),
        **failures},ensure_ascii=False))
    print("REPORT",destination)
    return 1 if any(failures.values()) else 0
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path,help="Destinazione alternativa del rapporto JSON")
    raise SystemExit(main(parser.parse_args().output))
