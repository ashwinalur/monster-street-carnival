"use strict";
/* The credit on the welcome screen. This page is public. */
const CREDIT='Dharay & Mannu';
/* ---------- helpers, save data ---------- */
const $=s=>document.querySelector(s), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0],
  clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2, W=600, H=640, KEY='monster-street-v1';
const S={t:15,toys:{},own:{},photos:[],mons:[],mi:0,dry:0,night:false,music:true,voice:true,sfx:true,vol:6,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,limit:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
if(!S.snd2){S.snd2=1;S.music=true} // music is on by default; older saves stored "off" without anyone choosing it
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const TICKET='<svg viewBox="0 0 26 20" aria-hidden="true"><path d="M1 2h24v5a3 3 0 0 0 0 6v5H1v-5a3 3 0 0 0 0-6z" fill="#e5322d"/><path d="M13 5l1.5 3.2 3.5.4-2.6 2.3.8 3.5L13 12.6l-3.200 1.800.8-3.500L8 8.600l3.500-.400z" fill="#fff"/></svg>';
const RAR=['Common','Rare','Epic','Ultra rare'], STAR=['★','★★','★★★','★★★★'];
const TOYS=[['duck','Rubber duck','🦆',0],['dino','Mini dino','🦖',0],['frog','Hoppy frog','🐸',0],['turtle','Slow turtle','🐢',0],['yoyo','Yo-yo','🪀',0],['balloon','Red balloon','🎈',0],['fish','Bubble fish','🐠',0],['car','Zoom car','🚗',0],['puzzle','Puzzle piece','🧩',0],
['robot','Wind-up robot','🤖',1],['fox','Sly fox','🦊',1],['panda','Sleepy panda','🐼',1],['octo','Hug octopus','🐙',1],['owl','Night owl','🦉',1],['kite','Sky kite','🪁',1],['guitar','Rock guitar','🎸',1],
['rocket','Neon rocket','🚀',2],['unicorn','Sparkle unicorn','🦄',2],['dragon','Baby dragon','🐉',2],['ufo','Space saucer','🛸',2],['tiger','Brave tiger','🐯',2],
['crown','Golden monster crown','👑',3],['rainbow','Pocket rainbow','🌈',3],['gem','Moon diamond','💎',3]].map(([id,n,e,r])=>({id,n,e,r}));
const ODDS={capsule:[62,27,9,2],chest:[45,30,18,7],claw0:[70,24,5,1],claw1:[35,45,16,4],claw2:[0,50,35,15]};
function rollToy(odds){
  let x=Math.random()*100,r=0; while(r<3&&(x-=odds[r])>=0)r++;
  let pool=TOYS.filter(t=>t.r===r);
  if(S.dry>=2){const fresh=TOYS.filter(t=>!S.toys[t.id]); if(fresh.length){const f=fresh.filter(t=>t.r===r); pool=f.length?f:fresh.filter(t=>t.r===fresh[0].r)}}
  return pick(pool)}
function tickets(n){S.t=Math.max(0,S.t+n);save();$('#n').textContent=S.t;const b=$('#tix');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}

/* ---------- sound ---------- */
let AC=null,out,mus,fx,nbuf,hush=null;
function audio(){ if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();mus=AC.createGain();fx=AC.createGain();out=AC.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=6;out.connect(AC.destination);mus.connect(out);fx.connect(out);
    nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vols()}catch(e){return null}}
  if(AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{}); return AC}
/* Phones only allow sound after a touch, and iPhones mute web sound when the silent switch is on
   unless the page asks for media playback. Runs on every touch, so sound also returns after a call or app switch. */
function unlock(){audio();try{if(navigator.audioSession)navigator.audioSession.type='playback';else if(/iP(hone|ad|od)/.test(navigator.userAgent)&&!hush){
    const n=4000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,s)=>[...s].forEach((q,i)=>b[o+i]=q.charCodeAt(0));w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);
    hush=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...b)));hush.loop=true}
  if(hush?.paused)hush.play().catch(()=>{})}catch(e){}
  if(S.music&&!mt)music(true)}
for(const ev of['touchend','click','keydown'])addEventListener(ev,e=>{if(!e.target.closest?.('#music'))unlock()},{capture:true,passive:true});
function vols(){if(AC){mus.gain.value=S.vol/10*.9;fx.gain.value=S.sfx?S.vol/10*2:0}}
function tone(f,d=.15,type='square',v=.12,to=f,at=0,out){if(!audio())return;const t=(out?at:AC.currentTime+at),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out||fx);o.start(t);o.stop(t+d+.02)}
function hiss(d=.15,f=1500,v=.3,at=0,to=f){if(!audio())return;const t=AC.currentTime+at,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;s.loop=true;q.type='bandpass';q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(fx);s.start(t,Math.random()*.5);s.stop(t+d)}
const snd={tap(){tone(520,.07,'triangle',.15,700)},throw(){hiss(.25,600,.2,0,1800)},hit(){tone(660,.1);tone(990,.15,'square',.1,990,.08)},miss(){tone(260,.25,'triangle',.2,150)},
  bonk(){tone(220,.12,'square',.2,90);hiss(.06,900,.3)},pop(){hiss(.09,1800,.6);tone(900,.06,'square',.1,300)},splash(){hiss(.6,900,.6,0,300)},bell(){[1568,2093,2637].forEach((f,i)=>tone(f,.9,'triangle',.15,f,i*.03))},
  jump(){tone(300,.2,'square',.1,720)},coin(){tone(988,.08);tone(1319,.25,'square',.1,1319,.07)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.2,'square',.1,f,i*.1))},grand(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.25,'square',.1,f,i*.11))},
  tick(){tone(1200,.03,'square',.06)},crunch(){for(let i=0;i<4;i++)hiss(.06,rnd(1200,2600),.6,i*.06)},slurp(){hiss(.45,500,.5,0,2400);tone(200,.45,'sine',.1,650)},boom(){hiss(.5,250,.6,0,90);hiss(.4,3500,.12,.12)},
  scream(){ // a sung "aaah": buzzy voice with wobble, shaped by the mouth's "ah" resonances
    if(!audio())return;const t=AC.currentTime+.01,D=rnd(1.300,1.700),p=rnd(.9,1.200),g=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=7;lg.gain.value=22;lfo.connect(lg);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.55,t+.07);g.gain.setValueAtTime(.55,t+D*.65);g.gain.exponentialRampToValueAtTime(.0001,t+D);g.connect(fx);
    const mix=AC.createGain();for(const k of[1,1.012]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(330*p,t);o.frequency.exponentialRampToValueAtTime(640*p,t+.22);o.frequency.setValueAtTime(640*p,t+D*.5);o.frequency.exponentialRampToValueAtTime(380*p,t+D);o.detune.value=(k-1)*1700;lg.connect(o.frequency);o.connect(mix);o.start(t);o.stop(t+D+.05)}
    const br=AC.createBufferSource(),bg=AC.createGain();br.buffer=nbuf;br.loop=true;bg.gain.value=.1;br.connect(bg);bg.connect(mix);br.start(t);br.stop(t+D+.05);lfo.start(t);lfo.stop(t+D+.05);
    for(const[f,q,v]of[[950,5,1],[1500,7,.7],[3100,9,.4],[4200,9,.18]]){const b=AC.createBiquadFilter(),a=AC.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;a.gain.value=v;mix.connect(b);b.connect(a);a.connect(g)}},click(){hiss(.05,3000,.5)}};
/* "The Farmer in the Dell" (traditional tune) - [note, eighth-beats] */
const TUNE=[[67,1],[72,2],[72,1],[72,2],[72,1],[72,5],[74,1],[76,2],[76,1],[76,2],[76,1],[76,5],[0,1],[79,3],[79,2],[81,1],[79,2],[76,1],[72,2],[74,1],[76,2],[76,1],[74,2],[74,1],[72,5]];
const BASS=[48,55,48,55,48,55,48,55,48,55,48,55,48,43,48,48];
const hz=m=>440*2**((m-69)/12);
let mt=null,mAt=0,verse=0;
function music(on){S.music=on;save();clearInterval(mt);mt=null;$('#music').setAttribute('aria-pressed',on);
  if(on&&audio()){mAt=AC.currentTime+.1;const run=()=>{if(AC.state!=='running'){mAt=Math.max(mAt,AC.currentTime+.1);return} if(mAt<AC.currentTime+1.200)loop()};run();mt=setInterval(run,200)}
  else if(mus&&AC){mus.gain.value=0;const old=mus;mus=AC.createGain();mus.connect(out);old.disconnect();vols()}}
function loop(){const b=.16,key=[0,2,5,0][verse%4],wave=['square','triangle','square','sawtooth'][verse%4],v=[.1,.22,.08,.06][verse%4];let t=mAt;
  for(const[m,l]of TUNE){if(m)tone(hz(m+key),Math.min(l,3)*b*.95,wave,v,hz(m+key),t,mus);t+=l*b}
  for(let i=0;i<16;i++){const s=mAt+b+i*3*b;tone(hz(BASS[i]+key),b*2,'triangle',.25,hz(BASS[i]+key),s,mus);for(const c of[12,16])tone(hz(48+c+key),b*.8,'triangle',.07,hz(48+c+key),s+2*b,mus)}
  mAt+=48*b;verse++}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden){AC.suspend();hush?.pause()}else AC.resume().catch(()=>{})});
try{speechSynthesis.getVoices()}catch(e){}
function say(s){try{speechSynthesis.cancel();if(!S.voice||!s)return;const vs=speechSynthesis.getVoices(),own=vs.filter(v=>v.localService&&/^en/i.test(v.lang));if(vs.length&&!own.length)return; // only voices on this device, so names are never sent away
  const u=new SpeechSynthesisUtterance(s);if(own.length)u.voice=own.find(v=>v.default)||own.find(v=>/US/.test(v.lang))||own[0];u.lang='en-US';u.rate=.95;u.pitch=1.200;u.volume=S.vol/10;speechSynthesis.speak(u)}catch(e){}}

/* The visible area in game units. Games are laid out in 600x640; anything outside that is extra scenery that fills the screen. */
let vL=0,vT=0,vR=W,vB=H,vTop=0; // vTop: just below the buttons and score
const fill=f=>{c.fillStyle=f;c.fillRect(vL,vT,vR-vL,vB-vT)}, ground=(y,f,h=vB-y)=>{c.fillStyle=f;c.fillRect(vL,y,vR-vL,h)},
  down=(x1,y1,x2,y2)=>[x1+(x2-x1)*(vB-y1)/(y2-y1),vB]; // carry a slanted edge on to the bottom of the screen
/* ---------- drawing kit: every picture uses the current context "c" ---------- */
let c;
const COL=['#ff5f6d','#ffb52e','#35c46a','#2f9df4','#a45cf0','#ff7ac0'];
function fs(f,s,w=4){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()}}
function circ(x,y,r,f,s,w){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);fs(f,s,w)}
function oval(x,y,a,b,f,s,w){c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),0,0,TAU);fs(f,s,w)}
function box(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);fs(f,s,l)}
function poly(p,f,s,w){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));if(f)c.closePath();fs(f,s,w)}
function line(x,y,x2,y2,s,w){poly([[x,y],[x2,y2]],null,s,w)}
function txt(s,x,y,z,f='#fff',o){c.font=`${z}px "Lilita One",Fredoka,sans-serif`;c.textAlign='center';c.textBaseline='middle';if(o){c.strokeStyle=o;c.lineWidth=z/5;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function emo(e,x,y,z,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle='#000';c.font=`${z}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(e,0,z*.05);c.restore()}
function grad(y,y2,...cs){const g=c.createLinearGradient(0,y,0,y2);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g}
function star(x,y,r,f,s,w){const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.48:r;p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}poly(p,f,s,w)}
function monster(x,y,s,col,o={}){ // stands on (x,y); s = half width
  c.save();c.translate(x,y);if(o.tilt)c.rotate(o.tilt);c.scale(s/50,s/50*(o.sq||1));
  const M=o.m||{};topper(M.top||'horns',col);
  if(o.wave!=null)for(const k of[-1,1]){c.beginPath();c.moveTo(k*42,-42);c.quadraticCurveTo(k*68,-50,k*70,-78+Math.sin(o.wave+k)*10);fs(null,col,15)}
  const body=()=>{c.beginPath();if(SHAPE[M.shape])return SHAPE[M.shape]();c.moveTo(-48,0);c.bezierCurveTo(-58,-70,-44,-112,0,-112);c.bezierCurveTo(44,-112,58,-70,48,0);c.quadraticCurveTo(24,-10,0,0);c.quadraticCurveTo(-24,-10,-48,0)};
  body();fs(col);c.save();body();c.clip();oval(-62,-40,34,90,'#0000001f');oval(4,-6,30,32,'#ffffff50');pattern(M.pat);c.restore();
  const Q=M.eyes||o.eyes||2,E=Q>3?2:Q,ex=E===1?[0]:E===2?[-18,18]:[-26,0,26],er=Q===4?19:E===1?20:E===2?14:11;
  for(const k of ex){circ(k,-74,er,'#fff');if(o.shut)line(k-er*.6,-74,k+er*.6,-74,'#33164d',5);else{circ(k+(o.look||0)*4,-73,er*.5,'#33164d');circ(k+(o.look||0)*4+2,-76,er*.18,'#fff')}}
  if(o.open)oval(0,-40,13,14,'#5a1034');else mouth(M.mouth);
  if(Q===5){for(const k of[-1,1])box(k*21-19,-89,38,28,[6,6,14,14],'#33164d','#fff',3);line(-4,-82,4,-82,'#33164d',6);for(const k of[-1,1])line(k*21-9,-82,k*21-3,-70,'#ffffffa0',4)}
  if(M.hat&&!o.bare)emo(M.hat,0,HATY[M.hat]||-128,62);
  c.restore()}
/* ---------- monster maker parts ---------- */
const SHAPE={square(){c.roundRect(-48,-108,96,108,[26,26,10,10])},pear(){c.moveTo(-60,-14);c.bezierCurveTo(-64,-52,-36,-60,-34,-86);c.bezierCurveTo(-32,-120,32,-120,34,-86);c.bezierCurveTo(36,-60,64,-52,60,-14);c.quadraticCurveTo(56,0,40,0);c.lineTo(-40,0);c.quadraticCurveTo(-56,0,-60,-14)},
 fluffy(){const n=13,at=(i,q)=>{const a=i*TAU/n+Math.PI/2;return[Math.cos(a)*48*q,-56+Math.sin(a)*52*q]};c.moveTo(...at(0,1));for(let i=0;i<n;i++)c.quadraticCurveTo(...at(i+.5,1.380),...at(i+1,1));c.closePath()},ghost(){c.moveTo(-48,0);c.lineTo(-48,-62);c.bezierCurveTo(-48,-128,48,-128,48,-62);c.lineTo(48,0);for(let i=0;i<3;i++)c.quadraticCurveTo(32-i*32,-22,16-i*32,0);c.closePath()}};
const HATY={'🎀':-118,'🌸':-116,'👑':-126,'🧢':-122,'⭐':-134};
function topper(t,col){for(const k of[-1,1]){if(t==='horns')poly([[k*36,-92],[k*48,-122],[k*18,-104]],'#fff3d6');if(t==='bunny'){oval(k*20,-128,11,32,col);oval(k*20,-126,5,21,'#ffffff80')}if(t==='bear'){circ(k*34,-102,17,col);circ(k*34,-102,9,'#ffffff80')}if(t==='bugs'){line(k*14,-104,k*26,-136,col,6);circ(k*26,-138,9,'#ffc928')}}
 if(t==='hair')for(let i=-2;i<3;i++)poly([[i*12-9,-100],[i*17,-138+Math.abs(i)*8],[i*12+9,-100]],'#ff9f1c');if(t==='spikes')for(let i=-2;i<3;i++)poly([[i*18-12,-94+Math.abs(i)*3],[i*22,-126+Math.abs(i)*12],[i*18+12,-94+Math.abs(i)*3]],'#35e0b0')}
function pattern(p){const f='#ffffff5c';if(p==='dots')for(const[x,y,r]of[[-34,-30,9],[34,-44,8],[-38,-96,7],[30,-100,8],[36,-12,9],[-18,-12,6],[0,-100,6]])circ(x,y,r,f);if(p==='stripes')for(let i=0;i<4;i++)box(-70,-108+i*30,140,12,0,f);if(p==='stars')for(const[x,y,r]of[[-34,-28,12],[35,-38,11],[-30,-100,9],[28,-102,10],[34,-10,8]])star(x,y,r,f);if(p==='zigzag'){for(const y of[-22,-6]){c.beginPath();for(let i=0;i<9;i++)c.lineTo(-56+i*14,y+(i%2?-8:4));fs(null,f,6)}}}
function mouth(t){if(t==='teeth'){box(-22,-50,44,18,8,'#fff','#5a1034',4);for(const x of[-9,2,13])line(x,-49,x,-33,'#5a1034',2.500);return}if(t==='ooh')return oval(0,-40,9,10,'#5a1034');if(t==='tiny'){c.beginPath();c.arc(0,-50,11,.3,Math.PI-.3);return fs(null,'#5a1034',5)}
 c.beginPath();c.arc(0,-50,18,.15,Math.PI-.15);c.closePath();fs('#5a1034');if(t==='tongue')oval(5,-34,8,11,'#ff6f91');else poly([[-9,-47],[-1,-47],[-5,-39]],'#fff')}
const PARTS={col:[...COL,'#00b8c4','#8bd13f','#f4513b','#7d6bff'],shape:['blob','square','pear','fluffy','ghost'],eyes:[1,2,3,4,5],mouth:['fang','teeth','tongue','ooh','tiny'],top:['horns','bunny','bear','bugs','hair','spikes','none'],pat:['none','dots','stripes','stars','zigzag'],hat:['','🎩','👑','🧢','🎀','🌸','⭐']};
const NAMES=[['Zig','Boo','Fuz','Wob','Glo','Mun','Snor','Pip','Gig','Blu'],['by','zle','gle','bo','ky','doo','pop','mo','wump','zy']];
const newMon=()=>({...Object.fromEntries(Object.entries(PARTS).map(([k,v])=>[k,pick(v)])),name:pick(NAMES[0])+pick(NAMES[1])});
const mon=(M,x,y,s,o)=>monster(x,y,s,M.col,{...o,m:M});
/* the player's chosen monster, or the usual one when none is made yet */
const mine=(x,y,s,col,o)=>S.mons[S.mi]?mon(S.mons[S.mi],x,y,s,o):monster(x,y,s,col,o);
function baddie(x,y,s,hat,o={}){ // a cartoon ticket thief: same size and footing as monster()
  c.save();c.translate(x,y);c.scale(s/50,s/50*(o.sq||1));
  if(o.wave!=null)for(const k of[-1,1]){c.beginPath();c.moveTo(k*34,-34);c.quadraticCurveTo(k*62,-42,k*64,-72+Math.sin(o.wave+k)*10);fs(null,'#33164d',16);c.setLineDash([5,9]);c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=16;c.lineCap='butt';c.stroke();c.setLineDash([]);circ(k*64,-78+Math.sin(o.wave+k)*10,10,'#ffdf4d')}
  const shirt=()=>{c.beginPath();c.moveTo(-46,0);c.bezierCurveTo(-48,-34,-34,-50,0,-50);c.bezierCurveTo(34,-50,48,-34,46,0);c.closePath()};
  shirt();fs('#fff');c.save();shirt();c.clip();for(let i=0;i<4;i++)c.fillStyle='#33164d',c.fillRect(-60,-44+i*14,120,7);oval(-52,-20,22,50,'#0000001f');c.restore();
  oval(0,-72,38,35,'#ffdf4d');oval(-26,-60,9,6,'#ff9f1c60');oval(26,-60,9,6,'#ff9f1c60');
  c.beginPath();c.moveTo(-39,-82);c.quadraticCurveTo(0,-94,39,-82);c.quadraticCurveTo(44,-66,20,-64);c.quadraticCurveTo(4,-64,0,-72);c.quadraticCurveTo(-4,-64,-20,-64);c.quadraticCurveTo(-44,-66,-39,-82);fs('#33164d');
  for(const k of[-17,17])if(o.shut){line(k-6,-83,k+6,-71,'#fff',4);line(k+6,-83,k-6,-71,'#fff',4)}else{oval(k,-77,10,9,'#fff');circ(k+3,-76,4.500,'#33164d')}
  if(o.open)oval(0,-51,8,8,'#5a1034');else{c.beginPath();c.moveTo(-14,-53);c.quadraticCurveTo(4,-42,17,-58);fs(null,'#5a1034',4)}
  c.beginPath();c.moveTo(-35,-90);c.bezierCurveTo(-32,-126,32,-126,35,-90);c.closePath();fs(hat);box(-39,-97,78,14,7,'#0003');box(-39,-97,78,14,7,hat);box(-39,-97,78,14,7,'#ffffff40');circ(0,-119,8,'#fff');
  if(o.loot){c.save();c.translate(44,-24);c.rotate(-.35);box(-20,-13,40,26,4,o.loot);star(0,0,8,'#fff');c.restore()}
  if(o.shut)for(let i=0;i<3;i++){const a=performance.now()/200+i*TAU/3;star(Math.cos(a)*40,-122+Math.sin(a)*10,9,'#ffc928')}
  c.restore()}
function duck(x,y,s,col='#ffd22e',flip=1){c.save();c.translate(x,y);c.scale(s*flip,s);oval(0,0,42,28,col);poly([[-36,-6],[-58,-24],[-24,-18]],col);oval(-4,4,22,13,'#0000001c');circ(26,-32,21,col);poly([[42,-36],[64,-28],[42,-22]],'#ff8a1e');circ(31,-37,4.5,'#33164d');c.restore()}
function balloon(x,y,r,col){line(x,y+r,x+4,y+r*2.100,'#fff',2);oval(x,y,r*.86,r,col);poly([[x-7,y+r+7],[x,y+r-3],[x+7,y+r+7]],col);oval(x-r*.32,y-r*.4,r*.16,r*.28,'#ffffffa0')}
function dino(x,y,s,leg=0){c.save();c.translate(x,y);c.scale(s,s);const g='#2fae57';poly([[-30,-34],[-84,-52],[-26,-8]],g);for(const[k,q]of[[-14,leg],[16,-leg]])box(k-9+q*8,-14,18,16,6,'#1f8a41');box(-36,-62,72,54,26,g);box(4,-112,62,46,18,g);box(4,-96,26,50,8,g);oval(4,-30,20,20,'#c9f2a8');for(const k of[0,1,2])poly([[-34+k*15,-52-k*5],[-24+k*15,-76-k*6],[-14+k*15,-56-k*5]],'#ffb52e');circ(44,-98,7,'#fff');circ(46,-98,3.500,'#33164d');line(48,-78,64,-80,'#1f6a35',3);line(28,-46,42,-42,'#1f8a41',8);c.restore()}
function chest(x,y,s,open=0,col='#c9702b'){c.save();c.translate(x,y);c.scale(s,s);
  if(open)box(-60,-108,120,46,[36,36,6,6],'#8f4718');box(-62,-58,124,60,8,col);box(-62,-58,18,60,4,'#ffc928');box(44,-58,18,60,4,'#ffc928');
  if(open)oval(0,-58,58,13,'#ffe98a');else{box(-64,-100,128,46,[38,38,4,4],'#db8238');box(-64,-62,128,10,2,'#ffc928');box(-14,-70,28,34,8,'#ffe27a');circ(0,-55,5,'#6b3510')}c.restore()}
function capsule(x,y,r,col,open=0){c.save();c.translate(x,y);c.beginPath();c.arc(0,open*30,r,0,Math.PI);fs('#fff');c.beginPath();c.arc(0,-open*60,r,Math.PI,0);fs(col);if(!open)box(-r,-3,r*2,7,3,'#33164d30');oval(-r*.4,-r*.45-open*60,r*.14,r*.22,'#ffffffb0');c.restore()}
function corndog(x,y,z){c.save();c.translate(x,y);c.rotate(.5);c.scale(z/100,z/100);box(-5,20,10,44,5,'#e8c58d');box(-20,-56,40,84,20,'#c8762a');box(-13,-48,9,62,5,'#e29a4b');c.beginPath();c.moveTo(-9,-40);for(let i=0;i<6;i++)c.lineTo(i%2?-9:10,-28+i*9);fs(null,'#ffd83d',6);c.restore()}
const food=(e,x,y,z)=>e==='corndog'?corndog(x,y,z):emo(e,x,y,z);
function backdrop(a,b='#fff'){const i0=Math.floor(vL/75),i1=Math.ceil(vR/75);for(let i=i0;i<i1;i++){c.fillStyle=i%2?b:a;c.fillRect(i*75,vT,76,vB-vT)}fill(S.night?'#1b1150a8':'#fff3d666');
  for(let i=i0;i<i1;i++){c.fillStyle=i%2?'#fff':a;c.beginPath();c.moveTo(i*75,vT);c.lineTo(i*75+75,vT);c.lineTo(i*75+75,48);c.arc(i*75+37.500,48,37.500,0,Math.PI);c.fill()}bulbs(16)}
function bulbs(y){for(let i=Math.floor(vL/40);i<vR/40;i++)circ(20+i*40,y,6,(Math.abs(i)+(performance.now()/400|0))%2?'#ffe27a':'#ff9f1c')}
function sky(h=H){fill(S.night?grad(vT,h,'#150c42','#4b2a8f'):grad(vT,h,'#46bdf0','#c9f1ff'));if(S.night)for(let i=0;i<70;i++)circ(vL+i*137%(vR-vL),vT+i*71%((h-vT)*.8),1+i%3*.7,'#fff');else for(const[x,y]of[[110,90],[430,140]]){circ(x,y,26,'#fff');circ(x+30,y-12,32,'#fff');circ(x+62,y,24,'#fff')}}
