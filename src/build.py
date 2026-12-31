import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
css,*js=[open(f).read() for f in('a.css','core.js','games.js','app.js')]
i=lambda id,l,p,x='':f'<button class="ic" id="{id}" aria-label="{l}" {x}><svg viewBox="0 0 24 24">{p}</svg></button>'
open('carnival-arcade.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monster Street Carnival</title>
<meta name="claude:search" content="A kids' carnival arcade game for ages 4 and up. Tap illustrated booths to play ring toss, bop the baddies, roll-a-ball, claw machine, a first-person roller coaster and more, win golden tickets, collect toys in a sticker-style book, eat food, design monsters, and unlock a calculator, drawing board and photo booth. Bright striped tents, friendly monsters, day and night modes.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Lilita+One&display=swap">
<style>
{css}</style>
</head>
<body>
<header id="bar">
{i('home','Back to the midway','<path d="M3 11.500L12 4l9 7.500M6 10v10h12V10"/>','hidden')}
<h2 id="title">Pick a booth!</h2>
<div id="tix" aria-label="Golden tickets"><svg viewBox="0 0 26 20" aria-hidden="true"><path d="M1 2h24v5a3 3 0 0 0 0 6v5H1v-5a3 3 0 0 0 0-6z" fill="#e5322d"/></svg><span id="n">15</span></div>
{i('music','Music','<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>','aria-pressed="false"')}
{i('voice','Read aloud','<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>','aria-pressed="true"')}
{i('night','Switch to night','')}
{i('grown','Grown-ups corner','<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')}
</header>
<main id="view"></main>
<div id="over" hidden></div>
<script>
{{
{chr(10).join(js)}}}
</script>
</body>
</html>
''')

# ---- phone version: installable, works offline, loads nothing from other sites ----
import re,shutil,hashlib,os
h=open('carnival-arcade.html').read()
faces=''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(fonts/{f}) format('woff2')}}\n" for n,w,f in(('Fredoka',500,'fredoka-500.woff2'),('Fredoka',600,'fredoka-600.woff2'),('Lilita One',400,'lilita-one.woff2')))
h,k=re.subn(r'<link rel="stylesheet"[^>]*>','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Carnival"><meta name="theme-color" content="#e5322d">',h);assert k==1
h=h.replace('<style>\n','<style>\n'+faces,1).replace('<script>\n','''<script>window.PHONE=1;
/* Updates: look for a new version on every open and whenever the app comes back to the front. Reload only from the welcome screen or midway, never mid-game. */
if("serviceWorker" in navigator){const sw=navigator.serviceWorker,had=!!sw.controller;let fresh=false;
  const swap=()=>{const o=document.querySelector("#over");if(fresh&&(document.querySelector("#start")||/^(#midway)?$/.test(location.hash)&&o&&o.hidden)){fresh=false;location.reload()}};
  sw.addEventListener("controllerchange",()=>{if(had){fresh=true;swap()}});addEventListener("hashchange",()=>setTimeout(swap,50));
  sw.register("sw.js").then(r=>{r.update().catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{})}
navigator.storage?.persist?.()</script>\n<script>\n''',1)
h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="description" content="A free carnival arcade game for kids aged 4 and up. No ads, no accounts, nothing to buy.">',h)
h=h.replace('initial-scale=1"','initial-scale=1,viewport-fit=cover"',1);open('../index.html','w').write(h)
open('../manifest.webmanifest','w').write('{"name":"Monster Street Carnival","short_name":"Carnival","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"background_color":"#58c7f3","theme_color":"#e5322d","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}')
v=hashlib.sha1(h.encode()).hexdigest()[:8]
open('../sw.js','w').write('''// Offline copy. The page is fetched fresh when online; other files come from the saved copy.
const C="carnival-'''+v+'''",F=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fonts/fredoka-500.woff2","fonts/fredoka-600.woff2","fonts/lilita-one.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("carnival-")&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  if(e.request.mode==="navigate")e.respondWith(fetch(e.request.url,{cache:"no-cache"}).catch(()=>caches.match("./")));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
''')
