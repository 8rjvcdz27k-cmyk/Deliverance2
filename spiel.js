'use strict';
// Deliverance, Testversion. Gerechnet wird in Spielpunkten 568 x 262, gezeigt in 1704 x 786.
const BW=1704,BH=786,W=568,H=262,PX=150,G0=229,EB=[33,103,173],BPS=318,M_JE=36,Z='a/';
const CV=document.getElementById('c'),X=CV.getContext('2d'),SV=document.createElement('canvas');SV.width=W;SV.height=H;const S=SV.getContext('2d');
CV.width=BW;CV.height=BH;X.imageSmoothingEnabled=false;S.imageSmoothingEnabled=false;
const TV=document.createElement('canvas');TV.width=320;TV.height=230;const TX=TV.getContext('2d');TX.imageSmoothingEnabled=false;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,gl=v=>{v=cl(v,0,1);return v*v*(3-2*v)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),wahl=a=>a[Math.random()*a.length|0],sin=Math.sin,cos=Math.cos,PI=Math.PI;
// ---------------------------------------------------------------- Inhalte
const FIG=[{id:'namenlos',n:'Der Namenlose',t:'Er kennt seinen Namen nicht mehr.',p:0},{id:'neonwolf',n:'Neonwolf',t:'Startskin des Namenlosen.',p:0},{id:'jeanswolf',n:'Jeanswolf',t:'Startskin des Namenlosen.',p:0},{id:'violence',n:'Violence',t:'Rennt auf alles zu, was noch steht.',p:900},{id:'zensiert',n:'Briareos',t:'Tartaros, unter allem.',p:1400,z:1}];
const WAF=[{n:'Rostiges Kurzschwert',t:'Einfach und schnell genug.',d:1,cd:.19,p:0},{n:'Langes Messer',t:'Sehr schnell, Kombos halten länger.',d:.9,cd:.155,k:2,p:0},{n:'Hellebarde',t:'Weite Klinge, etwas langsamer.',d:1.6,cd:.25,p:350},{n:'Zweihänder',t:'Schwer. Am Boss am stärksten.',d:2.2,cd:.29,p:600},{n:'Blutrichter',t:'Gehört Violence.',d:1.9,cd:.24,p:0,nur:3},{n:'Hundert Hände',t:'Seine eigenen Hände. Jeder Hieb wird etwas anderes.',d:1.6,cd:.25,p:0,nur:4}];
const ZAU=[{id:'blut',n:'Blutopfer',t:'Kostet 1 Herz. Jeder Hieb schießt Blut auf alle drei Ebenen.',s:'Es fließt, also gehört es dir.',dau:8.2,cd:50,p:0},{id:'haende',n:'Die Zuständigen',t:'Halten drei Treffer für dich aus.',s:'Drei sind zuständig. Danach ist niemand mehr zuständig.',dau:18,cd:40,p:0},{id:'tauben',n:'Taubengericht',t:'30 Tauben treffen Gegner auf allen Ebenen.',s:'Raben waren aus. Es wurden Tauben geschickt.',dau:5.6,cd:40,p:250},{id:'glocke',n:'Glockenschlag',t:'Zerstört dreimal alle Geschosse.',s:'',dau:3.5,cd:35,p:200},{id:'echo',n:'Du, aus dem Gedächtnis',t:'Wiederholt 40 Sekunden lang, was du zuletzt getan hast.',s:'Das hast du vorhin gemacht. Es wurde aufgehoben.',dau:40,cd:90,p:400}];
const WELT=[{n:'Verfluchtes Dorfland',teile:8,v:1},{n:'Stadt der Kathedrale',teile:9,v:1.05}];
// ---------------------------------------------------------------- Speichern
const KEY='deliverance-test-1',NEU={v:1,m:0,fig:0,waf:0,zau:0,frei:{f:[0,1,2],w:[0,1],z:[0,1]},best:{m:0,k:0,t:0,b:0},mus:.6,ger:.8,wack:1,links:0,bonus:0,intro:0,laeufe:0,lauf:null,lied:0};
let SP=JSON.parse(JSON.stringify(NEU)),speicherOk=true;
function laden(){try{const q=localStorage.getItem(KEY);if(q)uebernimm(JSON.parse(q))}catch(e){speicherOk=false}}
function uebernimm(q){const n=JSON.parse(JSON.stringify(NEU));for(const k in n)if(k in q)n[k]=q[k]&&typeof q[k]==='object'&&!Array.isArray(q[k])&&n[k]?Object.assign(n[k],q[k]):q[k];SP=n}
function sichern(){try{localStorage.setItem(KEY,JSON.stringify(SP));speicherOk=true}catch(e){speicherOk=false}}
// ---------------------------------------------------------------- Bilder
// Dateien liegen einzeln im Ordner a oder zusammen in wenigen Paketen (App-Fassung)
const PK={},ur=n=>PK[n]||Z+n;
async function pakete(L){let n=0;for(const p of L){const r=await fetch(p);if(!r.ok)throw p;const b=await r.arrayBuffer(),k=new DataView(b).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k)));for(const [f,t,o,l] of I)PK[f]=URL.createObjectURL(new Blob([new Uint8Array(b,4+k+o,l)],{type:t}));lade=++n/L.length*.6}}
const BI={};let D,U,HA;
function bild(n){return BI[n]||(BI[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{BI[n]=i;ok(i)};i.onerror=()=>{delete BI[n];no(n)};i.src=ur(n+'.webp')}))}
const da=n=>BI[n] instanceof Image?BI[n]:null;
const js=n=>fetch(ur(n+'.json')).then(r=>{if(!r.ok)throw n;return r.json()});
const FJ={};async function figur(f,w){const n=`f_${FIG[f].id}_${w>3?4:w}`;if(!FJ[n])FJ[n]=await js(n);await bild(n);return n}
function spr(c,img,q,x,y,fl){if(!img||!q)return;x=Math.round(x-q[4]);y=Math.round(y-q[5]);if(fl){c.save();c.translate(x+q[4]*2|0,0);c.scale(-1,1);c.drawImage(img,q[0],q[1],q[2],q[3],0,y,q[2],q[3]);c.restore()}else c.drawImage(img,q[0],q[1],q[2],q[3],x,y,q[2],q[3])}
const teil=(n,a,i)=>{const d=D[n],e=d.a[a];return d.t[e[0]+((i|0)%e[1]+e[1])%e[1]]};
function dreh(img,q,x,y,w,g=1){S.save();S.translate(Math.round(x),Math.round(y));S.rotate(w);S.scale(g,g);S.drawImage(img,q[0],q[1],q[2],q[3],-Math.round(q[4]),-Math.round(q[5]),q[2],q[3]);S.restore()}
// ---------------------------------------------------------------- Ton
let AC=null,gM,gG,quelle=null,liedN='';const TO={};
function tonAn(){if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A();gM=AC.createGain();gG=AC.createGain();gM.connect(AC.destination);gG.connect(AC.destination);laut();AC.resume().catch(()=>{});for(const n of GER)puffer('g_'+n+'.wav');if(liedN){const l=liedN;liedN='';musik(l)}}catch(e){AC=null}}
const GER='hieb0 hieb1 hieb2 treffer bosstreffer muenze sprung doppel landung schmerz urne glocke siegel pauke taube blut knopf kerze hebel walze gewinn tod warnung schild'.split(' ');
function laut(){if(AC){gM.gain.value=SP.mus*.55;gG.gain.value=SP.ger*.8}}
function puffer(n){return TO[n]||(TO[n]=fetch(ur(n)).then(r=>r.arrayBuffer()).then(b=>new Promise((o,e)=>AC.decodeAudioData(b,o,e))).then(b=>TO[n]=b).catch(()=>{delete TO[n]}))}
function ton(n,v=1,r=1){if(!AC||!SP.ger)return;const b=TO['g_'+n+'.wav'];if(!(b instanceof AudioBuffer))return;const q=AC.createBufferSource(),g=AC.createGain();q.buffer=b;q.playbackRate.value=r;g.gain.value=v;q.connect(g);g.connect(gG);q.start()}
function musik(n){if(liedN===n)return;liedN=n;if(!AC)return;const alt=quelle;quelle=null;if(alt){alt.g.gain.setTargetAtTime(0,AC.currentTime,.25);setTimeout(()=>{try{alt.q.stop()}catch(e){}},1200)}if(!n)return;Promise.resolve(puffer(n+'.mp3')).then(b=>{if(liedN!==n||!(b instanceof AudioBuffer))return;const q=AC.createBufferSource(),g=AC.createGain();q.buffer=b;q.loop=true;g.gain.value=0;g.gain.setTargetAtTime(1,AC.currentTime,.3);q.connect(g);g.connect(gM);q.start();quelle={q,g}})}
// ---------------------------------------------------------------- Schrift und Tafeln
function text(t,x,y,g=34,{f='#fff4d0',lo='#e0a860',a='left',o=Math.max(3,g*.1),al=1}={}){X.save();X.globalAlpha=al;X.font=g+'px Deliverance, serif';X.textAlign=a;X.textBaseline='alphabetic';X.lineJoin='round';X.lineWidth=o*2;X.strokeStyle='#140a1c';X.strokeText(t,x,y+2);const v=X.createLinearGradient(0,y-g*.75,0,y);v.addColorStop(0,f);v.addColorStop(.55,f);v.addColorStop(1,lo);X.fillStyle=v;X.fillText(t,x,y);X.restore()}
const breit=(t,g)=>{X.font=g+'px Deliverance, serif';return X.measureText(t).width};
function zeilen(t,g,b){const L=[];let z='';for(const w of t.split(' ')){const n=z?z+' '+w:w;if(breit(n,g)>b&&z){L.push(z);z=w}else z=n}L.push(z);return L}
function tafel(x,y,w,h,{f='#241c52',r='#f0b83c',i='#38b0a8',al=.93,e=1}={}){x|=0;y|=0;w|=0;h|=0;X.save();X.globalAlpha=al;const v=X.createLinearGradient(0,y,0,y+h);v.addColorStop(0,heller(f,1.18));v.addColorStop(1,heller(f,.78));X.fillStyle=v;X.fillRect(x,y,w,h);X.globalAlpha=1;X.lineWidth=3;for(const [k,c] of [[1.5,'#160c22'],[4.5,r],[7.5,heller(r,.62)],[10.5,'#160c22']]){X.strokeStyle=c;X.strokeRect(x+k,y+k,w-2*k,h-2*k)}if(e&&w>120&&h>70)for(const sx of[0,1])for(const sy of[0,1])[30,21,12].forEach((l,k)=>{X.fillStyle=k%2?r:i;X.fillRect(sx?x+w-12-l:x+12,sy?y+h-18-k*6:y+12+k*6,l,6)});X.restore()}
const heller=(c,k)=>{const n=parseInt(c.slice(1),16);return `rgb(${cl((n>>16)*k,0,255)|0},${cl((n>>8&255)*k,0,255)|0},${cl((n&255)*k,0,255)|0})`};
let KN=[];     // sichtbare Knoepfe: x,y,w,h,Funktion
function knopf(t,x,y,w,h,fn,{f='#d8443c',g=34,aus=0}={}){tafel(x-w/2,y-h/2,w,h,{f:aus?'#3a3458':f,r:aus?'#8a7ab8':'#ffd860',al:1,e:0});text(t,x,y+g*.34,g,{a:'center',f:aus?'#b0a8c8':'#fff4d0',lo:aus?'#8a80a8':'#ffd890'});if(fn)KN.push([x-w/2,y-h/2,w,h,fn])}
function ui(n,x,y,g=3,a=.5,b=.5,al=1,sil){const i=da('u_'+n);if(!i)return;const w=i.width*g,h=i.height*g;X.save();X.globalAlpha=al;if(sil)X.filter='brightness(.25)';X.drawImage(i,x-w*a|0,y-h*b|0,w,h);X.restore()}
function ding(n,x,y,g=3,i=0,buch='dinge'){const q=D[buch].a?teil(buch,n,i):0,m=da(buch);if(q&&m)X.drawImage(m,q[0],q[1],q[2],q[3],x-q[2]*g/2|0,y-q[3]*g/2|0,q[2]*g,q[3]*g)}
function dunkel(a=.55){X.fillStyle=`rgba(10,5,20,${a})`;X.fillRect(0,0,BW,BH)}
const zahl=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.'),zeit=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
// ---------------------------------------------------------------- Zustand
let ST='lade',T=0,ZT=0,lade=0,R=null,fehl='',tab=0,meld='',meldT=0;
function geh(s){ST=s;ZT=0;KN=[]}
function sage(t){meld=t;meldT=2.4}
// ================================================================ LAUF
function neuerLauf(ab){
  const l=ab||{};R={w:l.w||0,D:0,c0:0,chunks:[],E:[],P:[],V:[],PT:[],HF:[],MZ:[],y:0,vy:0,rel:0,halt:0,sw:0,spr:0,dopp:0,herz:l.herz??3,max:3,muenz:l.muenz||0,mj:l.mj||[0,0],toete:l.toete||0,zt:l.zt||0,met:l.met||0,kombo:0,kt:0,hk:l.hk||0,brief:l.brief||0,bosse:l.bosse||0,kerze:l.kerze||0,inv:0,an:null,at:-9,ai:-1,puf:0,phase:0,luftT:0,wack:0,stop:0,boss:null,zu:-99,zakt:null,zb:0,rec:[],ende:0,urn:l.urn||0,tief:0,blitz:0,titelT:3.2,bonus:SP.bonus,schritt:0,lehr:0,fig:SP.fig,waf:SP.waf};
  if(R.bonus&&!ab){SP.bonus=0;sichern()}
  R.zw=ZAU[SP.zau];R.FN=`f_${FIG[SP.fig].id}_${SP.waf>3?4:SP.waf}`;R.F=FJ[R.FN];R.WA=WAF[SP.waf];R.reich=R.F.reich;R.lehr=SP.intro?0:1;chunk();chunk();SP.lauf=null;sichern();musik('m_lauf'+R.w);geh('lauf')}
async function starte(ab){geh('warte');try{await figur(SP.fig,SP.waf);await Promise.all(weltBilder(ab?ab.w:0));neuerLauf(ab)}catch(e){sage('Laden hat nicht geklappt. Bitte noch einmal.');geh('home')}}
function weltBilder(w){const L=D.welten[w].l.map(q=>bild(q[0].slice(0,-5)));for(const p of D.welten[w].p)L.push(bild(p[0].slice(0,-5)));for(const j of[0,1,2])L.push(bild(`g${w}${j}`));for(const b of[0,1])L.push(bild(`b${w}${b}`));return L}
const anteil=()=>R.chunks.length-R.c0;
function chunk(){        // naechster Streckenabschnitt, 2048 Bodenpunkte lang
  const i=R.chunks.length,n=i-R.c0,w=D.welten[R.w],mu=D.muster[R.w],ruhig=n>=WELT[R.w].teile||n===0||(R.lehr&&n<2);let ma=0;
  if(!ruhig)for(let g=0;g<w.g.length;g++)if(rnd()<(R.lehr&&n<2?.0:.62))ma|=1<<g;
  R.chunks.push({ma,ruhig});if(ruhig)return;const m=wahl(mu[ma]),x0=i*2048;
  for(const [t,l] of m){if(R.w===0&&n<3&&rnd()<.25)continue;R.E.push({l,d:x0+BPS*t,ph:rnd(9),z:0})}
  if(rnd()<.55){for(let v=0;v<12;v++){const x=x0+rnd(250,1850);if(w.g.every((g,q)=>!(ma>>q&1)||x<g[0]+x0-160||x>g[0]+g[1]+x0+90)&&m.every(([t,l])=>l||Math.abs(x0+BPS*t-x)>130)){R.V.push({d:x,a:'urne'});break}}}
}
const loch=d=>{const c=R.chunks[Math.floor(d/2048)];if(!c)return null;const x=((d%2048)+2048)%2048,g=D.welten[R.w].g;for(let q=0;q<g.length;q++)if(c.ma>>q&1&&x>g[q][0]+7&&x<g[q][0]+g[q][1]-7)return [g[q][0]+Math.floor(d/2048)*2048,g[q][1]];return null};
function blut(x,y,n=26,c){for(let i=0;i<n;i++){const a=rnd(6.28),v=rnd(30,230);R.PT.push({x,y:y+rnd(-10,10),vx:cos(a)*v+60,vy:sin(a)*v-60,l:rnd(.3,.75),c:c||wahl(['#4a0a12','#7c1018','#ac1a22','#d23a34'])})}}
function wackel(s){if(SP.wack)R.wack=Math.max(R.wack,s)}
function kombo(){R.kombo++;R.kt=R.WA.k||1.5;R.hk=Math.max(R.hk,R.kombo);if(R.kombo%10===0){geld(PX+30,G0-R.y-40,Math.min(8,1+R.kombo/10|0));ton('muenze',.8,1.2)}}
function geld(x,y,n){for(let i=0;i<n;i++)R.MZ.push({x,y,vx:rnd(20,130),vy:rnd(-210,-90),t:rnd(.45,.8),p:rnd(8)})}
const ex=e=>e.x!==undefined?e.x:PX+30+(e.d-R.D)/BPS*(e.l?400:245);
function toete(e,sch=0,hieb){if(e.z)return;e.z=1;const x=ex(e),y=G0-EB[e.l],n=`g${R.w}${e.l}`,q=D[n].t[(T*15+e.ph*3|0)%12];R.HF.push({n,q,x,y:e.l?y:G0,vx:90+sch,vy:-175,s:rnd()<.5?1:-1,h:0,t:0},{n,q,x,y:e.l?y:G0,vx:25+sch,vy:-45,h:1,t:0});R.HF[R.HF.length-1].s=R.HF[R.HF.length-2].s;blut(x,y);geld(x,y,2*(R.bonus?2:1));R.toete++;kombo();ton('treffer',.8,rnd(.92,1.1));wackel(.5);if(hieb){R.stop=.028;if(R.y>3){R.vy=150;R.sw=.44;R.rel=1}}}
function springe(){if(R.ende)return;const l=loch(R.D);if(R.y<=0&&(!l||R.y>-10)&&!R.spr){R.vy=714;R.y=Math.max(R.y,.1);R.spr=1;R.halt=1;R.rel=0;R.sw=0;ton('sprung',.7);R.PT.push(...staub(6))}else if(!R.dopp&&(R.y>0||l)){R.vy=620;if(R.y<.1)R.y=.1;R.dopp=1;R.spr=1;R.halt=1;R.rel=0;R.sw=0;R.ring={t:0,y:R.y};ton('doppel',.7)}else if(R.boss&&R.boss.haft&&R.y>0){R.vy=430;R.halt=0;R.rel=1;R.sw=0;ton('doppel',.4,1.2)}if(R.lehr===1)R.lehr=2}
const staub=n=>Array.from({length:n},()=>({x:PX+rnd(-14,14),y:G0-2,vx:rnd(-90,10),vy:rnd(-70,-15),l:rnd(.15,.4),c:wahl(['#6a5c50','#8a7a68','#4a4038'])}));
function losgelassen(){if(R&&R.halt){R.halt=0;if(R.vy>0&&!R.rel){R.vy*=.42;R.rel=1}}}
function schlage(){if(R.ende)return;if(R.at>=0&&R.at<R.WA.cd){R.puf=1;return}
  R.ai=(R.at>=0&&R.at<.62&&R.ai>=0)?(R.ai+1)%R.F.nm:0;R.at=0;R.puf=0;R.an={k:(R.y>3?'l':'b')+R.ai,f:R.ai?1:3,neu:1};R.tr=new Set();R.hiebe=(R.hiebe||0)+1;ton('hieb'+(R.ai%3),.55,rnd(.92,1.08));R.rec.schlag=1;
  if(R.zakt&&R.zakt.id==='blut')R.zakt.J.push({t:0,y:R.y+38});if(R.waf===5){const f=HA.folge[(R.hiebe*5+(rnd(3)|0))%HA.folge.length];R.hand={t:0,u:f[0],f:f[1]}}if(R.lehr===3)R.lehr=4}
function zaubere(){const z=R.zw;if(R.ende||R.zakt||(R.zu>=0&&R.zu<z.cd))return;if(z.id==='blut'){if(R.herz<2){sage('Dafür brauchst du mindestens 2 Herzen');return}R.herz--;wackel(1.6);ton('blut');blut(PX,G0-R.y-40,70)}
  R.zakt={id:z.id,t:0,J:[],h:3,V:[],ringe:0,rec:null,bt:0,tr:new Set()};R.zu=0;R.zn=2.6;const k=R.zakt;
  if(z.id==='tauben'){for(let i=0;i<30;i++)k.V.push({l:i%3,t:.2+.115*i,k:(i*3+1)%4,z:0,r:rnd(),i});ton('taube')}
  if(z.id==='haende')ton('schild');if(z.id==='echo'){k.rec=R.rec.slice(-2400);while(k.rec.length<2400)k.rec=k.rec.concat(zufall(2400-k.rec.length));ton('kerze',.8,.7)}}
function zufall(n){const L=[];let y=0,v=0,h=0,f=0,at=0,ai=0;for(let i=0;i<n;i++){if(y<=0&&rnd()<.012){v=wahl([430,560,714])}if(v||y>0){v-=(v>0?1700:2200)/60;y=Math.max(0,y+v/60);if(!y)v=0}let s=0;if(at<=0&&rnd()<.05){at=15;ai=(ai+1)%R.F.nm;s=1}let fr;if(at>0){fr=R.F.a[(y>3?'l':'b')+ai][0]+15-at;at--}else{f+=24/(R.F.cyl*60);fr=y>3?R.F.a[v>0?'hoch':'fall'][0]+(f/2|0)%12:R.F.a.lauf[0]+(f|0)%24}L.push([y,fr,s])}return L}
function verletzt(n=1,wo){if(R.inv>0||R.ende||(R.zakt&&R.zakt.id==='blut'&&R.zakt.t>6.3))return false;const z=R.zakt;if(z&&z.id==='haende'&&z.h>0){z.h--;R.inv=.7;ton('schild');wackel(.8);blut(PX+40,G0-R.y-40,34,'#c8b4ac');if(!z.h)z.t=Math.max(z.t,17.6);return true}
  R.herz-=n;R.inv=1.5;R.kombo=0;R.blitz=.25;wackel(1.8);ton('schmerz');blut(PX,G0-R.y-36,30);if(R.herz<=0){R.herz=0;stirb('herz')}return true}
function stirb(a){if(R.ende)return;R.ende=.001;R.tod=a;ton('tod',.9);musik('');if(a==='loch')R.herz=0}
// ---------------------------------------------------------------- Boss
function bossStart(){const b=rnd()<.5?0:1,d=D[`b${R.w}${b}`];R.E=R.E.filter(e=>e.z);R.boss={n:`b${R.w}${b}`,d,hp:0,x:760,z:0,ph:'karte',t:0,rund:0,k:-1,s:0,O:[],vz:0,treff:0,blitz:0,stoss:0,haft:0,siegel:d.ns,q:[]};R.boss.max=[26,38][R.w];R.boss.hp=R.boss.max;musik('m_boss'+R.w);ton('pauke')}
const RX=436;
function bossTreffer(sch,x,y){const B=R.boss;if(!B||B.tot)return;B.hp-=sch;B.blitz=.06;B.stoss=8;B.letzt=T;ton('bosstreffer',.75,rnd(.9,1.1));blut(x,y,22);wackel(.7);kombo();geld(x,y,1);const s=Math.ceil(B.hp/B.max*B.d.ns);if(s<B.siegel&&B.hp>0){B.siegel=s;B.bruch=1.1;ton('siegel');wackel(1.6);for(let i=0;i<46;i++){const a=i*.1366;R.PT.push({x,y,vx:cos(a)*rnd(120,320),vy:sin(a)*rnd(120,280)-60,l:rnd(.5,1),c:'#ffe28c'})}geld(x,y,6)}
  if(B.hp<=0){B.tot=.001;R.O=[];B.O=[];ton('siegel',1,.7);musik('');wackel(2.4);R.stop=.12;R.inv=9}}
function schuss(o){R.boss.O.push(Object.assign({t:0,r:16,b:0},o))}
function fern(B,dt){        // drei Fernangriffe, jeder mit eigenem Bild
  const k=B.k,art=B.d.art[k][0],s=B.s,p=B.s-dt,n=B.d.s[k],bei=t=>p<t&&s>=t,q=B.d.q[k],sx=B.x-q[0],sy=G0-B.z+q[1];
  const ziel=()=>{let l=0;EB.forEach((e,i)=>{if(Math.abs(e-R.y-33)<Math.abs(EB[l]-R.y-33))l=i});return l};
  if(art==='geschoss'||art==='wechsel')for(let i=0;i<(art==='wechsel'?4:3);i++)if(bei(.05+i*(art==='wechsel'?.46:.56))){let l=ziel();if(rnd()<.35)l=rnd(3)|0;if(l===B.ll&&rnd()<.5)l=(l+1)%3;B.ll=l;schuss({n:n[i%n.length],x:sx,y:sy,sy,sx,l,vx:-(art==='wechsel'?440:400),a:'flug'});ton('warnung',.5,1.4)}
  if(art==='welle')for(const t of[0,.95])if(bei(t)){schuss({n:n[0],x:sx-20,y:G0-14,vx:-400,a:'boden',r:20,h:30});wackel(1);ton('pauke',.5)}
  if(art==='felsen')for(const t of[0,.85])if(bei(t)){schuss({n:n[0],x:sx-30,y:G0-18,vx:-330,a:'rollt',r:16,h:30});ton('pauke',.4,1.3)}
  if(art==='griff')for(const t of[-.5,.62])if(bei(t))[2,74,-62,146].forEach((x,i)=>schuss({n:n[0],x:PX+x,y:G0,a:'waechst',w:.62+i*.07,d:.42,r:20,h:44,ph:i*3}));
  if(art==='saeulen')for(const t of[-.4,.75])if(bei(t))for(let i=0;i<5;i++)schuss({n:n[0],x:PX+235-i*66,y:G0,a:'waechst',w:.42+i*.15,d:.34,r:20,h:50,ph:i*2});
  if(art==='bumerang'&&bei(0)){schuss({n:n[0],x:sx,y:sy,sx,sy,a:'bume',r:18});ton('hieb0')}
  if(art==='meteor'||art==='regen'){const L=art==='meteor'?[-.45,.45]:[-.45,.15,.75];L.forEach((t,i)=>{if(bei(t))schuss({n:n[0],x:PX+(art==='meteor'?150:120+40*(i%2)),y:-30,a:'faellt',w:.6,l2:B.d.l[k]||'feuer',r:18,h:34,sch:art==='meteor'?250:40})})}
  if(art==='horde')[[.0,0],[.42,1],[.9,2],[1.35,1],[1.6,0]].forEach(([t,l])=>{if(bei(t))R.E.push({l,x:W+50,d:0,vx:-390,ph:rnd(9),z:0})});
  if(art==='strahlt'&&bei(-.55)){schuss({a:'strahl',x:sx,y:G0-28,w:.6,d:.5,n:n[0],n2:n[1]});ton('warnung')}
}
function bossSchritt(dt){const B=R.boss,F=B.d;B.t+=dt;B.blitz-=dt;B.stoss*=.86;if(B.bruch>0)B.bruch-=dt;B.haft=0;
  if(B.tot){B.tot+=dt;if(B.tot>.25&&Math.random()<.5)blut(B.x+rnd(-60,60),G0-B.z-rnd(20,130),10);if(B.tot>1.7&&!B.lohn){B.lohn=1;geld(B.x>400?400:B.x,G0-80,24+14*R.w);R.herz=Math.min(R.max,R.herz+1);R.bosse++;ton('gewinn');wackel(1.5)}if(B.tot>4)weiter();return}
  if(B.ph==='karte'){if(B.t>2.5){B.ph='rein';B.t=0}return}
  if(B.ph==='rein'){B.x=lerp(760,RX,gl(B.t/1));B.z=24*F.flug;if(B.t>1.2){B.ph='fern';B.k=0;B.s=-.75;B.sag=1.6}return}
  if(B.ph==='fern'){B.s+=dt;B.sag-=dt;const hz=24*F.flug+(F.flug?4*sin(T*3):0);B.z+=(hz-B.z)*.1;B.x+=(RX-B.x)*.1;fern(B,dt);if(B.s>1.75){if(B.k<2){B.k++;B.s=-.75;B.sag=1.6}else if(B.s>2.3){B.ph='nah';B.k=-1;B.t=0;B.i=0;plan(B)}}return}
  // Nahphase: Anlaeufe, dann haengt man an ihm
  const q=B.q[B.i];if(!q){B.ph='rein';B.t=.2;B.x=760;B.rund++;return}
  if(B.t===dt||B.neu!==B.i){B.neu=B.i;B.gt=0;if(q.a==='sturm'){ton('pauke',.7,.9);B.warn=.0}}
  const u=B.t/q.d;q.p(B,u,dt);B.nahkampf=q.a==='sturm'||q.a==='haft';if(q.a==='haft')B.haft=1;if(u>=1){B.i++;B.t=0}
}
function plan(B){const F=B.d,NX=PX+F.nah,hoe=F.flug?[0,38,72]:F.weg==='seil'?[0,30,60]:[0,0,0],v=1+B.rund*.08,P=[];
  const sturm=(e,von,nach,d)=>P.push({a:'sturm',d:d/v,p:(b,u)=>{const h=hoe[e];b.x=lerp(von,nach,u);b.z=F.weg==='sprung'?150*sin(u*PI)*(e===2?1:0):F.weg==='seil'?90*Math.abs(cos(u*PI)):h;if(Math.random()<.5&&b.z<8)R.PT.push({x:b.x+rnd(-50,50),y:G0-2,vx:rnd(-90,40),vy:rnd(-120,-40),l:.4,c:wahl(['#6a5c50','#8a7a68','#4a4038'])});if(u<.5)wackel(.25)}}),weg=d=>P.push({a:'weg',d,p:b=>{b.x=-900}});
  P.push({a:'holt',d:.55,p:(b,u)=>{b.x=RX+26*gl(u);b.sag=0}});
  sturm(F.flug?2:F.weg==='sprung'?0:1,RX+26,-210,.95);weg(.75);sturm(1,-190,W+170,1.5);weg(.5);
  if(F.weg==='taucht')P.push({a:'auf',d:.45,p:(b,u)=>{b.x=NX+40;b.z=-190*(1-gl(u))}});else P.push({a:'kommt',d:1.05,p:(b,u)=>{b.x=lerp(W+170,NX+10,1-(1-u)**2);b.z=F.flug?lerp(60,8,u):0}});
  P.push({a:'haft',d:3.1,p:(b,u,dt)=>{b.x=NX+10*u+22*sin(u*9)*Math.min(1,u*5);b.z=(F.flug||F.weg==='seil'||F.weg==='taucht'?56:26)*gl((u-.25)/.6);b.haft=1}});
  P.push({a:'rueck',d:.7,p:(b,u)=>{b.x=lerp(NX+10,W+200,u*u);b.z=lerp(b.z,24*F.flug,.1)}});B.q=P}
function weiter(){       // naechste Welt oder geschafft
  R.boss=null;R.inv=2.5;if(R.w+1<WELT.length){const w=R.w+1;R.wechsel=.001;Promise.all(weltBilder(w)).then(()=>{R.w=w;R.c0=R.chunks.length;R.D=R.c0*2048;R.E=[];R.V=[];R.chunks.length=R.c0;chunk();chunk();R.wechsel=0;R.titelT=3.2;musik('m_lauf'+w);R.sicher=w})}else{R.geschafft=1;R.ende=.001;R.tod='sieg'}}
// ---------------------------------------------------------------- ein Sechzigstel
function schritt(dt){
  if(R.stop>0){R.stop-=dt;return}
  if(R.wechsel)return;
  R.zt+=R.ende?0:dt;R.titelT-=dt;R.zn-=dt;R.blitz-=dt;if(R.inv>0)R.inv-=dt;
  const B=R.boss,v=WELT[R.w].v*(1+.05*Math.min(1,anteil()/9));
  if(R.ende){R.ende+=dt;if(R.tod==='loch'){R.y+=R.vy*dt;R.vy-=2200*dt}else if(R.tod==='herz'){if(R.y>0){R.vy-=2000*dt;R.y=Math.max(0,R.y+R.vy*dt)}if(R.ende<.7)R.D+=BPS*dt*(1-R.ende/.7)}else R.D+=BPS*dt;teilchen(dt);if(R.ende>(R.tod==='sieg'?.8:1.3)){if(R.tod!=='sieg'&&!R.kerze){R.kt2=5;geh('kerze');ton('kerze')}else fertig()}return}
  R.D+=BPS*v*dt;R.met+=BPS*v*dt/M_JE;
  while(R.D+1700>R.chunks.length*2048)chunk();
  if(!B&&Math.floor(R.D/2048)-R.c0>=WELT[R.w].teile&&R.E.every(e=>e.z||ex(e)<-40)){bossStart()}
  // Sprung
  if(R.y>0||R.vy>0){R.sw-=dt;const g=R.sw>0&&R.vy<=150?1150:R.vy>0?1700:2200;R.vy=Math.max(-900,R.vy-g*dt);R.y+=R.vy*dt;if(R.y>138&&R.vy>0)R.vy*=.8;if(R.y>154){R.y=154;R.vy=Math.min(0,R.vy)}R.luftT+=dt}
  const L=loch(R.D);
  if(R.y<=0){if(L&&!(B)){R.vy=Math.min(R.vy,-60);R.y+=R.vy*dt;R.vy-=2200*dt;if(R.y<-26){R.vy=-260;stirb('loch');return}}else{if(R.spr&&R.luftT>.1){ton('landung',.5);R.PT.push(...staub(5))}if(R.y<-3&&!L){}R.y=0;R.vy=0;R.spr=0;R.dopp=0;R.luftT=0;R.sw=0}}
  // Hieb
  if(R.at>=0){R.at+=dt;if(R.puf&&R.at>=R.WA.cd)schlage()}
  if(R.an){R.an.f+=dt*60*(R.WA.cd<.17?1.25:1);if(R.at>.02&&R.at<.165)hiebTrifft();if(R.an.f>=15+16||(R.an.f>=22&&R.y>3))R.an=null}
  if(R.kombo&&!(B&&B.ph!=='nah')){R.kt-=dt;if(R.kt<=0)R.kombo=0}
  R.phase=(R.phase+dt/R.F.cyl*24*v)%24;
  // Gegner
  for(const e of R.E){if(e.vx)e.x+=e.vx*dt;if(e.z)continue;const x=ex(e);if(x<-90){e.z=2;continue}if(x<PX+13&&x>PX-12&&!e.b&&(e.l?Math.abs(EB[e.l]-R.y-33)<25:R.y<24)){if(verletzt())e.b=1}}
  R.E=R.E.filter(e=>!e.z&&ex(e)>-95);
  for(const u of R.V){const x=PX+(u.d-R.D)*2/3;u.x=x;if(u.a==='brief'||u.a==='herz'){if(Math.abs(x-PX)<16&&R.y<34){u.weg=1;if(u.a==='brief'){R.brief++;ton('gewinn',.5,1.3)}else{if(R.herz<R.max)R.herz++;else geld(PX,G0-40,8);ton('gewinn',.6)}}}}
  R.V=R.V.filter(u=>!u.weg&&(u.x===undefined||u.x>-60));
  if(B){bossSchritt(dt);if(R.boss===B&&!R.wechsel)bossDinge(dt)}
  if(R.zakt)zauberSchritt(dt);else if(R.zu>=0)R.zu+=dt;
  teilchen(dt);R.wack*=.86;
  R.rec.push([R.y,bildnr(),R.rec.schlag?1:0]);R.rec.schlag=0;if(R.rec.length>2400)R.rec.shift();
  if(R.lehr)lehre(dt)
}
function lehre(dt){R.lt=(R.lt||0)+dt;if(R.lehr===2&&R.lt>2.5&&R.y<=0){R.lehr=3;R.lt=0}if(R.lehr===4&&R.lt>1.2){R.lehr=5;R.lt=0}if(R.lehr===5&&(R.dopp||R.lt>7)){R.lehr=0;SP.intro=1;sichern()}}
function hiebTrifft(){const r=R.reich*(R.waf===5?0:1),x1=PX+30+r*1.0;for(const e of R.E){if(e.z)continue;const x=ex(e);if(x>PX-18&&x<x1+8&&Math.abs(EB[e.l]-R.y-33)<36)toete(e,0,1)}
  if(R.hand){const re=HA.rei[R.hand.f];for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX-18&&x<PX+Math.min(150,re[1]*.72)&&re[0].some(l=>Math.abs(EB[e.l]-R.y-33-(l?60:0))<40))toete(e,0,1)}}
  for(const u of R.V)if(u.a==='urne'&&u.x<x1+6&&u.x>PX-20&&R.y<34){u.a='';u.weg=1;R.urn++;ton('urne');for(let i=0;i<9;i++)R.HF.push({n:'dinge',q:teil('dinge','scherbe'+(i%4),0),x:u.x,y:G0-14,vx:rnd(-40,170),vy:rnd(-230,-60),h:2,w:rnd(6),dw:rnd(-9,9),t:0});const z=rnd();if(z<.04)R.V.push({d:u.d+100,a:'herz'});else if(z<.42)R.V.push({d:u.d+100,a:'brief'});else geld(u.x,G0-20,4+rnd(5)|0)}
  const B=R.boss;if(B&&!B.tot&&B.nahkampf&&B.x<PX+B.d.nah+46+r*.3&&B.x>PX-70&&!R.tr.has(B)&&R.y<B.z+135&&R.y>B.z-75){R.tr.add(B);bossTreffer(R.WA.d,PX+62,G0-R.y-34);if(R.y>3||B.haft){R.vy=B.haft?Math.max(R.vy,130):150;R.sw=.44;R.rel=1;if(R.y<=0)R.y=.1;if(B.haft)R.dopp=0,R.spr=1}}}
function bossDinge(dt){const B=R.boss,h=R.y;for(const o of B.O){o.t+=dt;let tr=0;
    if(o.a==='flug'){o.x+=o.vx*dt;const b=cl((o.x-PX-60)/Math.max(40,o.sx-PX-60),0,1)**1.6;o.y=(G0-EB[o.l])*(1-b)+o.sy*b+(o.n==='kerze'?2.5*sin(o.x/60):-10*sin(Math.min(1,Math.abs(o.x-PX)/260)*PI)*(o.x>PX));tr=Math.abs(o.x-PX-4)<14&&Math.abs(EB[o.l]-h-33)<24}
    else if(o.a==='boden'||o.a==='rollt'){o.x+=o.vx*dt;if(o.a==='rollt')o.y=G0-18-Math.abs(sin(o.t*6))*8;tr=Math.abs(o.x-PX)<16&&h<o.h}
    else if(o.a==='waechst'){const u=(o.t-o.w)/o.d;o.g=u<0?0:Math.min(1,u*5,(1-u)*4);tr=o.g>.4&&Math.abs(o.x-PX)<o.r&&h<o.h;if(o.t>o.w+o.d)o.weg=1;if(u>=0&&!o.k){o.k=1;ton('urne',.25,.7)}}
    else if(o.a==='bume'){if(o.t<.62){const b=Math.max(0,1-o.t/.2);o.x=lerp(o.sx,-60,o.t/.62);o.y=(G0-EB[1])*(1-b)+o.sy*b;tr=Math.abs(o.x-PX)<16&&Math.abs(EB[1]-h-33)<26}else if(o.t>1){o.x=-60+(o.t-1)*520;o.y=G0-22;tr=Math.abs(o.x-PX)<16&&h<32}if(o.t>2.4)o.weg=1}
    else if(o.a==='faellt'){if(o.t<o.w){const u=o.t/o.w;o.X=o.x;o.xx=o.x+(1-u)*o.sch;o.y=-30+u*(G0+12);if(u>.93&&!o.k){o.k=1;wackel(.9);ton('pauke',.45,1.2);for(let i=0;i<10;i++)R.PT.push({x:o.x,y:G0-3,vx:rnd(-90,90),vy:rnd(-160,-50),l:.4,c:wahl(['#ffb040','#d85a20','#8a3018'])})}}else{o.xx=o.x-(o.t-o.w)*212;o.g=Math.min(1,(o.t-o.w)*9,(o.w+1.0-o.t)*5);tr=Math.abs(o.xx-PX)<15&&h<o.h&&o.g>.4;if(o.t>o.w+1)o.weg=1}}
    else if(o.a==='strahl'){const u=o.t-o.w;o.an=u>=0&&u<o.d;tr=o.an&&u>.06&&Math.abs(33-h-33)<30&&h<30;if(o.an)wackel(.35);if(u>o.d)o.weg=1}
    if(tr&&!o.tr){if(verletzt())o.tr=1}if(o.x<-90)o.weg=1}
  B.O=B.O.filter(o=>!o.weg);
  if(B.nahkampf&&B.ph==='nah'&&!B.tot){const q=B.q[B.i];if(q&&q.a==='sturm'&&Math.abs(B.x-PX)<34&&h<B.z+84&&h>B.z-60&&T-(B.letzt||-9)>.6)if(verletzt())B.letzt=T}else B.nahkampf=B.ph==='nah'&&B.nahkampf}
function zauberSchritt(dt){const z=R.zakt,Q=R.zw,B=R.boss;z.t+=dt;const alle=(l,a,b,n=99)=>{let c=0;for(const e of R.E)if(!e.z&&e.l===l&&c<n){const x=ex(e);if(x>=a&&x<=b&&x<W+6){toete(e,60);c++}}return c},bt=(x,y)=>{if(B&&!B.tot&&B.nahkampf&&B.x<W&&z.bt<6){z.bt++;bossTreffer(1,x,y);return 1}return 0};
  if(z.id==='blut'){for(const j of z.J){j.t+=dt;if(j.t>.06&&j.t<.95){const x=PX+18+(j.t-.06)*820;for(let l=0;l<3;l++)alle(l,x-26,x+18);if(B&&!j.b&&x>B.x-20&&bt(B.x,G0-B.z-60))j.b=1}}z.J=z.J.filter(j=>j.t<1.1);if(z.t>6.3){const e=z.t-6.3,f=PX-34+60*e+430*e*e;for(let l=0;l<3;l++)alle(l,f-90,f+34);if(B&&!z.eb&&f>B.x&&B.x>0&&B.nahkampf){z.eb=1;bossTreffer(2,B.x,G0-60)}if(!z.la){z.la=1;ton('blut',1,.8)}wackel(.6)}}
  if(z.id==='tauben')for(const v of z.V){const a=z.t-v.t;if(v.z===0&&a>0){v.x=-50+a*380;v.y=G0-EB[v.l]+16*sin(a*5+v.i)*(1-gl((v.x-PX)/80))-10*(1-gl((v.x-PX)/100));if(alle(v.l,v.x-8,v.x+26,1)||(B&&v.x>B.x-30&&v.x<B.x+20&&bt(v.x,v.y))){v.z=1;v.vy=-120;v.a=0;blut(v.x,v.y,12,'#b0b2c0')}else if(v.x>W+60)v.z=3;if(v.i%9===0&&!v.g){v.g=1;ton('taube',.5,rnd(.8,1.2))}}else if(v.z===1){v.vy+=760*dt;v.y+=v.vy*dt;v.x+=30*dt;v.a-=(4+3*v.r)*dt;if(v.y>G0-8){v.y=G0-8;v.z=2;v.a=(v.r-.5)*.3}}else if(v.z===2)v.x-=212*dt}
  if(z.id==='glocke')[.45,1.45,2.45].forEach((t,i)=>{if(z.t>=t&&z.ringe<=i){z.ringe=i+1;z.rt=0;ton('glocke',.9,1+i*.03);wackel(1.2)}});
  if(z.id==='glocke'&&z.ringe){z.rt+=dt;const r=z.rt*620;if(B)for(const o of B.O){const x=o.xx??o.x;if(Math.hypot(x-PX-110,(o.y||G0)-64)<r){o.weg=1;blut(x,o.y||G0-20,16,'#c8b090')}}}
  if(z.id==='echo'){z.i=Math.min(2399,z.t*60|0);const q=z.rec[z.i];z.q=q;if(q[2])z.ht=.2;if(z.ht>0){z.ht-=dt;for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX+74&&x<PX+122+R.reich&&Math.abs(EB[e.l]-q[0]-33)<36)toete(e,40)}if(B&&!B.tot&&B.nahkampf&&B.x>PX+20&&B.x<PX+240&&z.bt<12&&z.hl!==z.i&&!(z.hs>0)){z.hs=.25;z.bt++;bossTreffer(1,B.x-20,G0-q[0]-40)}}z.hs-=dt}
  const dau=Q.dau;if(z.t>=dau){R.zakt=null;R.zu=0}}
function teilchen(dt){for(const p of R.PT){p.x+=(p.vx-90)*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.l-=dt;if(p.y>G0+3){p.y=G0+3;p.vy=0}}R.PT=R.PT.filter(p=>p.l>0&&p.x>-5);if(R.PT.length>500)R.PT.splice(0,R.PT.length-500);
  for(const h of R.HF){h.t+=dt;h.x+=(h.vx-170)*dt;h.y+=h.vy*dt;h.vy+=620*dt;if(h.w!==undefined)h.w+=h.dw*dt}R.HF=R.HF.filter(h=>h.y<H+90&&h.x>-120);
  for(const m of R.MZ){m.t-=dt;if(m.t>0){m.x+=(m.vx-60)*dt;m.y+=m.vy*dt;m.vy+=620*dt;if(m.y>G0-6){m.y=G0-6;m.vy*=-.45}}else{const a=Math.min(1,-m.t*3.2);m.x+=(14-m.x)*a*.35;m.y+=(12-m.y)*a*.35;if(m.x<26&&m.y<26||m.t<-1.2){m.weg=1;R.muenz++;R.mj[R.w]++;R.mt=.15;if(rnd()<.5)ton('muenze',.4,rnd(.95,1.1))}}}R.MZ=R.MZ.filter(m=>!m.weg);R.mt-=dt;if(R.ring){R.ring.t+=dt;if(R.ring.t>.28)R.ring=null}if(R.hand){R.hand.t+=dt;if(R.hand.t>.46)R.hand=null}}
function fertig(){const neu={m:R.met>SP.best.m,k:R.hk>SP.best.k,t:0,b:R.bosse>SP.best.b};SP.best.m=Math.max(SP.best.m,Math.floor(R.met));SP.best.k=Math.max(SP.best.k,R.hk);SP.best.b=Math.max(SP.best.b,R.bosse);SP.m+=R.muenz;SP.laeufe++;SP.lauf=null;R.neu=neu;sichern();if(R.brief>0){AU={z:R.brief,w:[0,1,2],t:-1,l:null,g:[]};geh('automat')}else geh('abrechnung');musik('m_home')}
function wiederbeleben(){R.kerze=1;R.ende=0;R.herz=2;R.inv=2.4;R.an=null;R.at=-9;R.kombo=0;R.vy=0;R.y=0;const l=loch(R.D);if(l)R.D=l[0]+l[1]+14;R.spr=0;R.dopp=0;for(const e of R.E)if(ex(e)<PX+170)e.z=2;if(R.boss)R.boss.O=[];blut(PX,G0-30,40,'#ffd070');ton('kerze');ton('gewinn',.4);musik((R.boss?'m_boss':'m_lauf')+R.w);geh('lauf')}
let AU=null;
// ================================================================ ZEICHNEN
function hintergrund(w,cam){const L=D.welten[w].l;for(const [f,k,y,h] of L){const i=da(f.slice(0,-5));if(!i)continue;let x=Math.round(cam*k+(k<1?260:0))%2048;if(x<0)x+=2048;const a=Math.min(852,2048-x);X.drawImage(i,x,0,a,h,0,y*2,a*2,h*2);if(a<852)X.drawImage(i,0,0,852-a,h,a*2,y*2,(852-a)*2,h*2)}}
function bildnr(){const a=R.F.a;if(R.an){let f=R.an.f|0;const e=a[R.an.k];return e[0]+Math.min(e[1]-1,f<15?f:15+(f-15>>1))}if(R.y>3){const e=a[R.vy>20?'hoch':'fall'];return e[0]+(R.phase/2|0)%12}return a.lauf[0]+(R.phase|0)%24}
function halb(h){const i=da(h.n);if(!i)return;const q=h.q;if(h.h===2){dreh(i,[q[0],q[1],q[2],q[3],q[2]/2,q[3]/2],h.x,h.y,h.w);return}const x=Math.round(h.x-q[4]),y=Math.round(h.y-q[5]),w=q[2],b=q[3],m=y+b*.5,s=h.s*.3*b;S.save();S.beginPath();if(h.h===0){S.moveTo(x,m-s);S.lineTo(x+w,m+s);S.lineTo(x+w,y-2);S.lineTo(x,y-2)}else{S.moveTo(x,m-s);S.lineTo(x+w,m+s);S.lineTo(x+w,y+b+2);S.lineTo(x,y+b+2)}S.clip();S.drawImage(i,q[0],q[1],w,b,x,y,w,b);S.restore()}
function wachs(i,q,x,g,y=G0+4){const h=Math.max(1,q[3]*g|0);S.drawImage(i,q[0],q[1],q[2],h,Math.round(x-q[2]/2),Math.round(y-h),q[2],h)}
function zeichneBoss(){const B=R.boss,n=B.n,i=da(n),A=B.d.a,t=B.d.t;if(!i||B.ph==='karte'||B.x<-400)return;let k='ruhe',f=T*13|0;if(B.ph==='fern'){const s=B.s;if(s>-.6&&s<.9)k=s<-.32||s>.62?'v'+B.k:'a'+B.k}else if(B.nahkampf)k='nah';const e=A[k],q=t[e[0]+f%e[1]],x=B.x+B.stoss,y=G0-B.z;
  S.save();if(B.tot){S.globalAlpha=B.tot<1.7?1:Math.max(0,1-(B.tot-1.7)/.7);if(B.tot<1.7&&(T*20|0)%2)S.filter='brightness(3)'}else if(B.blitz>0||(B.ph==='fern'&&B.s>-.55&&B.s<-.05&&(T*16|0)%2))S.filter=B.blitz>0?'brightness(2.2)':'brightness(1.25)';if(B.d.weg==='taucht'){S.beginPath();S.rect(0,0,W,G0+4);S.clip()}spr(S,i,q,x,y,B.ph==='nah'&&B.q[B.i]&&B.i===3);S.restore();
  if(B.d.weg==='seil'&&B.ph==='nah'&&B.nahkampf){S.strokeStyle='#96744c';S.lineWidth=2;S.beginPath();S.moveTo(PX+60,0);S.lineTo(x,y-118);S.stroke()}}
function zeichneDinge(){const B=R.boss,i=da('geschosse');for(const o of B.O){const f=T*15+(o.ph||0)|0;
    if(o.a==='waechst'){const u=o.t-o.w;if(u<0){S.fillStyle='rgba(20,8,14,.75)';S.beginPath();S.ellipse(o.x,G0+1,8+12*(o.t/o.w),4,0,0,7);S.fill();if((T*14|0)%2){S.strokeStyle='#ff8a4c';S.lineWidth=1;S.stroke()}}else wachs(i,teil('geschosse',o.n,f),o.x,o.g)}
    else if(o.a==='faellt'){if(o.t<o.w){const u=o.t/o.w;S.fillStyle='rgba(12,6,12,.7)';S.beginPath();S.ellipse(o.x,G0+2,4+16*u,3.5,0,0,7);S.fill();spr(S,i,teil('geschosse',o.n,f),o.xx,o.y)}else wachs(i,teil('geschosse',o.l2,f),o.xx,o.g)}
    else if(o.a==='strahl'){if(!o.an){if((T*20|0)%3){S.fillStyle='#a0e0ff';S.fillRect(0,o.y|0,o.x,1)}}else{const u=o.t-o.w,w=18*Math.min(1,u/.05,(o.d-u)/.08);for(let x=0;x<o.x;x+=4){const z=2.4*sin(x*.09+T*60)+1.6*sin(x*.23-T*47);[['#123c5c',1],['#2878a8',.8],['#68c0dc',.5],['#d8f8ff',.24]].forEach(([c,g])=>{S.fillStyle=c;S.fillRect(x,Math.round(o.y-w*g+z),4,Math.round(2*w*g))})}for(let k=0;k<7;k++){const x=o.x-((k*61+T*760)%(o.x+60));spr(S,i,teil('geschosse',k%2?o.n2:o.n,f+k),x,o.y+7*sin(k*2.3+T*9))}}}
    else spr(S,i,teil('geschosse',o.n,o.a==='bume'?T*26:f),o.x,o.y)}}
function echoBild(q,x){const i=da(R.FN),t=R.F.t[q[1]];if(!i||!t)return;TX.clearRect(0,0,320,230);spr(TX,i,t,160,200);const y=G0-Math.round(q[0]),z=(sy,h,dy,m,dx=0)=>{S.save();S.translate(Math.round(x+dx+2*sin(T*2.4+dy*.05)),0);if(m)S.scale(-1,1);S.drawImage(TV,60,sy,200,h,-100,y-dy-h,200,h);S.restore()};S.globalAlpha=.94;S.filter='saturate(.45) brightness(1.05)';z(110,40,74,1,-18);z(166,38,-4,0);z(146,20,34,0);z(146,20,54,1);z(108,38,74,0);S.filter='none';S.globalAlpha=1}
function zeichneZauberHinten(){const z=R.zakt;if(!z)return;if(z.id==='blut'){const i=da('blut'),A=D.blut.a,t=D.blut.t;if(z.t<6.3){const a=gl(z.t/.7),q=t[A.welle[0]+(z.t*24|0)%36];S.save();S.translate(Math.round(-(1-a)*170),0);spr(S,i,q,PX,G0);S.restore()}else{const f=(z.t-6.3)*30|0;if(f<A.ende[1])spr(S,i,t[A.ende[0]+f],PX,G0)}}
  if(z.id==='tauben'){const i=da('zauber');for(const v of z.V)if(v.z===1||v.z===2)dreh(i,mitte(teil('zauber','x'+v.k,0)),v.x,v.y,v.a)}
  if(z.id==='glocke'){const i=da('zauber'),q=teil('zauber','glocke',0),y=-70+66*gl(z.t/.35)*(1-gl((z.t-3)/.45)),a=.55*sin((z.t-.45)*3.14*2)*(z.t>.1);S.save();S.translate(PX+110,y);S.rotate(-a);S.drawImage(i,q[0],q[1],q[2],q[3],-q[2]/2|0,0,q[2],q[3]);S.restore();if(z.ringe&&z.rt<.8){S.globalAlpha=1-z.rt/.8;for(const [c,d,w] of [['#ffe296',0,4],['#d6a046',12,3],['#825a2c',24,2]]){S.strokeStyle=c;S.lineWidth=w;S.beginPath();S.arc(PX+110,64,Math.max(1,z.rt*620-d),0,7);S.stroke()}S.globalAlpha=1}}
  if(z.id==='echo'&&z.q){if(z.t<39.6||(T*20|0)%2)echoBild(z.q,PX+92)}}
const mitte=q=>[q[0],q[1],q[2],q[3],q[2]/2,q[3]/2];
function zeichneZauberVorn(vor){const z=R.zakt;if(!z)return;
  if(z.id==='haende'){const i=da('zauber');for(let k=0;k<z.h;k++){const a=z.t*3.4+k*2.094;if((sin(a)>0)!==vor)continue;const g=gl(z.t/.4)*(z.t>17?((T*12|0)%2?.6:1):1);dreh(i,mitte(teil('zauber','hand',T*9+k*4)),PX+4+50*cos(a),G0-38-R.y+26*sin(a),.25*sin(T*7+k*2),.78*g)}}
  if(!vor)return;
  if(z.id==='tauben'){const i=da('zauber');for(const v of z.V)if(v.z===0&&v.x>-60&&v.x!==undefined)dreh(i,mitte(teil('zauber','t'+v.k,T*22+v.r*8)),v.x,v.y,.07*sin(T*8+v.i))}
  if(z.id==='blut'){const i=da('strahl');for(const j of z.J){if(j.t<.06)continue;const kopf=PX+18+(j.t-.06)*820;for(let l=0;l<3;l++){const q=D.strahl.t[(T*22+l*3|0)%8],y0=G0-j.y,y1=G0-EB[l];for(let s=0;s<q[2];s+=6){const x=kopf-q[2]+s;if(x<PX+14||x>W)continue;const y=y0+(y1-y0)*gl((x-PX-18)/80);S.drawImage(i,q[0]+s,q[1],Math.min(6,q[2]-s),q[3],Math.round(x),Math.round(y-q[5]),Math.min(6,q[2]-s),q[3])}}}}}
function zeichneHand(){const h=R.hand;if(!h)return;const i=da('haendchen'),F=HA.fo[h.f],u=HA.urs[h.u],b=h.t,z=b<.26?gl(b/.1):1-gl((b-.26)/.2),x0=PX+u[0],y0=G0-R.y+u[1],zu=gl((b-.1)/.06),dy=h.f==='speer'||h.f==='hand'?-34-u[1]:0;for(let j=0;j<F.length;j+=F.length>90?1.4:1){const J=j|0;let [px,py,an]=F[J];const v=Math.max(0,Math.min(1,z*1.5-.5*(J%7)/7));if(v<.03)continue;let x=px,y=py+dy*Math.min(1,px/80);if(h.f==='kiefer')y=py*(1-.72*zu);if(h.f==='faust'||h.f==='sichel'){const a=(h.f==='faust'?-58*(1-zu)+34*zu:-40+80*gl(b/.22))*PI/180;x=px*cos(a)-py*sin(a);y=px*sin(a)+py*cos(a);an-=a*180/PI}x=x0+x*.86*v+1.6*sin(T*40+J);y=Math.min(G0-3,y0+y*.86*v+1.6*cos(T*37+J*2));const q=HA.t[(J%3)*24+((Math.round(an/15)%24)+24)%24];spr(S,i,q,x,y)}}
function bogen(){const u=(R.at-.025)/.125,d=R.ai%2?-1:1,r=R.reich+14,cx=PX+10,cy=G0-R.y-34,a1=d*lerp(-1.5,1.15,gl(u*1.5)),a0=d*lerp(-1.5,.9,gl(u*1.5-.5));S.globalAlpha=1-u*u;for(const [c,w] of [['#8a6a54',9],['#e8d4b8',5],['#fffaf0',2]]){S.strokeStyle=c;S.lineWidth=w*(1-u*.6);S.beginPath();S.ellipse(cx,cy,r,r*.72,0,Math.min(a0,a1),Math.max(a0,a1));S.stroke()}S.globalAlpha=1}
function lauf(){
  const B=R.boss,cam=R.D-225;const wk=R.wack>.06?Math.round(sin(T*150)*R.wack*2)*2:0;X.save();X.translate(wk,0);hintergrund(R.w,cam);
  // geschlossene Loecher flicken
  const w=D.welten[R.w];for(let c=Math.floor(cam/2048);c<=Math.floor((cam+852)/2048);c++){const ch=R.chunks[c];w.g.forEach((g,q)=>{if(ch&&ch.ma>>q&1)return;const p=w.p[q],i=da(p[0].slice(0,-5));if(i)X.drawImage(i,Math.round(p[1]+c*2048-cam)*2,p[2]*2,i.width*2,i.height*2)})}
  S.clearRect(0,0,W,H);
  if(R.zakt&&R.zakt.id==='blut'&&R.zakt.t<7.6){X.fillStyle='rgba(90,0,10,.16)';X.fillRect(-9,0,BW+18,BH)}
  zeichneZauberHinten();
  for(const u of R.V){if(u.x===undefined||u.x>W+50)continue;const i=da('dinge');if(u.a==='urne')spr(S,i,teil('dinge','urne',0),u.x,G0+1);else if(u.a==='brief'||u.a==='herz')spr(S,i,mitte(teil('dinge',u.a==='brief'?'brief':'herzgross',0)),u.x,G0-26+3*sin(T*5))}
  if(B)zeichneBoss();
  for(const e of R.E){const x=ex(e);if(x>W+90)continue;const n=`g${R.w}${e.l}`,q=D[n].t[(T*15+e.ph*3|0)%12];spr(S,da(n),q,x,e.l?G0-EB[e.l]+3*sin(T*4+e.ph):G0)}
  if(B)zeichneDinge();
  zeichneZauberVorn(false);
  for(const h of R.HF)halb(h);
  if(R.ring){const a=R.ring.t/.28;S.fillStyle='#fff0be';for(let q=0;q<6.28;q+=.3)S.fillRect(PX+cos(q)*(8+34*a)-60*a|0,G0-R.ring.y+4+sin(q)*(3+7*a)|0,2,2)}
  if(!(R.inv>0&&!R.ende&&(T*18|0)%2)&&!(R.tod==='loch'&&R.y<-120)){const q=R.F.t[bildnr()];if(R.ende&&R.tod==='herz'){const a=Math.min(1,R.ende/.45);dreh(da(R.FN),q,PX+8*a,G0-R.y-6*a,-1.45*a)}else spr(S,da(R.FN),q,PX,G0-R.y)}
  if(R.waf===0&&R.at>.025&&R.at<.15&&R.an)bogen();
  zeichneHand();zeichneZauberVorn(true);
  for(const p of R.PT){S.fillStyle=p.c;S.fillRect(p.x|0,p.y|0,p.l>.3?2:1,p.l>.3?2:1)}
  for(const m of R.MZ)spr(S,da('dinge'),teil('dinge','muenze'+R.w,T*9+m.p),m.x,m.y);
  X.drawImage(SV,0,0,W,H,0,0,BW,BH);X.restore();if(wk)X.drawImage(CV,wk>0?wk:0,0,2,BH,wk>0?0:BW+wk,0,Math.abs(wk),BH);
  if(R.blitz>0){X.fillStyle=`rgba(180,10,20,${R.blitz*1.3})`;X.fillRect(0,0,BW,BH)}
  if(B&&B.tot&&B.tot<1.7){X.fillStyle=`rgba(0,0,0,${Math.min(.45,B.tot)})`;X.fillRect(0,0,BW,BH)}
  hud();if(R.wechsel){dunkel(1);text(WELT[R.w+1].n,BW/2,410,60,{a:'center'})}
}
function hud(){const B=R.boss;ui('muenze',72,44,2.6);text(zahl(R.muenz),106,60+(R.mt>0?-3:0),42,{f:'#ffe28a',lo:'#f0902c'});for(let i=0;i<R.max;i++)ding(i<R.herz?'herz':'herzleer',72+i*50,104,3);if(R.brief){ding('brief',70,158,2.4);text('x '+R.brief,100,170,30)}
  text(Math.floor(R.met)+' m',BW-62,60,42,{a:'right',f:'#f0f6ff',lo:'#a8d0f0'});
  // Pause
  X.fillStyle='rgba(20,12,34,.55)';X.beginPath();X.arc(BW/2,52,34,0,7);X.fill();X.lineWidth=4;X.strokeStyle='#d8b060';X.stroke();X.fillStyle='#fff0c0';X.fillRect(BW/2-13,37,9,30);X.fillRect(BW/2+4,37,9,30);
  // Zauber
  const zx=BW-116,zy=166,z=R.zakt,c=R.zw,v=z?1-z.t/c.dau:R.zu<0?1:Math.min(1,R.zu/c.cd);X.fillStyle='rgba(20,12,24,.85)';X.beginPath();X.arc(zx,zy,54,0,7);X.fill();ding(c.id,zx,zy,3,0,'ikonen');if(!z&&v<1){X.fillStyle='rgba(12,6,18,.62)';X.beginPath();X.arc(zx,zy,46,0,7);X.fill();text(Math.ceil(c.cd-R.zu),zx,zy+16,44,{a:'center'})}X.lineWidth=9;X.strokeStyle='#46362c';X.beginPath();X.arc(zx,zy,53,0,7);X.stroke();X.strokeStyle=z?'#e2463a':v>=1?((T*3|0)%2?'#fff0b0':'#f0c460'):'#f0c460';X.beginPath();X.arc(zx,zy,53,-PI/2,-PI/2+v*2*PI);X.stroke();if(z&&z.id==='echo')text(Math.ceil(40-z.t),zx,zy+100,34,{a:'center'});
  if(R.kombo>1&&!(B&&B.sag>0&&B.ph==='fern')){const y=B?178:142;text('Kombo '+R.kombo,BW/2,y,R.kt>1.38?48:40,{a:'center',lo:'#ff8a4c'});if(!(B&&B.ph!=='nah')){const w=150*cl(R.kt/(R.WA.k||1.5),0,1);X.fillStyle='#140a1c';X.fillRect(BW/2-78,y+10,156,8);X.fillStyle='#ffb050';X.fillRect(BW/2-75,y+12,w,4)}}
  if(R.zn>0){const a=Math.min(1,R.zn/.4);text(R.zw.n,BW/2,250,54,{a:'center',lo:'#ffc070',al:a});if(R.zw.s)text(R.zw.s,BW/2,744,32,{a:'center',f:'#f4ecd8',lo:'#c8bca0',al:a})}
  if(R.titelT>0&&!B&&!R.lehr)text(WELT[R.w].n,BW/2,330,76,{a:'center',lo:'#ffc070',al:cl(Math.min(R.titelT/.5,(3.2-R.titelT)/.4),0,1)});
  if(B&&B.ph!=='karte'&&!(B.tot>2)){const x0=452,x1=1252,n=B.d.ns,b=(x1-x0)/n;X.fillStyle='rgba(10,4,10,.8)';X.fillRect(x0-6,100,x1-x0+12,24);for(let k=0;k<n;k++){const a=x0+k*b+(k?3:0),e=x0+(k+1)*b-(k<n-1?3:0),f=cl(B.hp/B.max*n-k,0,1);X.fillStyle='#2e0e12';X.fillRect(a,105,e-a,14);X.fillStyle='#a82822';X.fillRect(a,105,(e-a)*f,14);X.fillStyle='#d6543a';X.fillRect(a,105,(e-a)*f,4)}
    if(B.bruch>0)text('Siegel gebrochen!',BW/2,220,56,{a:'center',lo:'#ffc040'});else if(B.sag>0&&B.ph==='fern'&&B.k>=0)text(B.d.art[B.k][1],BW/2,176,46,{a:'center',f:'#ffd0b0',lo:'#ff5c38'});else if(B.haft&&B.t<1.4)text('Jetzt zuschlagen!',BW/2,250,44,{a:'center',lo:'#ffc040'})}
  if(B&&B.ph==='karte'){const t=B.t,a=gl(t/.35)*(1-gl((t-2.2)/.3)),i=da(B.n),q=B.d.t[0];X.save();X.globalAlpha=a;X.fillStyle='rgba(8,4,14,.62)';X.fillRect(0,0,BW,BH);X.translate((1-gl(t/.35))*300,0);tafel(180,190,1344,400,{f:'#2a1430',r:'#c83c3c',i:'#7a2030',al:1});X.save();X.beginPath();X.rect(200,206,620,368);X.clip();const g=Math.min(2.6,600/q[2]*1,350/q[3]);X.imageSmoothingEnabled=false;X.drawImage(i,q[0],q[1],q[2],q[3],510-q[2]*g/2|0,560-q[3]*g|0,q[2]*g,q[3]*g);X.restore();const nm=B.d.name.split(', ');text(nm[0],860,370,breit(nm[0],72)>620?50:72,{lo:'#ffb468'});if(nm[1])text(nm[1],862,430,36,{f:'#e8c8c0',lo:'#c89088'});text(['Boss der ersten Welt','Boss der zweiten Welt'][R.w],862,496,28,{f:'#c0a8d0',lo:'#9080b0'});X.restore()}
  if(R.lehr&&ST==='lauf')lehrBild();
  if(R.zakt&&R.zakt.id==='haende')for(let k=0;k<R.zakt.h;k++){X.fillStyle='#d8c0b8';X.beginPath();X.arc(R.brief?210+k*26:64+k*26,R.brief?158:150,8,0,7);X.fill()}
}
function lehrBild(){const l=SP.links,sp=l?BW*.75:BW*.25,hi=l?BW*.25:BW*.75;const b=(x,t,u)=>{X.fillStyle=`rgba(255,240,200,${.10+.05*sin(T*6)})`;X.fillRect(x-BW/4,0,BW/2,BH);text(t,x,430,64,{a:'center'});text(u,x,486,34,{a:'center',f:'#f0e8ff',lo:'#c0b4e8'})};if(R.lehr<=2)b(sp,'Hier tippen: Sprung','Länger halten springt höher');else if(R.lehr<=4)b(hi,'Hier tippen: Hieb','Jeder Treffer in der Luft hält dich oben');else b(sp,'Zweimal tippen','Doppelsprung, der zweite mitten in der Luft')}
// ---------------------------------------------------------------- Menues
const homeBild=()=>{const i=da('home');if(i)X.drawImage(i,0,0,BW,BH);else{X.fillStyle='#2a1a4c';X.fillRect(0,0,BW,BH)}};
function portraet(f,w,x,y,g){const n=`s_${f}_${w}`,i=da(n);if(!i){bild(n).catch(()=>{});return}const b=i.width/6,k=(T*5|0)%6;X.fillStyle='rgba(20,10,40,.5)';X.beginPath();X.ellipse(x,y-4,130*g/5,20*g/5,0,0,7);X.fill();X.drawImage(i,k*b,0,b,i.height,x-b*g/2|0,y-i.height*g|0,b*g,i.height*g)}
function zname(x,y,g,a='center'){const i=da('u_zensiert');if(!i)return;const k=(T*7|0)%6,b=g/64;X.drawImage(i,0,k*130,420,130,a==='center'?x-190*b:x-62*b,y-92*b,420*b,130*b)}
const kopf=()=>{ui('muenze',50,44,2.6);text(zahl(SP.m),84,60,42,{f:'#ffe28a',lo:'#f0902c'})};
const MALE={
 lade(){X.fillStyle='#160c22';X.fillRect(0,0,BW,BH);text('Deliverance',BW/2,380,110,{a:'center',lo:'#ff8a3c'});X.fillStyle='#3a2a50';X.fillRect(552,460,600,16);X.fillStyle='#f0b83c';X.fillRect(552,460,600*lade,16);if(fehl)text(fehl,BW/2,560,30,{a:'center'})},
 warte(){X.fillStyle='#160c22';X.fillRect(0,0,BW,BH);text('Einen Moment',BW/2,400,60,{a:'center'})},
 titel(){const i=da('titel');X.drawImage(i,0,0,BW,BH);if(sin(T*3)>-.5)text('Tippen zum Beginnen',BW/2,770,38,{a:'center',lo:'#ffc070'});text('Testversion',BW/2,214,34,{a:'center',f:'#ffe0f0',lo:'#ff9ac0'});KN.push([0,0,BW,BH,()=>{tonAn();musik('m_home');geh('home')}])},
 home(){homeBild();kopf();text('Bestlauf '+zahl(SP.best.m)+' m',BW-40,58,38,{a:'right',f:'#f0f6ff',lo:'#a8d0f0'});portraet(SP.fig,SP.waf,852,540,4.4);
  tafel(612,548,480,140,{f:'#e0483c',r:'#ffd860',i:'#ffd860',al:1});text('Play',852,650,104,{a:'center',lo:'#ffc860'});KN.push([600,430,504,262,()=>{ton('knopf');starte()}]);
  ui('truhe',290,410,5);text('Inventar',290,590,54,{a:'center',lo:'#ffb868'});KN.push([110,280,360,330,()=>{ton('knopf');geh('inv')}]);
  ui('zahnrad',1414,420,5.4);text('Einstellungen',1414,590,50,{a:'center',lo:'#ffb868'});KN.push([1230,300,370,310,()=>{ton('knopf');geh('einst')}]);
  text(`${FIG[SP.fig].z?'Der Zensierte':FIG[SP.fig].n}  ·  ${WAF[SP.waf].n}  ·  ${ZAU[SP.zau].n}`,SP.lauf?930:852,742,32,{a:'center'});
  if(SP.lauf)knopf('Lauf fortsetzen',250,690,340,68,()=>{const l=SP.lauf;SP.fig=l.fig;SP.waf=l.waf;SP.zau=l.zau;starte(l)},{f:'#2c9a8a',g:34});if(SP.bonus)text('Bonus aktiv: doppelte Münzen im nächsten Lauf',852,196,32,{a:'center',f:'#ffe28a',lo:'#f0a040'});if(!speicherOk)text('Achtung: Speichern geht hier gerade nicht',852,130,32,{a:'center',f:'#ffb0a0',lo:'#e05040'})},
 inv(){homeBild();dunkel(.45);['Figuren','Waffen','Zauber'].forEach((n,i)=>{const x=230+i*330;tafel(x-154,14,308,76,{f:i===tab?['#d8443c','#e08a28','#2c7ac8'][i]:'#2c2458',r:i===tab?'#ffe28a':'#8a7ab8',al:1,e:0});text(n,x,66,40,{a:'center',f:i===tab?'#fffbe0':'#c0b4e0',lo:i===tab?'#ffd890':'#9080c0'});KN.push([x-154,4,308,96,()=>{tab=i;ton('knopf')}])});
  ui('muenze',1130,50,2.6);text(zahl(SP.m),1164,66,42,{f:'#ffe28a',lo:'#f0902c'});knopf('Zurück',1560,52,230,72,()=>{ton('knopf');geh('home')},{g:36});
  const L=[FIG,WAF,ZAU][tab],kf='fwz'[tab],akt=[SP.fig,SP.waf,SP.zau][tab],frei=SP.frei[kf],Q=L.map((q,i)=>i).filter(i=>tab!==1||L[i].nur===undefined||L[i].nur===SP.fig),b=1640/Q.length;
  Q.forEach((i,j)=>{const q=L[i],x=32+j*b,w=b-14,mx=x+w/2,hat=frei.includes(i)||q.nur!==undefined,an=i===akt;tafel(x,112,w,650,{f:an?'#4a3490':'#241c52',r:an?'#ffe28a':'#f0b83c',al:.95});
   if(tab===0){const im=da('u_k'+i);if(im){const g=Math.min(4,(w-40)/im.width,300/im.height);X.save();if(!hat)X.filter='brightness(.35)';X.drawImage(im,mx-im.width*g/2|0,470-im.height*g|0,im.width*g,im.height*g);X.restore()}}else if(tab===1){const im=da('u_w'+i);if(im){const g=Math.min(3,(w-40)/im.width,300/im.height);X.save();if(!hat)X.filter='brightness(.35)';X.drawImage(im,mx-im.width*g/2|0,300-im.height*g/2|0,im.width*g,im.height*g);X.restore()}}else{X.save();if(!hat)X.filter='brightness(.4)';ding(q.id,mx,260,7,0,'ikonen');X.restore()}
   if(q.z)zname(mx,530,54);else{let g=38;while(breit(q.n,g)>w-30)g-=1;text(q.n,mx,524,g,{a:'center',lo:'#ffb868'})}
   zeilen(q.t,25,w-44).slice(0,4).forEach((z,k)=>text(z,mx,562+k*30,25,{a:'center',f:'#e8e0ff',lo:'#c0b4e8'}));
   if(tab===1)[['Schaden',Math.round(q.d*2),'#f05a3c'],['Tempo',Math.round((.34-q.cd)*26),'#f0c040']].forEach(([n,v,c],k)=>{text(n,x+24,432+k*34,24,{f:'#e8e0ff',lo:'#c0b4e8'});for(let z=0;z<5;z++){X.fillStyle=z<v?c:'#3a2f70';X.fillRect(x+w-24-(5-z)*22,416+k*34,18,14)}});if(tab===2)text(`Wirkt ${Math.round(q.dau)} s, lädt ${q.cd} s`,mx,452,25,{a:'center',f:'#8ae0d8',lo:'#58b8c8'});
   knopf(an?'Gewählt':hat?'Nehmen':zahl(q.p),mx,712,Math.min(w-40,250),66,()=>{if(an)return;if(!hat){if(SP.m<q.p){ton('warnung',.6);sage('Dir fehlen noch '+zahl(q.p-SP.m)+' Münzen');return}SP.m-=q.p;frei.push(i);ton('gewinn')}else ton('knopf');if(tab===0){SP.fig=i;if(WAF[SP.waf].nur!==undefined&&WAF[SP.waf].nur!==i)SP.waf=0;if(i===3)SP.waf=4;if(i===4)SP.waf=5}else if(tab===1)SP.waf=i;else SP.zau=i;SP.lauf=null;sichern();figur(SP.fig,SP.waf).catch(()=>{})},{f:an?'#5a4a90':hat?'#2c9a8a':SP.m>=q.p?'#d8843c':'#5a4a60',g:34});if(!hat)ui('muenze',mx-breit(zahl(q.p),34)/2-30,712,1.7)})},
 einst(){homeBild();dunkel(.5);tafel(332,60,1040,690);text('Einstellungen',852,140,60,{a:'center',lo:'#ffb868'});
  [['Musik','mus'],['Geräusche','ger']].forEach(([n,k],i)=>{const y=212+i*82;text(n,392,y+14,40);for(let z=0;z<=10;z++){const v=z/10,x=720+z*56;X.fillStyle=v<=SP[k]+.01&&(z>0||SP[k]===0)?(z?'#f0b83c':'#e05040'):'#3a2f70';X.fillRect(x,y-20,44,44);if(!z)text('0',x+22,y+14,30,{a:'center'});KN.push([x-6,y-34,56,72,()=>{SP[k]=v;laut();sichern();ton('muenze')}])}});
  [['Bildwackeln','wack',['Aus','An']],['Springen mit','links',['Links','Rechts']]].forEach(([n,k,o],i)=>{const y=376+i*82;text(n,392,y+14,40);o.forEach((t,j)=>knopf(t,820+j*230,y,210,62,()=>{SP[k]=j;sichern();ton('knopf')},{f:SP[k]===j?'#2c9a8a':'#3a3070',g:34}))});
  knopf('Spielstand sichern',600,560,420,70,()=>{ton('knopf');fenster(1)},{f:'#2c7ac8'});knopf('Spielstand laden',1104,560,420,70,()=>{ton('knopf');fenster(2)},{f:'#2c7ac8'});knopf('Einführung wiederholen',600,654,420,62,()=>{SP.intro=0;sichern();ton('knopf');sage('Kommt beim nächsten Lauf')},{f:'#5a4a90',g:28});knopf(R&&ST_vor==='pause'?'Zurück':'Fertig',1104,654,420,62,()=>{ton('knopf');const v=ST_vor;ST_vor='';geh(v||'home')})},
 lauf(){lauf();const p=R;KN.push([BW/2-70,0,140,104,pause])},
 pause(){lauf();dunkel(.5);tafel(532,130,640,540,{al:.97});text('Pause',852,216,72,{a:'center',lo:'#ffb868'});knopf('Weiter',852,300,480,80,()=>{ton('knopf');R.zurueck=3;geh('drei')},{f:'#2c9a8a',g:42});knopf('Neu starten',852,400,480,80,()=>{SP.lauf=null;starte()},{f:'#5a4a90',g:38});knopf('Einstellungen',852,500,480,80,()=>{ST_vor='pause';geh('einst')},{f:'#5a4a90',g:38});knopf('Zum Home-Bildschirm',852,600,480,80,()=>{merkeLauf();R=null;musik('m_home');geh('home')},{g:36})},
 drei(){lauf();text(String(Math.ceil(3-ZT*1.4)),BW/2,470,220,{a:'center',lo:'#ff8a4c'});if(ZT*1.4>=3)geh('lauf')},
 kerze(){lauf();dunkel(.62);const v=1-ZT/5,x=852,h=230*v;text('Rastkerze',x,150,76,{a:'center',lo:'#ffc070'});text('Einmal pro Lauf darfst du weiterspielen',x,204,34,{a:'center',f:'#f0e8d0',lo:'#c8b890'});X.fillStyle='#e8dcc0';X.fillRect(x-48,560-h,96,h);X.fillStyle='#c8b890';X.fillRect(x+16,560-h,32,h);X.fillStyle='#fff4dc';X.fillRect(x-48,560-h,18,h);for(let i=0;i<4;i++){X.fillStyle='#f4ead0';X.fillRect(x-44+i*26,556-h,12,20+((i*37)%40)*v)}X.fillStyle='#3a2a20';X.fillRect(x-4,540-h,8,22);for(const [c,b,g] of [['#d8541c',34,96],['#ffa030',24,72],['#fff0a0',12,42]]){X.fillStyle=c;X.beginPath();X.moveTo(x-b+4*sin(T*13),548-h);X.quadraticCurveTo(x-b*1.2,520-h-g*.3,x+6*sin(T*9),548-h-g);X.quadraticCurveTo(x+b*1.2,520-h-g*.3,x+b,548-h);X.fill()}X.fillStyle='#6a4a28';X.fillRect(x-120,560,240,26);X.fillStyle='#8a6438';X.fillRect(x-120,560,240,8);knopf('Weiterspielen',x,650,440,86,()=>wiederbeleben(),{f:'#2c9a8a',g:46});knopf('Lauf beenden',1480,700,330,68,()=>{fertig()},{f:'#5a4a60',g:32});if(ZT>5)fertig()},
 automat(){homeBild();dunkel(.6);automat()},
 abrechnung(){homeBild();dunkel(.55);tafel(232,40,1240,706);text(R.geschafft?'Testversion geschafft!':'Abrechnung',852,120,66,{a:'center',lo:'#ffb868'});const e=cl(ZT/1.4,0,1),L=[['Zurückgelegte Meter',zahl(Math.floor(R.met)*e)+' m',R.neu.m],['Münzen gesammelt',zahl(R.muenz*e),0],['Gegner getötet',zahl(R.toete*e),0],['Zeit',zeit(R.zt*e),0],['Höchste Kombo',zahl(R.hk*e),R.neu.k],['Besiegte Bosse',R.bosse+'',R.neu.b],['Urnen zerschlagen',zahl(R.urn*e),0]];L.forEach(([n,v,k],i)=>{const y=184+i*50;text(n,300,y,36,{f:'#e8e0ff',lo:'#c0b4e8'});text(v,910,y,38,{a:'right',f:'#ffe28a',lo:'#f0902c'});if(k&&ZT>1.4)text('Neuer Rekord',940,y,30,{f:'#8ae0d8',lo:'#40b0a0'})});
  // Weltmuenzen werden zu Wolfsmuenzen
  const w=gl((ZT-1.6)/.9);text(w<1?'Weltmünzen':'Wolfsmünzen',1300,200,32,{a:'center'});for(let i=0;i<Math.min(24,R.muenz);i++){const x=1186+(i%6)*44,y=250+(i/6|0)*46,d=cl(w*2.4-i*.05,0,1);X.save();X.translate(x,y);X.scale(Math.max(.08,Math.abs(cos(d*PI))),1);ding(d<.5?'muenze'+(i%2&&R.mj[1]?1:0):'wolf',0,0,d<.5?2.6:2.1);X.restore()}text('+ '+zahl(R.muenz),1300,460,44,{a:'center',f:'#ffe28a',lo:'#f0902c'});text('Gesamt '+zahl(SP.m),1300,506,32,{a:'center'});if(ZT>1.6&&!R.kl){R.kl=1;ton('gewinn',.7)}
  if(R.geschafft)text('Danke fürs Testen. Weitere Welten folgen.',852,560,32,{a:'center',f:'#8ae0d8',lo:'#40b0a0'});
  knopf('Neue Runde',500,660,400,92,()=>{ton('knopf');starte()},{f:'#2c9a8a',g:46});knopf('Inventar',900,660,320,92,()=>{ton('knopf');geh('inv')},{f:'#5a4a90',g:42});knopf('Home',1240,660,300,92,()=>{ton('knopf');geh('home')},{g:42})}
};
let ST_vor='';
// ---------------------------------------------------------------- Ablassmaschine
const SY=[{n:'Geld',z:()=>['muenze','u'],w:5},{n:'Bonus',z:()=>['herzgross','d'],w:3},{n:'Token',z:()=>['token','u'],w:3},{n:'Waffe',z:()=>['w3','u'],w:2}];
function zieh(){const s=SY.reduce((a,q)=>a+q.w,0);let r=rnd(s);for(let i=0;i<SY.length;i++)if((r-=SY[i].w)<0)return i;return 0}
function automat(){const A=AU;tafel(452,36,800,714,{f:'#5a1c2c',r:'#ffd860',i:'#f0b83c',al:1});text('Ablassmaschine',852,116,62,{a:'center',lo:'#ffb868'});text('Ablassbriefe: '+A.z,852,166,36,{a:'center',f:'#f4ecd8',lo:'#c8bca0'});const dreht=A.t>=0;if(dreht)A.t+=1/60;
  for(let i=0;i<3;i++){const x=572+i*196,y=196;X.fillStyle='#120a14';X.fillRect(x-8,y-8,184,276);const v=X.createLinearGradient(0,y,0,y+260);v.addColorStop(0,'#8a7a58');v.addColorStop(.5,'#f4ead0');v.addColorStop(1,'#8a7a58');X.fillStyle=v;X.fillRect(x,y,168,260);X.save();X.beginPath();X.rect(x,y,168,260);X.clip();const halt=.9+i*.45,rest=dreht?Math.max(0,halt-A.t):0,off=rest*9,k=Math.floor(off);if(dreht){if(k!==A['k'+i]){A['k'+i]=k;if(rest>0)ton('walze',.5)}}for(let q=-1;q<=1;q++){const s=SY[(((A.w[i]+k+q)%4)+4)%4],yy=y+130-(q-(off-k))*130*-1*-1;const [n,a]=s.z(),py=y+130+(q-(off-k))*130;if(a==='u')ui(n,x+84,py,n==='w3'?1.5:4);else ding(n,x+84,py,3.4)}X.restore();X.strokeStyle='#ffd860';X.lineWidth=5;X.strokeRect(x,y,168,260)}
  X.fillStyle='#e02c2c';X.fillRect(552,323,8,8);X.fillRect(1148,323,8,8);
  if(dreht&&A.t>2.0){A.t=-1;const w=A.w,n=[0,0,0,0];w.forEach(q=>n[q]++);let t='Nichts. Der Himmel schweigt.',m=0;const mx=Math.max(...n),q=n.indexOf(mx);if(mx===3){if(q===0){m=300;t='Dreimal Geld: 300 Münzen!'}if(q===1){SP.bonus=1;m=60;t='Bonus: doppelte Münzen im nächsten Lauf!'}if(q===2){m=200;t='Dreimal Token: 200 Münzen!'}if(q===3){const f=[2,3].filter(i=>!SP.frei.w.includes(i));if(f.length){const i=wahl(f);SP.frei.w.push(i);t='Neue Waffe: '+WAF[i].n+'!'}else{m=400;t='Alle Waffen da: 400 Münzen!'}}ton('gewinn')}else if(mx===2){m=[60,40,50,80][q];t=`Zweimal ${SY[q].n}: ${m} Münzen`;ton('muenze')}else ton('landung');SP.m+=m;A.l=t;sichern()}
  if(A.l&&A.t<0)text(A.l,852,530,breit(A.l,40)>720?32:40,{a:'center',f:'#ffe28a',lo:'#f0902c'});
  if(A.t<0&&A.z>0)knopf('Hebel ziehen',852,622,420,90,()=>{A.z--;A.t=0;A.w=[zieh(),zieh(),zieh()];if(rnd()<.32)A.w[1]=A.w[0];if(rnd()<.22)A.w[2]=A.w[1];A.l=null;ton('hebel')},{g:46});if(A.t<0)knopf(A.z?'Überspringen':'Zur Abrechnung',852,706,A.z?260:420,A.z?52:80,()=>geh('abrechnung'),{f:'#5a4a60',g:A.z?28:40})}
// ---------------------------------------------------------------- Ablauf
function pause(){if(ST==='lauf'&&R&&!R.ende){merkeLauf();geh('pause')}}
function merkeLauf(){if(!R||R.ende)return;SP.lauf={w:R.w,herz:R.herz,muenz:R.muenz,mj:R.mj,toete:R.toete,zt:R.zt,met:R.met,hk:R.hk,brief:R.brief,bosse:R.bosse,kerze:R.kerze,urn:R.urn,fig:R.fig,waf:R.waf,zau:SP.zau};sichern()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(AC)AC.suspend().catch(()=>{})}else if(AC)AC.resume().catch(()=>{})});addEventListener('pagehide',pause);
let gedreht=false,rechteck;
function passe(){const w=innerWidth,h=innerHeight;gedreht=h>w*1.05;const a=gedreht?h:w,b=gedreht?w:h,k=Math.min(a/BW,b/BH);CV.style.width=BW*k+'px';CV.style.height=BH*k+'px';CV.style.transform=`translate(-50%,-50%)${gedreht?' rotate(90deg)':''}`;rechteck={k,cx:w/2,cy:h/2}}
addEventListener('resize',passe);addEventListener('orientationchange',()=>setTimeout(passe,200));passe();
function ort(e){let x=e.clientX-rechteck.cx,y=e.clientY-rechteck.cy;if(gedreht)[x,y]=[y,-x];return [x/rechteck.k+BW/2,y/rechteck.k+BH/2]}
const FI={};
function runter(x,y,id){tonAn();if((ST==='kerze'||ST==='automat'||ST==='abrechnung')&&ZT<.6)return;if(ST==='lauf'&&R){if(Math.hypot(x-BW+116,y-166)<82){zaubere();return}for(const k of KN)if(x>=k[0]&&x<=k[0]+k[2]&&y>=k[1]&&y<=k[1]+k[3]){k[4]();return}const li=(x<BW/2)!==!!SP.links;if(li){FI[id]=1;springe()}else schlage();return}for(let i=KN.length-1;i>=0;i--){const k=KN[i];if(x>=k[0]&&x<=k[0]+k[2]&&y>=k[1]&&y<=k[1]+k[3]){k[4]();return}}}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#f'))return;e.preventDefault();const [x,y]=ort(e);runter(x,y,e.pointerId)},{passive:false});
const hoch=e=>{if(FI[e.pointerId]){delete FI[e.pointerId];losgelassen()}};for(const n of['pointerup','touchend','click'])addEventListener(n,()=>{if(ST!=='lade')tonAn()},true);addEventListener('pointerup',hoch);addEventListener('pointercancel',hoch);
for(const n of['touchstart','touchmove','touchend','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('#f')))e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(e.repeat||!document.getElementById('f').hidden)return;const k=e.key.toLowerCase();if(ST==='lauf'){if(k===' '||k==='arrowup'||k==='a')springe();else if(k==='j'||k==='x'||k==='arrowright'||k==='l')schlage();else if(k==='c'||k==='k')zaubere();else if(k==='p'||k==='escape')pause()}else if(k==='enter'&&KN[0])KN[0][4]()});addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k===' '||k==='arrowup'||k==='a')losgelassen()});
// Spielstand als Text
function fenster(a){const f=document.getElementById('f'),t=document.getElementById('ft'),h=document.getElementById('fh'),o=document.getElementById('fo'),m=document.getElementById('fm');f.hidden=false;m.textContent='';if(a===1){h.textContent='Spielstand sichern';t.value='DLV1.'+btoa(unescape(encodeURIComponent(JSON.stringify(SP))));t.readOnly=true;o.textContent='Text kopieren';m.textContent='Kopiere den Text und lege ihn zum Beispiel in deinen Notizen ab.';o.onclick=()=>{t.focus();t.select();t.setSelectionRange(0,99999);const g=()=>m.textContent='Kopiert.';const v=()=>{try{document.execCommand('copy')?g():0}catch(e){}};navigator.clipboard?navigator.clipboard.writeText(t.value).then(g,v):v()}}else{h.textContent='Spielstand laden';t.value='';t.readOnly=false;o.textContent='Laden';m.textContent='Füge hier deinen gesicherten Text ein. Der jetzige Stand wird ersetzt.';o.onclick=()=>{try{const q=JSON.parse(decodeURIComponent(escape(atob(t.value.trim().replace(/^DLV1\./,'')))));if(!q||q.v!==1)throw 0;uebernimm(q);sichern();laut();m.textContent='Geladen.';setTimeout(()=>f.hidden=true,700)}catch(e){m.textContent='Dieser Text passt nicht.'}}}}
document.getElementById('fz').onclick=()=>document.getElementById('f').hidden=true;
// Schleife
let alt=0,rest=0;
function bildSchleife(n){requestAnimationFrame(bildSchleife);let dt=Math.min(.05,(n-alt)/1000||0);alt=n;T+=dt;ZT+=dt;
  if(ST==='lauf'&&R){rest+=dt;let k=0;while(rest>=1/60-1e-4&&k<4&&ST==='lauf'){schritt(1/60);rest-=1/60;k++}if(k===4)rest=0}
  KN=[];X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;(MALE[ST]||MALE.lade)();if(meldT>0){meldT-=dt;const w=breit(meld,36)+80;tafel(BW/2-w/2,330,w,84,{al:.97,e:0});text(meld,BW/2,384,36,{a:'center'})}}
async function los(){laden();requestAnimationFrame(bildSchleife);try{if(window.PAKETE)await pakete(window.PAKETE)}catch(e){fehl='Datei fehlt: '+e;return}try{const F=new FontFace('Deliverance',`url(${ur('deliverance.ttf')})`);await F.load();document.fonts.add(F)}catch(e){}
  try{[D,U,HA]=await Promise.all([js('daten'),js('ui'),js('haende')]);const L=['titel','home','dinge','ikonen','zauber','geschosse','strahl','blut','haendchen',...['truhe','zahnrad','muenze','token','zensiert'].map(q=>'u_'+q),...[0,1,2,3,4].map(i=>'u_k'+i),...[0,1,2,3,4,5].map(i=>'u_w'+i)];let n=0;await Promise.all(L.map(q=>bild(q).then(()=>{lade=++n/L.length})));if(WAF[SP.waf].nur!==undefined&&WAF[SP.waf].nur!==SP.fig)SP.waf=0;figur(SP.fig,SP.waf).catch(()=>{});weltBilder(0).forEach(p=>Promise.resolve(p).catch(()=>{}));geh('titel')}catch(e){fehl='Laden fehlgeschlagen: '+e}}
los();
if(typeof window!=='undefined')window.__spiel={get R(){return R},get ST(){return ST},get SP(){return SP},starte,springe,losgelassen,schlage,zaubere,bossStart,geh,schritt,set fig(v){SP.fig=v},ex:e=>ex(e),loch:d=>loch(d)};
