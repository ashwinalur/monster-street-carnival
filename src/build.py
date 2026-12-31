import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
css,*js=[open(f).read() for f in('a.css','core.js','games.js','ads.js','app.js')]
i=lambda id,l,p,x='':f'<button class="ic" id="{id}" aria-label="{l}" {x}><svg viewBox="0 0 24 24">{p}</svg></button>'
open('carnival-arcade.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Monster Street Carnival</title>
<meta name="claude:search" content="A kids' carnival arcade game for ages 4 to 10. Tap illustrated booths to play ring toss, bop-a-monster, roll-a-ball, claw machine, a first-person roller coaster and more, win golden tickets, collect toys in a sticker-style book, eat food, design monsters, and unlock a calculator, drawing board and photo booth. Bright striped tents, friendly monsters, day and night modes.">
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
h,k=re.subn(r'<link rel="stylesheet"[^>]*>','<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Carnival"><meta name="theme-color" content="#e5322d">',h);assert k==1
h=h.replace('<style>\n','<style>\n'+faces,1).replace('<script>\n','<script>window.PHONE=1;if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.storage?.persist?.()</script>\n<script>\n',1)
h=re.sub(r'<meta name="claude:search"[^>]*>','<meta name="description" content="A free carnival arcade game for kids aged 4 to 10. No ads, no accounts, nothing to buy.">',h)
open('../index.html','w').write(h)
open('../manifest.webmanifest','w').write('{"name":"Monster Street Carnival","short_name":"Carnival","start_url":"./","scope":"./","display":"standalone","background_color":"#58c7f3","theme_color":"#e5322d","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}')
v=hashlib.sha1(h.encode()).hexdigest()[:8]
open('../sw.js','w').write('''// Offline copy. The page is fetched fresh when online; other files come from the saved copy.
const C="carnival-'''+v+'''",F=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fonts/fredoka-500.woff2","fonts/fredoka-600.woff2","fonts/lilita-one.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("carnival-")&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  if(e.request.mode==="navigate")e.respondWith(fetch(e.request).catch(()=>caches.match("./")));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
''')

# ---- iPhone/iPad app version (Capacitor): same game, no service worker, room for the notch, ads on ----
n=h.replace('<script>window.PHONE=1;if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});navigator.storage?.persist?.()</script>','<script>window.PHONE=1;window.NATIVE=1;document.documentElement.classList.add("native")</script>',1)
assert n!=h
n=n.replace('<meta name="viewport" content="width=device-width, initial-scale=1">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',1)
n=n.replace('<style>\n','<style>\nhtml.native #bar{padding-top:max(8px,env(safe-area-inset-top,0px))}html.native body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}html.native input{-webkit-user-select:text;user-select:text}html.native #view{padding-bottom:env(safe-area-inset-bottom,0px)}\n',1)
n=re.sub(r'<link rel="manifest"[^>]*>','',n)
os.makedirs('../www/fonts',exist_ok=True)
open('../www/index.html','w').write(n)
for f in('icon-180.png','icon-192.png','icon-512.png'):shutil.copy('../'+f,'../www/'+f)
for f in('fredoka-500.woff2','fredoka-600.woff2','lilita-one.woff2'):shutil.copy('../fonts/'+f,'../www/fonts/'+f)
