{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement,R=matchMedia('(prefers-reduced-motion:reduce)').matches;
H.classList.add('js');if(/SamsungBrowser/.test(navigator.userAgent))H.classList.add('sam');
const API=/workers\.dev$|^localhost$/.test(location.hostname),now_=new Date(),XMAS=now_.getMonth()===11||(now_.getMonth()===0&&now_.getDate()<7);
const home=false;const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),wait=(f,s)=>setTimeout(f,s*1000);
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};

/* ---------- sound: recorded music (audio element) + recorded effects (Web Audio) ---------- */
const FX=/*@@FX@@*/{},buf={},songs=['wish','manger','auld'];let ac,mix,on=false,song=0,late=[];
let flat=!API;const tune=()=>flat?`audio/${songs[song]}-2.mp3`:`music/${songs[song]}.mp3`,mus=new Audio();mus.preload='none';mus.onerror=()=>{if(flat)return;flat=true;mus.src=tune();if(on&&!home)mus.play().catch(()=>{})};mus.onended=()=>{song=(song+1)%songs.length;mus.src=tune();if(on)mus.play().catch(()=>{})};
const wake=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mix=ac.createGain();mix.connect(ac.destination);for(const k in FX){const b=Uint8Array.from(atob(FX[k]),c=>c.charCodeAt());ac.decodeAudioData(b.buffer,d=>buf[k]=d,()=>{})}}if(ac.state!=='running')ac.resume()};
const play=(k,vol=1,at=0,rate=1)=>{if(!on||!ac)return;late.push(wait(()=>{if(!on||!buf[k]||document.hidden)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(mix);s.start();played.push(k)},at))};
const played=[],hush=()=>{late.forEach(clearTimeout);late=[]};
// every visit starts with sound on: a phone only allows it from the first tap, so until then the button already says on
let muted=false;const draw=()=>{const b=$('#snd'),s=!muted;b.setAttribute('aria-pressed',s);b.classList.toggle('playing',s);b.querySelector('b').textContent=s?'Sound on':'Sound off'};
const sound=v=>{on=v;muted=!v;if(v){wake();if(home){draw();return}if(!mus.src)mus.src=tune();mus.volume=1;mus.play().catch(()=>{})}else{mus.pause();hush()}draw()};
const first=()=>{if(on){if(ac&&ac.state!=='running')ac.resume();if(!home&&mus.src&&mus.paused&&!document.hidden)mus.play().catch(()=>{})}else if(!muted)sound(true)};
$('#snd').onclick=()=>{sound(!on);play('click',1,.12)};
addEventListener('visibilitychange',()=>{if(document.hidden)mus.pause();else if(on&&!home){mus.play().catch(()=>{});ac&&ac.resume()}});addEventListener('pagehide',()=>mus.pause());

/* ---------- snow and gold ---------- */
const nite=matchMedia('(prefers-color-scheme:dark)');const cv=$('#fx'),cx=cv.getContext('2d');let W,Hh,dark=true,bits=[];const flakes=Array.from({length:innerWidth<700?34:64},(_,i)=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.018+Math.random()*.045,p:i}));
const size=()=>{const k=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;cv.width=W*k;cv.height=Hh*k;cx.setTransform(k,0,0,k,0,0)};size();addEventListener('resize',size);
const burst=(x,y,n=90,up=1)=>{if(R)return;const c=['#f8e5b4','#e2b860','#ffffff','#d23a4f','#c98f34'];for(let i=0;i<n;i++){const a=Math.random()*6.283,s=160+Math.random()*560;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-300*up,w:4+Math.random()*7,h:3+Math.random()*9,r:a,vr:(Math.random()-.5)*14,c:c[i%5],t:0,l:1.8+Math.random()*1.5})}};
let snow=1,lt=0;const tick=t=>{const d=Math.min(.05,(t-lt)/1000||0);lt=t;cx.clearRect(0,0,W,Hh);snow+=((dark?1:0)-snow)*Math.min(1,d*3);
if(snow<.98&&!home)for(const f of flakes)if(f.p%4===0){f.b=(f.b===undefined?f.y:f.b)+f.v*.55*d;if(f.b>1.08)f.b=-.08;const x=(f.x+Math.sin(t/3800+f.p)*.02)*W,s=9+f.r*4;cx.save();cx.globalAlpha=(1-snow)*.09;cx.translate(x,f.b*Hh);cx.rotate(t/(2600+f.p*90)+f.p);cx.fillStyle=nite.matches?'#c98a5c':'#6b2f1c';cx.beginPath();cx.ellipse(0,0,s*.66,s,0,0,7);cx.fill();cx.strokeStyle=nite.matches?'#1a1110':'#fff';cx.lineWidth=s*.16;cx.beginPath();cx.moveTo(0,-s*.9);cx.quadraticCurveTo(s*.4,-s*.2,0,0);cx.quadraticCurveTo(-s*.4,s*.2,0,s*.9);cx.stroke();cx.restore()}
if(snow>.02&&!(home&&!XMAS)){cx.fillStyle='#fff';for(const f of flakes){f.y+=f.v*d;f.x+=Math.sin(t/1700+f.p)*.0007;if(f.y>1.02){f.y=-.02;f.x=Math.random()}cx.globalAlpha=snow*(.12+f.r*.13);cx.beginPath();cx.arc(f.x*W,f.y*Hh,f.r,0,7);cx.fill()}}
bits=bits.filter(b=>b.t<b.l);for(const b of bits){b.t+=d;b.vy+=640*d;b.vx*=1-1.1*d;b.vy*=1-.9*d;b.x+=b.vx*d;b.y+=b.vy*d;b.r+=b.vr*d;cx.save();cx.globalAlpha=Math.min(1,(b.l-b.t)*2);cx.translate(b.x,b.y);cx.rotate(b.r);cx.scale(1,Math.cos(b.t*7+b.w));cx.fillStyle=b.c;cx.fillRect(-b.w/2,-b.h/2,b.w,b.h);cx.restore()}cx.globalAlpha=1;requestAnimationFrame(tick)};if(!R)requestAnimationFrame(tick);

/* ---------- family portraits ---------- */
const P={mom:['Mom',.98,1,-.02,[.47,.13,.62,2]],frank:['Frank',.66,1,.05,[.5,.12,.9,-5]],sean:['Sean',.7,1.136,-.04,[.507,.114,.886,-2]],amber:['Amber',.8,1.107,-.04,[.538,.118,.717,6]],mylo:['Mylo',1.02,.852,.0,[.49,.104,.408,-3]],kc:['KC',1.04,.761,.03,[.541,.098,.388,4]]};
const RATIO={mom:620/620,frank:430/301,sean:560/345,amber:480/347,mylo:320/383,kc:410/560};
const face=(k,n)=>{const[nm,w,,b,[hx,hy,hw,hr]]=P[k];return`<div class="av" style="--n:${n}"><div><span style="width:${w*100}%;left:${50-w*50}%;bottom:${b*66}%"><img src="img/${k}.webp" alt="${nm}"><svg class="hat" viewBox="0 0 130 100" style="width:${hw*120.4}%;left:${(hx-hw*.5556)*100}%;top:${(hy-hw*.7407/RATIO[k])*100}%;transform-origin:46.2% 80%;transform:rotate(${hr}deg)" aria-hidden="true"><use href="#hat"/></svg></span></div></div>`};
$$('[data-crew]').forEach(c=>{const big='big'in c.dataset;c.innerHTML=c.dataset.crew.split(',').map((k,n)=>big?`<button type="button" data-who="${k}" data-a="z" style="--i:${n+1}">${face(k,n)}${P[k][0]}</button>`:`<figure>${face(k,n)}</figure>`).join('')});
const voice=k=>k==='mylo'?play('bark1'):k==='kc'?play('bark2',1,0,1.12):play('chime',1,0,k==='amber'?1.12:1);
const visited=new Set();

/* ---------- headings rise word by word ---------- */
$$('section:not(#top) h2').forEach(h=>{h.removeAttribute('data-a');h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="wd" aria-hidden="true"><i style="--i:${i}">${esc(w)}</i></span>`).join(' ')});

/* ---------- each step: what happens as it comes into view ---------- */
const countUp=()=>$$('.facts b').forEach((e,i)=>{const to=+e.dataset.to,a=+(e.dataset.from||0);if(R)return;e.textContent=a;const t0=performance.now()+300+i*160,f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/1300));e.textContent=Math.round(a+(to-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
const ENTER={gift(){countUp();play('sparkle',1,.3);[0,1,2,3].forEach(i=>play('pop',.6,.35+i*.12,1+i*.09))},
trip(){play('bells',.8);play('drive',.9,.3);play('horn',.7,3.6);play('box',1,5.1);play('doorbell',.9,5.4);play('pour',1.6,5.9);play('bark1',.6,8.6)},
why(){play('gleam',.8,.2);play('chime',.8,.5);play('chime',.8,.8,1.12)},
end(){play('bells',1);play('gleam',1,.4);['sean','amber','mylo','kc'].forEach((k,i)=>play(k==='mylo'?'bark1':k==='kc'?'bark2':'chime',.7,1+i*.45,1+i*.05));wait(()=>{burst(W*.25,Hh*.55,70);burst(W*.75,Hh*.55,70)},.5)},
start(){play('box',.9,.2);[0,1,2].forEach(i=>play('chime',.8,.6+i*.35,1+i*.12));play('gleam',.9,1.7);play('pour',1.4,2.1)}};
const secs=()=>$$('section');
const enter=s=>{if(s.id==='top'||home)return;s.classList.add('in');if(visited.has(s.id))return;visited.add(s.id);hush();ENTER[s.id]&&ENTER[s.id]()};

/* ---------- the walkthrough is a deck: one card per screen, each sized to fit ---------- */
let idx=0,busy=0,cur;const L=secs(),stop=()=>{},Go=$('#go'),lab=Go.firstElementChild;
const meas=list=>{const w=H.clientWidth||innerWidth,h=(!home&&L[0].offsetHeight)||H.clientHeight||innerHeight;H.classList.add('m');list.forEach(s=>{const c=s.querySelector('.w');if(s.id==='top')return;c.style.zoom='';c.style.removeProperty('--vw');if(home&&(s.id!=='bags'||s.hidden))return;s.style.minHeight='0';
const g=getComputedStyle(s),pad=parseFloat(g.paddingTop)+parseFloat(g.paddingBottom),room=h-pad,more=s.id==='ask'?96:0;s.style.height='auto';s.style.bottom='auto';
const tall=z=>{c.style.zoom=z;c.style.setProperty('--vw',w/100/z+'px');return s.getBoundingClientRect().height-pad+more*z};
let lo=.45,hi=w>=700&&h>=640?1.4:w<700&&h>w?1.16:1.1;if(tall(1)<=room){lo=1;if(hi>1&&tall(hi)<=room*.92)lo=hi;else if(hi>1)for(let k=0;k<6;k++){const m=(lo+hi)/2;tall(m)<=room*.92?lo=m:hi=m}}else{hi=1;for(let k=0;k<8;k++){const m=(lo+hi)/2;tall(m)<=room?lo=m:hi=m}}
tall(lo);s.style.height='';s.style.bottom='';s.style.minHeight='';s.dataset.z=lo.toFixed(2);s.dataset.fit=1});void H.offsetHeight;H.classList.remove('m');};
// fit only the card on screen, then get the others ready one at a time while nothing is moving
let pq;const prep=()=>{clearTimeout(pq);pq=setTimeout(function go(){if(home)return;if(Date.now()<busy||document.hidden){pq=setTimeout(go,250);return}const n=[...L.slice(idx),...L.slice(0,idx)].find(s=>s.id!=='top'&&!s.dataset.fit);if(n){meas([n]);pq=setTimeout(go,90)}},350)};
const fit=one=>{if(one&&one.id)return meas([one]);L.forEach(s=>delete s.dataset.fit);if(home)return meas(L);if(cur.id!=='top')meas([cur]);prep()};
const tint=s=>{const d=s.classList.contains('dark'),c=getComputedStyle(s).backgroundColor,l=/rgba\(0, 0, 0, 0\)|transparent/.test(c)?(nite.matches?'#201613':'#f7f1ee'):c;H.style.backgroundColor=document.body.style.backgroundColor=d?'#26090f':l;$('meta[name=theme-color]').content=d?'#5b101d':l};
// Next rests (hidden) until the page's animation is done; a page already seen only waits for the slide
const RUN={why:1900,taste:3000,gift:1900,trip:6600,bags:2700,passport:2600,map:3300,brew:2600,ask:1900,end:2100,start:2300},seen_=new Set();let held=0,ht,homeAt=0;
const hold=ms=>{clearTimeout(ht);held=Date.now()+ms;[Go,$('#prev')].forEach(b=>b.classList.toggle('wait',ms>0));Go.setAttribute('aria-disabled',ms>0);if(ms>0)ht=setTimeout(()=>hold(0),ms)};
const step=(k,quiet)=>{k=Math.max(0,Math.min(L.length-1,k));if(k===idx&&!quiet)return;idx=k;cur=L[k];L.forEach((s,i)=>{s.classList.toggle('cur',i===k);s.classList.toggle('gone',i<k);s.inert=i!==k});
dark=cur.classList.contains('dark');$('#bar').style.transform=`scaleX(${k/(L.length-1)})`;const n=L[k+1];lab.textContent=n?`Next: ${n.dataset.n}`:'';H.classList.toggle('last',!n);if(!n&&!quiet){store('coffee-done','1');unfull()}H.classList.toggle('first',k===0);$$('#dots button').forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
tint(cur);hold(quiet||!k?0:R?600:seen_.has(cur.id)?950:RUN[cur.id]||1900);if(quiet)return;seen_.add(cur.id);if(!cur.dataset.fit)fit(cur);busy=Date.now()+900;play('whoosh',.8);visited.delete(cur.id);cur.classList.remove('in');wait(()=>{if(home||L[idx]!==L[k])return;enter(L[k]);const t=L[k].querySelector('h2');if(t){t.tabIndex=-1;t.focus({preventScroll:true})}},R?0:.3)};
const live_=()=>!home&&H.classList.contains('ready'),move=d=>{if(!live_()||Date.now()<busy||(d>0&&Date.now()<held))return;first();step(idx+d)};
Go.onclick=()=>{if(!live_()||Date.now()<held)return;first();step(idx+1)};$('#prev').onclick=()=>{if(Date.now()<busy||Date.now()<held)return;first();step(idx-1)};
let t0;addEventListener('touchstart',e=>{t0=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});addEventListener('touchend',e=>{if(!t0)return;const x=e.changedTouches[0].clientX-t0[0],y=e.changedTouches[0].clientY-t0[1];t0=null;if(Math.abs(y)>56&&Math.abs(y)>Math.abs(x)*1.4&&!(y<0&&idx===L.length-1))move(y<0?1:-1)},{passive:true});
let wh=0,wt=0;addEventListener('wheel',e=>{if(!live_()||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const n=Date.now();if(n-wt>180)wh=0;if(n<busy+250){wt=n;wh=0;return}wt=n;wh+=e.deltaY;if(Math.abs(wh)>50&&!(wh>0&&idx===L.length-1)){const d=wh>0?1:-1;wh=0;move(d)}},{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog'))return;const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];if(d&&live_()){e.preventDefault();if(!(d>0&&idx===L.length-1))move(d)}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(fit,120)});document.fonts&&document.fonts.ready.then(()=>fit());addEventListener('load',()=>fit());
const dots=()=>{$('#dots').innerHTML=L.map(s=>`<button type="button" aria-label="Go to ${s.dataset.n}"></button>`).join('');$$('#dots button').forEach((b,i)=>b.onclick=()=>{first();step(i)})};

/* ---------- home: what they see every time after the first ---------- */
const top_=$('#top'),back=()=>{top_.classList.add('open');H.classList.add('ready');step(L.length-1,1);fit();enter(cur)};
const story=()=>{seen_.clear();H.classList.remove('home','ready','off');visited.clear();L.forEach(s=>{s.hidden=false;s.classList.remove('in')});H.classList.add('deck');step(0,1);fit();top_.classList.remove('open');dark=true;scrollTo(0,0);if(on){mus.currentTime=0;sound(true)}wait(()=>$('#unwrap').focus({preventScroll:true}),.05)};
const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),full=()=>{const f=H.requestFullscreen;if(apple||!f||document.fullscreenElement)return;try{const q=f.call(H,{navigationUI:'hide'});q&&q.catch(()=>{})}catch(e){}},unfull=()=>{if(document.fullscreenElement)try{document.exitFullscreen().catch(()=>{})}catch(e){}};
$('#unwrap').onclick=()=>{if(top_.classList.contains('open'))return;full();first();if(!+store('coffee-opened'))store('coffee-opened',Date.now());busy=Date.now()+(R?0:2300);top_.classList.add('open');play('paper',1);play('whoosh',.9,.35);play('gleam',1,.7);[.75,.9,1.05].forEach((t,i)=>play('pop',1,t,.85+i*.14));['chime','chime','bark1','bark2'].forEach((k,i)=>play(k,.75,1.7+i*.42,1+i*.04));play('bells',.7,1);
wait(()=>{const r=$('#stage').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.5,150)},R?0:.6);wait(()=>{if(home)return;H.classList.add('ready');$('#go').focus({preventScroll:true})},R?0:2.4)};
top_.addEventListener('click',e=>{if(!top_.classList.contains('open')&&!e.target.closest('button,a'))$('#unwrap').click()});
// the printed QR carries this family's private gift link after the #: it never reaches our server and is not in this code
const gk=(/^#(\d{6,20}\/[0-9a-f]{32})$/.exec(location.hash)||[])[1]||store('coffee-gift')||'';if(gk)store('coffee-gift',gk);
if(/^\d{6,20}\/[0-9a-f]{32}$/.test(gk))$('#redeem').href='https://checkout.shopify.com/gift_cards/'+gk+'?redeem=1&utm_source=shopify&utm_medium=qrcode&utm_campaign=Gift_subscription';
else $('#how').textContent='It opens Trade, the company that sends the coffee. Type in the code from your card.';
$('#redeem').onclick=()=>{play('sparkle',.9);unfull()};$('#rewrap').onclick=()=>{first();play('paper',.7);story()};
{let s=7;const q=()=>(s=(s*16807)%2147483647)/2147483647;$('#lights').innerHTML=Array.from({length:innerWidth<700?17:26},(_,i)=>{const z=q()**1.6,d=26+z*(innerWidth<700?92:150);return`<i style="left:${(q()*108-6).toFixed(1)}%;top:${(q()**1.35*64-8).toFixed(1)}%;width:${d|0}px;height:${d|0}px;filter:blur(${(1+z*5).toFixed(1)}px);--o:${(.34-z*.22).toFixed(2)};--c:${['255,205,130','255,226,176','236,120,96','255,184,98','255,205,130'][i%5]};animation-delay:-${(q()*8).toFixed(1)}s"></i>`}).join('')}
$$('#end [data-who]').forEach(b=>b.onclick=()=>{first();voice(b.dataset.who);const a=b.querySelector('.av'),r=a.getBoundingClientRect();a.classList.remove('hop');void a.offsetWidth;a.classList.add('hop');burst(r.left+r.width/2,r.top+r.height/2,26,.6)});
const mq=matchMedia('(max-width:900px)'),mf=matchMedia('(min-width:561px) and (max-width:900px) and (min-height:481px) and (max-height:930px)'),road=()=>$('#road').setAttribute('viewBox',mf.matches?'168 40 626 304':mq.matches?'206 40 560 315':'0 40 1000 330');road();[mq,mf].forEach(m=>m.addEventListener&&m.addEventListener('change',road));
nite.addEventListener&&nite.addEventListener('change',()=>tint(cur));dots();draw();H.classList.add('deck');step(0,1);fit();// a phone that has already seen the gift opens on the last card; #gift always starts it over
if(location.hash!=='#gift'&&store('coffee-done'))back();
window.__gift={played,step,state:()=>({on,cur:cur.id,song:songs[song],t:mus.currentTime,paused:mus.paused,dec:Object.keys(buf).length})};
}