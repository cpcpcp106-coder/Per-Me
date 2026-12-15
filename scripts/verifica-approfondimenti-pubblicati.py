"""Confronto HTTP delle pagine pubblicate con i byte collaudati; nessun JavaScript."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from urllib.parse import urljoin
from html.parser import HTMLParser
import hashlib,json,time,os

root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'monitoraggio/approfondimenti-2026-12-15-manifest.json').read_text())
base='https://cpcpcp106-coder.github.io/Per-Me/'
report={'checked_at_utc':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'status':'RUNNING','commit':os.environ.get('GITHUB_SHA'),'pages':[],'photos':[],'errors':[],'scope':'Risposte HTTP e byte sorgente; nessuna apertura degli account o dei servizi linkati e nessuna esecuzione dei contatori.'}
out=root/'monitoraggio/approfondimenti-2026-12-15-pubblico.json'
class ImageParser(HTMLParser):
 def __init__(self):super().__init__();self.main=0;self.sources=[]
 def handle_starttag(self,tag,attrs):
  if tag=='main':self.main+=1
  if tag=='img' and self.main:
   a=dict(attrs)
   if a.get('src'):self.sources.append(a['src'])
 def handle_endtag(self,tag):
  if tag=='main':self.main=max(0,self.main-1)
def get(url):
 req=Request(url,headers={'User-Agent':'Per-Me-verifica-editoriale/1.0','Cache-Control':'no-cache'})
 with urlopen(req,timeout=35) as r:return r.status,r.read(),r.geturl(),r.headers.get('Content-Type','')
photos=set()
try:
 for target in manifest['targets']:
  path=target['path'];expected=(root/path).read_bytes();want=hashlib.sha256(expected).hexdigest();url=base+path
  for attempt in range(7):
   status,data,final,typ=get(url+'?revisione='+want[:12])
   actual=hashlib.sha256(data).hexdigest()
   if status==200 and actual==want:break
   if attempt==6:raise RuntimeError('Versione pubblica diversa per '+path)
   time.sleep(10) # Solo attesa del deploy/cache per questa versione; nessun cambio di accesso.
  parser=ImageParser();parser.feed(data.decode('utf-8'));photos.update(urljoin(url,src) for src in parser.sources)
  report['pages'].append({'path':path,'http':status,'bytes_match':True,'sha256':actual,'url':final})
  out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 for url in sorted(photos):
  status,data,final,typ=get(url)
  if status!=200 or not data or not typ.lower().startswith('image/'):
   raise RuntimeError('Fotografia non verificata: '+url+' HTTP '+str(status)+' '+typ)
  report['photos'].append({'url':final,'http':status,'bytes':len(data),'content_type':typ})
 report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['errors'].append(str(error))
finally:
 out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(report,ensure_ascii=False,indent=2))
if report['status']!='PASS':raise SystemExit(1)
