{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement,R=matchMedia('(prefers-reduced-motion:reduce)').matches;
H.classList.add('js');
const SITE='https://coffee-gift.sean-p-conners.workers.dev/',API=/workers\.dev$|^localhost$/.test(location.hostname),now_=new Date(),XMAS=now_.getMonth()===11||(now_.getMonth()===0&&now_.getDate()<7);
let D=JSON.parse($('#data').textContent),B=D.bags,home=false;const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),wait=(f,s)=>setTimeout(f,s*1000);
const store=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};

/* ---------- sound: recorded music (audio element) + recorded effects (Web Audio) ---------- */
const FX=/*@@FX@@*/{},buf={},songs=['wish','manger','auld'];let ac,mix,on=false,song=0,late=[];
const mus=new Audio();mus.preload='none';mus.onended=()=>{song=(song+1)%songs.length;mus.src=`audio/${songs[song]}.mp3`;if(on)mus.play().catch(()=>{})};
const wake=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mix=ac.createGain();mix.connect(ac.destination);for(const k in FX){const b=Uint8Array.from(atob(FX[k]),c=>c.charCodeAt());ac.decodeAudioData(b.buffer,d=>buf[k]=d,()=>{})}}if(ac.state!=='running')ac.resume()};
const play=(k,vol=1,at=0,rate=1)=>{if(!on||!ac)return;late.push(wait(()=>{if(!on||!buf[k]||document.hidden)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(mix);s.start();played.push(k)},at))};
const played=[],hush=()=>{late.forEach(clearTimeout);late=[]};
const draw=()=>{const b=$('#snd');b.setAttribute('aria-pressed',on);b.classList.toggle('playing',on);b.querySelector('b').textContent=on?'Sound on':'Sound off'};
const sound=(v,save)=>{on=v;if(save)store('coffee-sound',v?'1':'0');if(v){wake();if(home){draw();return}if(!mus.src)mus.src=`audio/${songs[song]}.mp3`;mus.volume=.62;mus.play().catch(()=>{})}else{mus.pause();hush()}draw()};
const first=()=>{if(!on&&store('coffee-sound')!=='0')sound(true)};
$('#snd').onclick=()=>{sound(!on,true);play('click',1,.12)};
addEventListener('visibilitychange',()=>{if(document.hidden)mus.pause();else if(on&&!home){mus.play().catch(()=>{});ac&&ac.resume()}});addEventListener('pagehide',()=>mus.pause());

/* ---------- snow and gold ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let W,Hh,dark=true,bits=[];const flakes=Array.from({length:innerWidth<700?34:64},(_,i)=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.018+Math.random()*.045,p:i}));
const size=()=>{const k=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;cv.width=W*k;cv.height=Hh*k;cx.setTransform(k,0,0,k,0,0)};size();addEventListener('resize',size);
const burst=(x,y,n=90,up=1)=>{if(R)return;const c=['#f8e5b4','#e2b860','#ffffff','#d23a4f','#c98f34'];for(let i=0;i<n;i++){const a=Math.random()*6.283,s=160+Math.random()*560;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.8-300*up,w:4+Math.random()*7,h:3+Math.random()*9,r:a,vr:(Math.random()-.5)*14,c:c[i%5],t:0,l:1.8+Math.random()*1.5})}};
let snow=1,lt=0;const tick=t=>{const d=Math.min(.05,(t-lt)/1000||0);lt=t;cx.clearRect(0,0,W,Hh);snow+=((dark?1:0)-snow)*Math.min(1,d*3);
if(snow<.98&&!home)for(const f of flakes)if(f.p%4===0){f.b=(f.b??f.y)+f.v*.55*d;if(f.b>1.08)f.b=-.08;const x=(f.x+Math.sin(t/3800+f.p)*.02)*W,s=9+f.r*4;cx.save();cx.globalAlpha=(1-snow)*.09;cx.translate(x,f.b*Hh);cx.rotate(t/(2600+f.p*90)+f.p);cx.fillStyle='#6b2f1c';cx.beginPath();cx.ellipse(0,0,s*.66,s,0,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=s*.16;cx.beginPath();cx.moveTo(0,-s*.9);cx.quadraticCurveTo(s*.4,-s*.2,0,0);cx.quadraticCurveTo(-s*.4,s*.2,0,s*.9);cx.stroke();cx.restore()}
if(snow>.02&&!(home&&!XMAS)){cx.fillStyle='#fff';for(const f of flakes){f.y+=f.v*d;f.x+=Math.sin(t/1700+f.p)*.0007;if(f.y>1.02){f.y=-.02;f.x=Math.random()}cx.globalAlpha=snow*(.12+f.r*.13);cx.beginPath();cx.arc(f.x*W,f.y*Hh,f.r,0,7);cx.fill()}}
bits=bits.filter(b=>b.t<b.l);for(const b of bits){b.t+=d;b.vy+=640*d;b.vx*=1-1.1*d;b.vy*=1-.9*d;b.x+=b.vx*d;b.y+=b.vy*d;b.r+=b.vr*d;cx.save();cx.globalAlpha=Math.min(1,(b.l-b.t)*2);cx.translate(b.x,b.y);cx.rotate(b.r);cx.scale(1,Math.cos(b.t*7+b.w));cx.fillStyle=b.c;cx.fillRect(-b.w/2,-b.h/2,b.w,b.h);cx.restore()}cx.globalAlpha=1;requestAnimationFrame(tick)};if(!R)requestAnimationFrame(tick);

/* ---------- family portraits ---------- */
const P={dad:['Dad',.74,1.103,-.04,[.534,.1,.84,-4]],mom:['Mom',.84,1.1,-.04,[.518,.1,.583,0]],sean:['Sean',.7,1.136,-.04,[.507,.114,.886,-2]],amber:['Amber',.8,1.107,-.04,[.538,.118,.717,6]],mylo:['Mylo',1.02,.852,.0,[.49,.104,.408,-3]],kc:['KC',1.04,.761,.03,[.541,.098,.388,4]]};
const RATIO={dad:459/308,mom:560/428,sean:560/345,amber:480/347,mylo:320/383,kc:410/560};
const face=(k,n)=>{const[nm,w,,b,[hx,hy,hw,hr]]=P[k];return`<div class="av" style="--n:${n}"><div><span style="width:${w*100}%;left:${50-w*50}%;bottom:${b*66}%"><img src="img/${k}.webp" alt="${nm}"><svg class="hat" viewBox="0 0 130 100" style="width:${hw*120.4}%;left:${(hx-hw*.5556)*100}%;top:${(hy-hw*.7407/RATIO[k])*100}%;transform-origin:46.2% 80%;transform:rotate(${hr}deg)" aria-hidden="true"><use href="#hat"/></svg></span></div></div>`};
$$('[data-crew]').forEach(c=>{const big='big'in c.dataset;c.innerHTML=c.dataset.crew.split(',').map((k,n)=>big?`<button type="button" data-who="${k}" data-a="z" style="--i:${n+1}">${face(k,n)}${P[k][0]}</button>`:`<figure>${face(k,n)}</figure>`).join('')});
const voice=k=>k==='mylo'?play('bark1'):k==='kc'?play('bark2',1,0,1.12):play('chime',1,0,k==='amber'?1.12:1);

/* ---------- content from the data block ---------- */
const T=['Ordered','Roasting','Shipped','Delivered'],IC=['<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>','<path d="M12 3c4 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 2 3 3 1-3 1-5 1-8z"/>','<path d="M2 7h12v10H2zM14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>','<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>'];
const pal=['#7a1a2b','#2c4a4e','#6b3a1c','#3f2a55','#8a5a18'],F={sunbeam:[505,820],night:[759,820],high:[344,514]};
const pic=(b,i,lazy)=>F[b.art]?`<img src="img/${b.art}.webp" width="${F[b.art][0]}" height="${F[b.art][1]}" alt="Bag of ${esc(b.name)} coffee">`:`<svg viewBox="0 0 200 270" role="img" aria-label="Bag of ${esc(b.name)} coffee"><use href="#plain" fill="${pal[i%5]}"/>${b.name.split(' ').reduce((a,w)=>{const l=a.length-1;l>=0&&(a[l]+' '+w).length<12?a[l]+=' '+w:a.push(w);return a},[]).slice(0,4).map((l,k)=>`<text x="92" y="${116+k*28}" font-family="Abril Fatface,Georgia,serif" font-size="${l.length>9?20:25}" text-anchor="middle" fill="#fff">${esc(l)}</text>`).join('')}<text x="92" y="236" font-family="Hanken Grotesk,Arial,sans-serif" font-size="13" text-anchor="middle" fill="#ffffffcc">${esc(b.roaster)}</text></svg>`;
const quiz=`<svg viewBox="0 0 200 270" aria-hidden="true"><use href="#plain" fill="#8c1226"/><text x="92" y="172" font-family="Abril Fatface,Georgia,serif" font-size="100" text-anchor="middle" fill="#f8e5b4">?</text></svg>`;
let live,done,got,nx,sheets,SH=[],sheet=-1,asked=[];const visited=new Set();
const bar=n=>`<span class="bar" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'f':''}" style="--k:${i}"></i>`).join('')}</span>`;
const say=b=>[`It's ordered. ${b.roaster} in ${b.town.split(',')[0]} roasts it next.`,`${b.roaster} in ${b.town.split(',')[0]} is roasting it now.`,`It's roasted and on its way to your house.`,`It's at your house. Time to put a pot on.`][b.step];

/* what was asked for each coffee, the same on every phone */
const mine=()=>{try{return JSON.parse(store('coffee-mine'))||{}}catch{return{}}};
const DID={delay:c=>`Pushing it back ${c.detail}`,skip:()=>'Skipping this one',sooner:()=>'Sending it sooner',swap:c=>c.detail==='Surprise us'?'Swapping it for a surprise':`Swapping it for ${c.detail==='Decaf'?'decaf':'something '+c.detail.toLowerCase()}`,other:()=>'Your request'};
const reqFor=b=>asked.find(c=>c.bag===b.name&&c.action!=='rate'&&!(c.state==='done'&&Date.now()-c.at>4*864e5)),rateFor=b=>(asked.find(c=>c.bag===b.name&&c.action==='rate')||{}).detail;
const I={delay:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2.500"/>',skip:'<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',swap:'<path d="M4 9h14l-4-4M20 15H6l4 4"/>',sooner:'<path d="M13 3L6 13.500h5.500L10.500 21 18 10.500h-5.500z"/>'},ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const acts=b=>{const c=reqFor(b),rt=rateFor(b),go=(k,t)=>`<button type="button" data-do="${k}">${ico(k)}${t}</button>`;
if(b.step===3)return rt?`<div class="note ok"><b>You said: ${esc(rt)}</b><span>We'll keep it in mind for the next ones.</span></div>`:`<p class="q">How was it?</p><div class="rate">${['Loved it','It was good','Not for us'].map(x=>`<button type="button" data-rate="${x}">${x}</button>`).join('')}</div>`;
if(c){const own=mine()[b.name],s={new:'Got it. We\'ll take care of it.',working:'In the works.',done:'All set.'}[c.state]||'';return`<div class="note ${c.state==='done'?'ok':''}"><b>${esc((DID[c.action]||DID.other)(c))}</b><span>${s}</span></div><div class="undo">${own&&c.state==='new'?'<button type="button" data-undo>Undo</button>':''}<button type="button" data-again>Change something else</button></div>`}
if(b.step>0)return`<div class="note"><b>${b.step===1?'Already roasting':'Already on its way'}</b><span>This one's locked in. You can change the next ones.</span></div>`;
return`<div class="four">${go('delay','Push it back')}${go('skip','Skip it')}${go('swap','Swap it')}${go('sooner','Get it sooner')}</div>`};
const city=b=>b.town.split(',')[0],when=b=>b.eta?b.eta[0].toLowerCase()+b.eta.slice(1):'';
const specs=b=>b.roast?`<dl class="spec"><div><dt>Roast</dt><dd>${bar(b.roast[0])}${esc(b.roast[1])}</dd></div><div><dt>Body</dt><dd>${bar(b.body)}${b.body} of 5</dd></div><div><dt>Acidity</dt><dd>${bar(b.acidity)}${b.acidity} of 5</dd></div>${(b.facts||[]).map(x=>`<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`:'';
const line=b=>b.step===null?`Up next, from ${b.roaster} in ${city(b)}.`:[`It's ordered. ${b.roaster} in ${city(b)} roasts it next.`,`${b.roaster} in ${city(b)} is roasting it now.`,`It's on its way to your house.`,`It's at your house. Time to put a pot on.`][b.step];
const rail=$('#now'),at=k=>SH[k].offsetLeft-SH[0].offsetLeft;
const setSheet=(k,snd)=>{if(k===sheet)return;sheet=k;SH.forEach((e,i)=>e.classList.toggle('on',i===k));$$('#tabs button').forEach((e,i)=>e.setAttribute('aria-pressed',i===k));if(snd){play('whoosh',.6);play('chime',.6,.35,1+k*.1)}};
rail.addEventListener('scroll',()=>{let k=0;SH.forEach((_,i)=>{if(Math.abs(at(i)-rail.scrollLeft)<Math.abs(at(k)-rail.scrollLeft))k=i});if(rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-4)k=SH.length-1;setSheet(k,visited.has('bags')||home)},{passive:true});
const paint=()=>{
live=B.filter(b=>b.step!==null&&b.step<3);done=B.filter(b=>b.step===3);got=done.length;nx=B.filter(b=>b.step===null);
const last=done.slice(-1);sheets=[...last,...live,...nx].slice(0,4);if(!sheets.length)sheets=B.slice(-1);
const keep=sheet<0?Math.min(last.length&&live.length?1:0,sheets.length-1):Math.min(sheet,sheets.length-1),left=rail.scrollLeft,again=sheet>=0;
rail.innerHTML=sheets.map(b=>`<article class="now" data-b="${B.indexOf(b)}" aria-label="${esc(b.name)}"><div class="shot">${pic(b,B.indexOf(b))}</div><div class="hd"><h3>${esc(b.name)}</h3><p class="say">${esc(line(b))}</p></div><div class="bd">${b.eta&&b.step!==3?`<p class="eta">${esc(b.eta)}</p>`:''}<ol class="track" style="--p:${b.step||0}">${T.map((s,i)=>`<li class="${b.step!==null&&i<=b.step?'ok':''} ${i===b.step&&i<3?'here':''}"${i===b.step?' aria-current="step"':''}><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[i]}</svg></i>${s}</li>`).join('')}</ol><p class="abt">${esc(b.about)}</p><ul class="tags">${b.taste.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="do">${acts(b)}</div><button type="button" class="info" data-info>More about this coffee</button></div></article>`).join('');
SH=[...rail.children];$('#tabs').innerHTML=sheets.length>1?sheets.map(b=>`<button type="button">${esc(b.name)}</button>`).join(''):'';
$$('#tabs button').forEach((b,k)=>b.onclick=()=>rail.scrollTo({left:at(k),behavior:R?'auto':'smooth'}));sheet=-1;setSheet(keep);rail.scrollLeft=again?left:at(keep);
$('#upd').textContent=`Tracker updated ${D.updated}`;
const h=new Date().getHours();$('#hey').textContent=`Good ${h<12?'morning':h<17?'afternoon':'evening'}, Mom & Dad`;
const n=live.slice().sort((x,y)=>y.step-x.step)[0]||nx[0];$('#hello').textContent=n?`${n.name} is ${n.step===null?'next':['next','roasting now','on its way','here'][n.step]}${n.eta?`, ${when(n)}`:''}.`:got?`${done[got-1].name} is at your house.`:"Here's your coffee.";
$('#count').textContent=got>=D.total?'Every bag is in. We hope you found a favorite.':got?`${got} down, ${D.total-got} to go. Each one gets a stamp when it arrives.`:`${D.total} bags between now and the end of June. Each one gets a stamp when it arrives.`;
$('#pass').innerHTML=Array.from({length:D.total},(_,i)=>{const b=B[i];return b?`<li data-a="z" style="--i:${i}"><button type="button" data-b="${i}"><div class="pic">${pic(b,i)}${b.step===3?`<em>${esc(rateFor(b)||'Enjoyed')}</em>`:''}</div><b>${esc(b.name)}</b><span>${esc(b.step===null?'Up next':b.step===3?b.got||'Delivered':['Ordered','Roasting now','On the way'][b.step])}</span></button></li>`:`<li data-a="z" style="--i:${i}"><div class="pic"><div class="q">?</div></div><b>Bag ${i+1}</b><span>A surprise</span></li>`}).join('');
pins()};
const rad=Math.PI/180,sn=x=>Math.sin(x*rad),N=(sn(29.5)+sn(45.5))/2,C=Math.cos(29.5*rad)**2+2*N*sn(29.5),rho=a=>Math.sqrt(C-2*N*sn(a))/N,raw=([la,lo])=>{const h=N*(lo+96)*rad,q=rho(la);return[q*Math.sin(h),-q*Math.cos(h)]},o=raw([38.7,-96.6]);let pt=[];const pins=()=>{pt=B.map(b=>{const p=raw(b.at);return[Math.round(487.5+1300*(p[0]-o[0])),Math.round(305+1300*(o[1]-p[1]))]});
$('#pins').innerHTML=B.map((b,i)=>`<g class="pinm" data-i="${i}" style="--i:${i}" transform="translate(${pt[i]})"><circle class="halo" r="26" fill="none" stroke="#f8e5b4" stroke-width="4"/><g class="dot"><g class="big"><path d="M0 0C-8-18-25-30-25-50a25 25 0 0 1 50 0C25-30 8-18 0 0Z" fill="#e2b860"/><circle cy="-50" r="17" fill="#3a0911"/><text y="-43" font-family="Hanken Grotesk,Arial,sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="#f8e5b4">${i+1}</text></g></g></g>`).join('');
$('#towns').innerHTML=B.map((b,i)=>`<button type="button" data-i="${i}">${esc(b.town.split(',')[0])}</button>`).join('');
pick(0)};
$('#map').addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(g)pick(+g.dataset.i,1)});const pick=(i,snd)=>{const b=B[i];$$('#towns button').forEach((e,k)=>e.setAttribute('aria-pressed',k===i));$$('.pinm').forEach((e,k)=>e.classList.toggle('on',k===i));$('#story').innerHTML=`<div class="fade">${pic(b,i)}</div><div class="fade"><h3>${esc(b.roaster)}</h3><b>${esc(b.town)}. Bag ${i+1}: ${esc(b.name)}</b><p>${esc(b.story)}</p></div>`;if(snd)play('pop',1,0,1+i*.08)};
paint();
const QA=[["Do we need to do anything?","No. It's all taken care of. Just watch for the package and enjoy it."],["How do we change a delivery?","Open the coffee and use the buttons right on it. You can push it back, skip it, swap it or get it sooner, any time before it starts roasting."],["What will the package look like?","It ships through a company called Trade, so look for that name. Each bag is 10.9 ounces."],["What if we don't like one?","Tell us. Once it arrives, tap how you liked it and we'll keep that in mind for the next ones."],["How do we keep it fresh?","Seal it tight and keep it in a cool, dark cupboard. Skip the fridge. Ground coffee tastes best in the first couple of weeks."],["How do we get back here?","Scan the same code. It opens right to your coffee. You can also add it to your phone's home screen."]];
$('#qs').innerHTML=QA.map((q,i)=>`<div data-a style="--i:${i*.7}"><h3 style="font-size:inherit"><button type="button" aria-expanded="false" aria-controls="q${i}">${q[0]}<i aria-hidden="true"></i></button></h3><div class="ans" id="q${i}"><p>${q[1]}</p></div></div>`).join('');
$$('#qs button').forEach(b=>b.onclick=()=>{const v=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',v);$('#'+b.getAttribute('aria-controls')).classList.toggle('o',v);play(v?'page':'click')});

/* ---------- headings rise word by word ---------- */
$$('section:not(#top) h2').forEach(h=>{h.removeAttribute('data-a');h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span class="wd" aria-hidden="true"><i style="--i:${i}">${esc(w)}</i></span>`).join(' ')});

/* ---------- pot ---------- */
let cups=8,pt0=0;const pot=s=>{$('#cups').textContent=cups;$('#tbs').textContent=cups*2;$('#oz').textContent=cups*6;$('#fill').style.transform=`translateY(${(12-cups)*15}px)`;$('#less').disabled=cups<=2;$('#more').disabled=cups>=12;if(s){const p=$('#pot');p.classList.remove('pouring');void p.getBoundingClientRect();if(s>0)p.classList.add('pouring');const n=Date.now();if(s>0&&n-pt0>1700){play('pour',.9);pt0=n}else play('click')}};
$('#less').onclick=()=>{if(cups>2){cups--;pot(-1)}};$('#more').onclick=()=>{if(cups<12){cups++;pot(1)}};pot();

/* ---------- each step: what happens as it comes into view ---------- */
const countUp=()=>$$('.facts b').forEach((e,i)=>{const to=+e.dataset.to,a=+(e.dataset.from||0);if(R)return;e.textContent=a;const t0=performance.now()+300+i*160,f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/1300));e.textContent=Math.round(a+(to-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
const ENTER={gift(){countUp();play('sparkle',1,.3);[0,1,2,3].forEach(i=>play('pop',.6,.35+i*.12,1+i*.09))},
trip(){play('bells',.8);play('drive',.9,.3);play('horn',.7,3.6);play('box',1,5.1);play('doorbell',.9,5.4);play('bark1',.7,6.6)},
why(){play('gleam',.8,.2);play('chime',.8,.5);play('chime',.8,.8,1.12)},
bags(){play('box',.9,.2);live.length&&[...Array(live[0].step+1)].forEach((_,i)=>play('chime',.8,.7+i*.45,1+i*.12))},
passport(){play('page',1,.1);for(let i=0;i<D.total;i++)play('pop',.4,.3+i*.095,.85+i*.05);done.forEach((_,i)=>play('stamp',1,1.3+i*.35))},
map(){play('gleam',.7,.2);B.forEach((_,i)=>play('pop',1,1.6+i*.35,.9+i*.1))},
taste(){play('sparkle',.9,.4);play('chime',1,1.7)},
brew(){const p=$('#pot');if(!R){$('#fill').style.transform='translateY(230px)';wait(()=>{p.classList.remove('pouring');void p.getBoundingClientRect();p.classList.add('pouring');pot()},.7)}play('pour',.9,.75);pt0=Date.now()+900},
ask(){play('page',1,.2);play('page',.6,.5,1.15)},
end(){play('bells',1);play('gleam',1,.4);['sean','amber','mylo','kc'].forEach((k,i)=>play(k==='mylo'?'bark1':k==='kc'?'bark2':'chime',.7,1+i*.45,1+i*.05));wait(()=>{burst(W*.25,Hh*.55,70);burst(W*.75,Hh*.55,70)},.5)}};
const secs=()=>$$('section');
const enter=s=>{if(s.id==='top'||home)return;s.classList.add('in');if(visited.has(s.id))return;visited.add(s.id);hush();ENTER[s.id]&&ENTER[s.id]()};

/* ---------- moving between steps ---------- */
let ride=0,riding=false;const stop=()=>{cancelAnimationFrame(ride);riding=false};
const glide=(y,ms=1150,end)=>{stop();const a=scrollY,d=Math.max(0,Math.min(y,H.scrollHeight-innerHeight))-a;if(R||Math.abs(d)<3){scrollTo(0,a+d);end&&end();return}riding=true;let t0;const f=t=>{t0??=t;const k=Math.min(1,(t-t0)/ms),e=k<.5?8*k**4:1-(-2*k+2)**4/2;scrollTo(0,a+d*e);if(k<1)ride=requestAnimationFrame(f);else{riding=false;end&&end()}};ride=requestAnimationFrame(f)};
for(const n of['wheel','touchstart'])addEventListener(n,stop,{passive:true});
const go=(s,again)=>{if(again){visited.delete(s.id);s.classList.remove('in')}play('whoosh',.8);glide(s.getBoundingClientRect().top+scrollY,1150,()=>{enter(s);const h=s.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}})};
const rest_=s=>s.getBoundingClientRect().bottom-innerHeight;let cur,plan;const look=()=>{if(home)return;const L=secs(),vh=innerHeight;cur=L[0];for(const s of L)if(s.getBoundingClientRect().top<=vh*.42)cur=s;
for(const s of L){const r=s.getBoundingClientRect();if(r.top<vh*.62&&r.bottom>vh*.3&&(!riding||r.top<vh*.35))enter(s)}
dark=cur.classList.contains('dark');const dk=$('#dock');dk.style.color=dark?'#1d070c':cur.classList.contains('tint')?'#f7f1ee':'#fff';dk.style.opacity=rest_(cur)>40?1:0;$('#bar').style.transform=`scaleX(${scrollY/Math.max(1,H.scrollHeight-vh)})`;
const i=L.indexOf(cur),nxt=L[i+1],rest=cur.getBoundingClientRect().bottom-vh,B_=$('#go');
plan=rest>56&&cur.id!=='top'?'more':nxt||'top';const label=plan==='more'?'Keep going':plan==='top'?'See your coffee':`Next: ${plan.dataset.n}`,sp=B_.firstElementChild;if(sp.textContent!==label)sp.textContent=label;B_.classList.toggle('side',plan==='top');
$$('#dots button').forEach((b,k)=>L[k]===cur?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
let q=0;const ask=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;look()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
$('#go').onclick=()=>{first();look();if(plan==='more'){play('whoosh',.5);glide(Math.min(scrollY+innerHeight*.74,cur.getBoundingClientRect().bottom+scrollY-innerHeight),850)}else if(plan==='top'){goHome()}else go(plan,!visited.has(plan.id))};
const dots=()=>{$('#dots').innerHTML=secs().map(s=>`<button type="button" aria-label="Go to ${s.dataset.n}"></button>`).join('');$$('#dots button').forEach((b,i)=>b.onclick=()=>{first();go(secs()[i])});look()};

/* ---------- home: what they see every time after the first ---------- */
const TABS={coffee:['bags'],passport:['passport','map'],brew:['brew'],help:['ask']},top_=$('#top');let tab='coffee';
const show=(t,snd)=>{tab=t;secs().forEach(s=>{const v=TABS[t].includes(s.id);s.hidden=!v;s.classList.remove('in');if(v)wait(()=>s.classList.add('in'),.03)});$$('#tabbar button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));dark=false;scrollTo(0,0);if(t==='coffee'&&SH[sheet])rail.scrollLeft=at(sheet);if(snd)play(t==='brew'?'pour':t==='passport'?'page':'pop',.8)};
const goHome=quiet=>{stop();store('coffee-done','1');if(on&&!quiet){play('bells',.7);let v=mus.volume;const f=setInterval(()=>{v-=.05;if(v<=.03){clearInterval(f);if(home)mus.pause()}else mus.volume=v},60)}home=true;H.classList.add('home');H.classList.remove('ready');if(!XMAS)H.classList.add('off');show('coffee')};
const story=()=>{home=false;H.classList.remove('home','ready','off');visited.clear();secs().forEach(s=>{s.hidden=false;s.classList.remove('in')});top_.classList.remove('open');dark=true;scrollTo(0,0);if(on){mus.currentTime=0;sound(true)}wait(()=>$('#unwrap').focus({preventScroll:true}),.05)};
$$('#tabbar button').forEach(b=>b.onclick=()=>{first();show(b.dataset.t,1)});
$('#unwrap').onclick=()=>{first();glide(0,500);if(!+store('coffee-opened'))store('coffee-opened',Date.now());top_.classList.add('open');play('paper',1);play('whoosh',.9,.35);play('gleam',1,.7);[.75,.9,1.05].forEach((t,i)=>play('pop',1,t,.85+i*.14));['chime','chime','bark1','bark2'].forEach((k,i)=>play(k,.75,1.7+i*.42,1+i*.04));play('bells',.7,1);
wait(()=>{const r=$('#stage').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.5,150)},R?0:.6);wait(()=>{if(home)return;H.classList.add('ready');look();$('#go').focus({preventScroll:true})},R?0:2.4)};
$('#rewrap').onclick=()=>{first();play('paper',.7);story()};
{let s=7;const q=()=>(s=(s*16807)%2147483647)/2147483647;$('#lights').innerHTML=Array.from({length:innerWidth<700?17:26},(_,i)=>{const z=q()**1.6,d=26+z*(innerWidth<700?92:150);return`<i style="left:${(q()*108-6).toFixed(1)}%;top:${(q()**1.35*64-8).toFixed(1)}%;width:${d|0}px;height:${d|0}px;filter:blur(${(1+z*5).toFixed(1)}px);--o:${(.34-z*.22).toFixed(2)};--c:${['255,205,130','255,226,176','236,120,96','255,184,98','255,205,130'][i%5]};animation-delay:-${(q()*8).toFixed(1)}s"></i>`}).join('')}

/* ---------- managing a coffee ---------- */
let was='';const dlg=$('#dlg'),db=$('#db');let bagI=0;
const open=html=>{db.innerHTML=html;db.scrollTop=0;if(!dlg.open)dlg.showModal();play('box',.7)},shut=()=>{if(dlg.open){dlg.classList.add('bye');wait(()=>{dlg.classList.remove('bye');dlg.close()},R?0:.22)}};
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('[data-shut]')){play('click');shut()}};
const ASK={delay:b=>[`Push back ${b.name}`,'How long do you need?',['1 week','2 weeks','1 month'],d=>d?`Push it back ${d}`:'Pick how long'],skip:b=>[`Skip ${b.name}?`,"We'll pass on this one and send the next.",null,()=>'Yes, skip it'],swap:b=>[`Swap ${b.name}`,'What sounds good instead?',['Darker','Milder','More chocolaty','Decaf','Surprise us'],d=>d?'Swap it':'Pick one'],sooner:b=>[`Get ${b.name} sooner?`,"Running low? We'll get it moving as soon as we can.",null,()=>'Yes, get it sooner'],other:()=>['Ask for something','Tell us what you need.',null,()=>'Send it']};
const post=(u,b)=>fetch(u,{method:'POST',body:JSON.stringify(b)}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw r.status;return j});
const okHTML=(t,s)=>`<div class="yay" role="status"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M20 33l8.500 8.500L45 24"/></svg><h2 id="dt">${esc(t)}</h2><p>${esc(s)}</p><button class="gold" type="button" data-shut>Done</button></div>`;
const send=async(b,action,detail,note,btn,err)=>{btn.disabled=true;err.textContent='';try{const j=await post('/change',{action,bag:b?b.name:'',detail:detail||'',note:note||''});if(!j.id)throw 0;if(b&&action!=='rate'){const m=mine();m[b.name]=j.id;store('coffee-mine',JSON.stringify(m))}was='';asked.unshift({at:Date.now(),action,bag:b?b.name:'',detail:detail||'',state:'new'});paint();play('sparkle',.9);play('chime',1,.25);return true}catch(x){btn.disabled=false;err.textContent=x===429?"That's a lot of changes for one day. Try again tomorrow.":"That didn't go through. Check your connection and try again.";return false}};
const away=()=>{window.open(SITE+'#home','_blank','noopener')};
const askFor=(b,k)=>{if(!API){away();return}const[t,s,opts,lab]=ASK[k](b);let d='';open(`<button class="x" type="button" data-shut aria-label="Close"></button><h2 id="dt">${esc(t)}</h2><p>${esc(s)}</p>${opts?`<div class="opts" role="group">${opts.map(o=>`<button type="button" aria-pressed="false">${o}</button>`).join('')}</div>`:''}${k==='other'?'<textarea id="note" maxlength="300" rows="3" aria-label="What do you need?"></textarea>':''}<button class="gold" type="button" id="yes"></button>${opts||k==='other'?'':'<button class="line" type="button" data-shut>Never mind</button>'}<p class="err" role="alert"></p>`);
const y=$('#yes'),n=$('#note'),up=()=>{y.textContent=lab(d);y.disabled=!!(opts&&!d)||(k==='other'&&!n.value.trim())};up();if(n)n.oninput=up;$$('.opts button').forEach(o=>o.onclick=()=>{d=o.textContent;$$('.opts button').forEach(q=>q.setAttribute('aria-pressed',q===o));play('pop',.7);up()});
y.onclick=async()=>{if(await send(b,k,d,n&&n.value.trim(),y,db.querySelector('.err')))db.innerHTML=okHTML('Got it',k==='other'?"We'll take care of it.":`We'll take care of ${b.name}. You'll see it on its page.`)}};
const about=i=>{const b=B[i];open(`<button class="x" type="button" data-shut aria-label="Close"></button><div class="abm"><div class="pic">${pic(b,i)}</div><div><h2 id="dt">${esc(b.name)}</h2><p>${esc(b.roaster)}, ${esc(b.town)}</p></div></div><p>${esc(b.about)}</p><ul class="tags">${b.taste.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${specs(b)}<h3>Who makes it</h3><p>${esc(b.story)}</p><button class="gold" type="button" data-shut>Done</button>`)};
rail.addEventListener('click',async e=>{const c=e.target.closest('.now'),x=e.target.closest('button');if(!c||!x)return;const i=+c.dataset.b,b=B[i];first();if('info'in x.dataset)return about(i);if(x.dataset.do)return askFor(b,x.dataset.do);if(!API)return away();
if('again'in x.dataset){play('click');c.querySelector('.do').innerHTML=`<div class="four">${['delay','skip','swap','sooner'].map((k,n)=>`<button type="button" data-do="${k}">${ico(k)}${['Push it back','Skip it','Swap it','Get it sooner'][n]}</button>`).join('')}</div>`;return}
if(x.dataset.rate){const er=document.createElement('p');er.className='err';er.setAttribute('role','alert');c.querySelector('.do').append(er);send(b,'rate',x.dataset.rate,'',x,er);return}
if('undo'in x.dataset){x.disabled=true;const m=mine();try{const j=await post('/cancel',{id:m[b.name]});delete m[b.name];store('coffee-mine',JSON.stringify(m));play('whoosh',.8)}catch{x.disabled=false;return}was='';sync()}});
$('#pass').addEventListener('click',e=>{const x=e.target.closest('[data-b]');if(x){first();about(+x.dataset.b)}});$('#askany').onclick=()=>{first();askFor(null,'other')};
const sync=async()=>{if(!API)return;try{const j=await(await fetch('/state')).json(),k=JSON.stringify(j);if(k===was)return;was=k;asked=j.changes||[];if(j.data&&Array.isArray(j.data.bags)){D=j.data;B=D.bags}paint()}catch{}};
addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});sync();
$$('#end [data-who]').forEach(b=>b.onclick=()=>{first();voice(b.dataset.who);const a=b.querySelector('.av'),r=a.getBoundingClientRect();a.classList.remove('hop');void a.offsetWidth;a.classList.add('hop');burst(r.left+r.width/2,r.top+r.height/2,26,.6)});
const mq=matchMedia('(max-width:900px)'),fit=()=>$('#road').setAttribute('viewBox',mq.matches?'330 40 540 330':'0 40 1000 330');fit();mq.addEventListener&&mq.addEventListener('change',fit);
dots();draw();const hs=location.hash,opened=+store('coffee-opened')||0;if(hs==='#home'||(hs!=='#gift'&&(store('coffee-done')||(opened&&Date.now()-opened>216e5))))goHome(1);
window.__gift={played,goHome,state:()=>({on,cur:cur.id,song:songs[song],t:mus.currentTime,paused:mus.paused,dec:Object.keys(buf).length})};
}
