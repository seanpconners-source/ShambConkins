// Scaffold for the table games that aren't played for chips (Liar's Dice, Yahtzee, Rummy, Egyptian Rat Screw, checkers, chess):
// the casino tables' front of house (engines/casinoFront.js: intro card, phase banner, first-time tour, ? rules sheet, summary)
// without a bank, plus the plumbing they share:
//  - ask(p,mode,opts): one choice by player p, answered by this phone (st.ui is set, the game draws it), by the CPU
//    (opts.cpu() after a think), or by the other phone online. Local answers are sent to the other phone (opts.quiet: not sent).
//  - W8(ms) waits that throw STOP once the game is closed; play(secs,fn) runs fn(k 0..1) every frame and resolves at the end
//    (a tap hurries it when `skip` is on); fx = little one-off drawings with a life of their own.
//  - layout helpers (a table area + a control panel under it on tall screens, beside it on wide ones), text, buttons, plates.
// A game supplies G.layout(W,H), G.render(), G.act(id) and runs its flow inside G.run(async()=>{...}).
const {store}=require('src/state.js');
const {isCpu,cpuSkill}=require('src/engines/cpuKit.js');
const {fullBleed}=require('src/engines/fullBleed.js');
const {holdMusic,releaseMusic}=require('src/audio.js');
const V=require('src/engines/vegasTable.js');
const {createFront}=require('src/engines/casinoFront.js');
const {createTune}=require('src/engines/table/tunes.js');
const {FONT,BODY}=V,STOP=Symbol('stop'),PCOL=['#ffd23f','#7ab8ff'];

function createTable(s,{theme,tune=null,lines={},host=null,watchers=[],spec,bg='#0b0709'}){
 const [c,x]=s.canvas(680,780,{fill:true}),fb=fullBleed(s,{bg});
 const net=s.online||null,cpu=isCpu(s);if(net||cpu)s.hotseat=true;s.shared=true;
 const calm=!!store.profile?.settings.reducedMotion,kit=V.tableSound(s),song=tune?createTune(s,tune):null;holdMusic(6*3600);s.cleanup(()=>releaseMusic());
 const snd=song?{...kit,music:on=>on?song.start():song.stop(),stop:()=>{song.stop();kit.stop();}}:kit;
 const nameOf=id=>{try{return require('src/characters.js').character(id)?.name||id;}catch{return id;}};
 const short=n=>String(n).split(' · ')[0].split(' ')[0].toUpperCase().slice(0,11);
 const names=s.players.map((p,i)=>String(p.name).replace(/\s*\(CPU\)$/,'')),st={ui:null,banner:null,say:'',sayT:0,hmood:'normal',hmoodT:0,fast:false,auto:false,active:null,pressId:null,pressT:-9,bank:[0,0],impressed:[false,false],moods:['normal','normal'],moodT:[0,0],plate:['','']};
 const G={s,c,x,fb,net,cpu,snd,song,calm,theme,st,STOP,V,FONT,BODY,PCOL,BUY_IN:0,money:V.money,names,NAMES:names.map(n=>n.toUpperCase()),dealerId:host,seats:watchers.map(id=>({kind:'extra',id})),nameOf,short,hits:[],fx:[],L:null,T:0,
  rand:()=>s.random(),cpuSkill:()=>cpuSkill(s),local:p=>net?p===net.me:!(cpu&&p===1),
  // two people share this phone: private things stay hidden until asked for
  shared:()=>!net&&!cpu,
  // whose side of the table this phone looks from: always yours online and vs the CPU, else whoever is playing
  near:()=>net?net.me:cpu?0:(st.nearP??0)};
 G.front=createFront(G,spec);
 G.W8=async ms=>{if(!await s.wait(st.fast?ms*.15:calm?ms*.7:ms))throw STOP;};
 G.say=(text,secs=2.6)=>{st.say=text;st.sayT=G.T+secs;};
 G.sayD=(kind,secs=2.6)=>{const l=lines[kind];if(l?.length)G.say(l[Math.floor(Math.random()*l.length)],secs);};
 G.hmood=(m,secs=2)=>{st.hmood=m;st.hmoodT=G.T+secs;};
 G.mood=(p,m,secs=2.4)=>{st.moods[p]=m;st.moodT[p]=G.T+secs;};
 G.moodOf=p=>st.moodT[p]>G.T?st.moods[p]:st.active===p&&st.ui?'think':'normal';
 G.banner=(text,color='#ffd23f',secs=1.6,sub='')=>{st.banner={text,color,sub,t0:G.T,until:G.T+secs*(st.fast?.2:1)};};
 G.ask=(p,mode,opts={},fallback={leave:1})=>{
  if(net&&p!==net.me)return net.next().then(m=>{if(!s.alive)throw STOP;return m||fallback;});
  if(cpu&&p===1)return G.W8(opts.think??(500+Math.random()*700)).then(()=>opts.cpu?opts.cpu():fallback);
  return new Promise(res=>{st.ui={mode,p,opts,res:v=>{if(!st.ui||st.ui.mode!==mode)return;st.ui=null;if(net&&!opts.quiet)net.send(v);res(v);}};});};
 // run fn(k) every frame for `secs`, k going 0 -> 1; G.hurry() (a tap when the game allows it) jumps to the end
 let plays=[];G.play=(secs,fn,{skip=false}={})=>new Promise((res,rej)=>{if(!s.alive)return rej(STOP);plays.push({t:0,secs:Math.max(.001,secs*(st.fast?.12:1)),fn,res,skip});fn(0);});
 G.hurry=()=>{let any=false;for(const p of plays)if(p.skip){p.t=p.secs;any=true;}return any;};
 G.busy=()=>plays.length>0;
 s.cleanup(()=>{plays=[];});
 // ---- drawing helpers
 G.text=(t,X,Y,size,col='#fff',al='center',f=FONT,w=400)=>{x.font=`${w} ${Math.round(size*10)/10}px ${f}`;x.fillStyle=col;x.textAlign=al;x.textBaseline='middle';x.fillText(t,X,Y);};
 G.small=(t,X,Y,size,col='rgba(255,255,255,.8)',al='center')=>G.text(t,X,Y,size,col,al,BODY,800);
 // text no wider than `max`
 G.fit=(t,X,Y,size,max,col='#fff',al='center',f=FONT,w=400)=>{x.font=`${w} ${size}px ${f}`;const m=x.measureText(t).width;G.text(t,X,Y,m>max?size*max/m:size,col,al,f,w);};
 G.stroke=(t,X,Y,size,col,al='center',edge='rgba(0,0,0,.75)',lw=.16)=>{x.font=`400 ${size}px ${FONT}`;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';x.lineWidth=size*lw;x.strokeStyle=edge;x.strokeText(t,X,Y);x.fillStyle=col;x.fillText(t,X,Y);};
 G.wrap=(text,max,font)=>{x.font=font;const out=[];let cur='';for(const w of String(text).split(' ')){const t=cur?cur+' '+w:w;if(x.measureText(t).width>max&&cur){out.push(cur);cur=w;}else cur=t;}if(cur)out.push(cur);return out;};
 G.pill=(text,px,py,color='#111',b='rgba(255,255,255,.92)',fs=11)=>{x.save();x.font=`900 ${fs}px ${BODY}`;const w=x.measureText(text).width+fs*1.1,h=fs*1.55;V.rr(x,px-w/2,py-h/2,w,h,h/2);x.fillStyle=b;x.fill();x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';x.fillText(text,px,py+.5);x.restore();return w;};
 G.btn=o=>{G.hits.push(V.button(x,{...o,hot:st.pressId===o.id&&G.T-st.pressT<.15}));};
 G.hit=(id,X,Y,w,h,on=true)=>{G.hits.push({id,X,Y,w,h,on});};
 G.headAt=(id,mood,X,Y,size,bob=0)=>{const hc=V.head(id,mood);if(!hc)return;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=size*.12;x.drawImage(hc,X-size/2,Y-size/2+bob,size,size);x.restore();};
 // a player's plate: face, name, one line of status; glows while it's their turn. dir -1 = face on the right
 G.plate=(p,X,Y,w,h,line='',{active=st.active===p,dir=1,sub=''}={})=>{x.save();const col=PCOL[p];if(active){x.shadowColor=col;x.shadowBlur=10+Math.sin(G.T*5)*5;}V.rr(x,X,Y,w,h,h*.28);x.fillStyle=active?'rgba(20,14,8,.94)':'rgba(10,8,12,.78)';x.fill();x.shadowBlur=0;x.lineWidth=active?2.5:1.2;x.strokeStyle=active?col:'rgba(255,255,255,.22)';x.stroke();
  const hs=h*1.22,hx=dir>0?X+h*.52:X+w-h*.52;G.headAt(s.players[p].character,G.moodOf(p),hx,Y+h*.42,hs,active?Math.sin(G.T*4)*1.5:0);
  const tx=dir>0?X+h*1.12:X+w-h*1.12,al=dir>0?'left':'right',room=w-h*1.3;G.fit(G.NAMES[p]+(cpu&&p===1?' (CPU)':''),tx,Y+h*(line?.33:.5),h*.36,room,col,al);if(line)G.fit(line,tx,Y+h*.7,h*.27,room,'#fff',al,BODY,900);if(sub)G.pill(sub,dir>0?X+w-h*.5:X+h*.5,Y+2,'#111',col,Math.max(9,h*.2));x.restore();};
 // the same bubble beside a face (tail pointing right at X,Y): for hosts tucked under the Pause pills
 G.sideBubble=(text,X,Y,size=13,max=170,{dir=-1,tail=true}={})=>{x.save();x.font=`800 ${size}px ${BODY}`;const lines=[];let cur='';for(const w of String(text).split(' ')){const t=cur?cur+' '+w:w;if(cur&&x.measureText(t).width>max){lines.push(cur);cur=w;}else cur=t;}lines.push(cur);const w=Math.max(...lines.map(l=>x.measureText(l).width))+size*1.2,h=lines.length*size*1.2+size*.7,gap=tail?size*.7:0,bx=Math.max(4,Math.min(s.W-w-4,dir<0?X-gap-w:X+gap)),by=Y-h/2,ex=dir<0?bx+w-1:bx+1;x.fillStyle='rgba(255,255,255,.96)';x.strokeStyle='#111';x.lineWidth=2;V.rr(x,bx,by,w,h,size*.6);x.fill();x.stroke();if(tail){x.beginPath();x.moveTo(ex,Y-size*.4);x.lineTo(X,Y);x.lineTo(ex,Y+size*.4);x.fill();}x.fillStyle='#111';x.textAlign='left';x.textBaseline='top';lines.forEach((l,i)=>x.fillText(l,bx+size*.6,by+size*.4+i*size*1.2));x.restore();};
 G.speechSide=(X,Y,size=13,max=170)=>{if(st.say&&st.sayT>G.T)G.sideBubble(st.say,X,Y,size,max);};
 G.speech=(X,Y,size=13,max=190,dir=-1)=>{if(st.say&&st.sayT>G.T)V.bubble(x,st.say,X,Y,size,{dir,max});};
 G.bannerDraw=(cx,cy,room)=>{const b=st.banner;if(!b||b.until<=G.T)return;const k=Math.min(1,(G.T-b.t0)*4.5);let fs=Math.max(28,Math.min(G.L.W*.11,64));x.font=`400 ${fs}px ${FONT}`;const tw=x.measureText(b.text).width;if(tw>room*.94)fs*=room*.94/tw;x.save();x.globalAlpha=Math.min(1,(b.until-G.T)*3);x.translate(cx,cy);const e=k<1?.6+.4*k+Math.sin(k*Math.PI)*.18:1;x.scale(e,e);
  x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=18;G.stroke(b.text,0,0,fs,b.color,'center','#120a04',.15);if(b.sub)G.stroke(b.sub,0,fs*.82,Math.max(13,fs*.36),'#fff','center','#120a04',.2);x.restore();};
 G.addFx=(secs,draw,delay=0)=>{G.fx.push({t:-delay,secs,draw});};
 G.drawFx=(layer=0)=>{for(const f of G.fx)if((f.layer||0)===layer&&f.t>=0){x.save();f.draw(Math.min(1,f.t/f.secs));x.restore();}};
 // splitting the screen: a table area (0,0,TW,B) and the control panel (tall: a strip under it, wide: a column on the right)
 G.split=(W,H,{panelH=200,panelW=300}={})=>{const wide=W>H*1.12;const fs=s.body.closest('.game-shell')?.querySelector('.fb-fs');if(wide){const pw=Math.max(210,Math.min(panelW,W*.4));if(fs)fs.style.left=(W-pw/2)+'px';return {W,H,wide,TW:W-pw,B:H,panel:{x:W-pw,y:0,w:pw,h:H},top:fb.top||44};}
  if(fs)fs.style.left='';const ph=Math.min(panelH,H*.46);return {W,H,wide,TW:W,B:H-ph,panel:{x:0,y:H-ph,w:W,h:ph},top:fb.top||44};};
 // the panel's frame + phase banner; returns the area left to draw in
 G.panel=()=>{const L=G.L,P=L.panel,{W,H,wide}=L;
  if(wide){const g=x.createLinearGradient(P.x-24,0,P.x+26,0);g.addColorStop(0,'rgba(8,6,9,0)');g.addColorStop(1,'rgba(8,6,9,.93)');x.fillStyle=g;x.fillRect(P.x-24,0,P.w+24,H);}
  else{const g=x.createLinearGradient(0,P.y-16,0,P.y+30);g.addColorStop(0,'rgba(8,6,9,0)');g.addColorStop(1,'rgba(8,6,9,.94)');x.fillStyle=g;x.fillRect(0,P.y-16,W,P.h+16);}
  const pad=wide?14:12,phH=wide?56:48,top=wide?L.top+6:P.y+2;G.front.drawPhase(P.x,top,P.w,phH);
  return {x:P.x+pad,y:top+phH+6,w:P.w-pad*2,h:(wide?H-14:H-10)-(top+phH+6),pad,wide,cx:P.x+P.w/2};};
 // ---- input: buttons first, then the game's own handlers (onDown/onDrag/onUp/onTap)
 let drag=null;const at=ev=>s.pointer(ev),find=p=>{for(let i=G.hits.length-1;i>=0;i--){const h=G.hits[i];if(h.on!==false&&p.x>=h.X&&p.x<=h.X+h.w&&p.y>=h.Y&&p.y<=h.Y+h.h)return h;}return null;};
 G.find=find;
 s.on(c,'pointerdown',ev=>{if(s.paused||!s.alive)return;ev.preventDefault();const p=at(ev),b=find(p);
  if(b){if(G.front.blocking()||String(b.id).startsWith('front:')||!G.multi){st.pressId=b.id;st.pressT=G.T;snd.tap();if(G.front.act(b.id))return;G.act?.(b.id,p,ev);return;}}
  if(G.front.blocking())return;if(G.multi){G.onDown?.(p,ev);return;}
  if(G.onDown?.(p,ev)===false)return;if(!drag){drag={id:ev.pointerId,x:p.x,y:p.y,t:G.T};s.capture(ev);}});
 s.on(c,'pointermove',ev=>{if(!drag||ev.pointerId!==drag.id)return;G.onDrag?.(at(ev),drag);});
 for(const ty of ['pointerup','pointercancel'])s.on(c,ty,ev=>{if(!drag||ev.pointerId!==drag.id)return;s.release(ev);const p=at(ev),d=drag;drag=null;const moved=Math.hypot(p.x-d.x,p.y-d.y);if(ty==='pointerup'&&moved<12&&!G.hurry())G.onTap?.(d);G.onUp?.(ty==='pointerup'?p:null,d,moved);});
 s.on(document,'keydown',ev=>{if(s.paused||ev.repeat)return;if(G.front.blocking()){if(ev.key==='Enter'){ev.preventDefault();G.front.act('front:seat');}return;}const id=G.key?.(ev.key.toLowerCase(),st.ui);if(id){ev.preventDefault();if(id!==true){snd.tap();G.act?.(id);}}});
 // ---- loop + test bots (st.auto answers every local choice; s.debug.bot() answers one)
 let botT=0;G.botAct=()=>{const u=st.ui;if(!u||G.T<botT)return null;botT=G.T+(st.fast?.03:.3);if(u.mode.startsWith('front')){G.front.res?.();return 'front';}const v=G.bot?.(u);if(v!=null&&v!==false){if(v!==true)u.res(v);return u.mode;}return null;};
 s.frame(dt=>{G.T+=dt;const done=[];for(const p of plays){p.t+=dt;const k=Math.min(1,p.t/p.secs);p.fn(k);if(k>=1)done.push(p);}if(done.length){plays=plays.filter(p=>!done.includes(p));for(const p of done)p.res();}
  for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.secs);if(st.auto)G.botAct();
  const W=s.W,H=s.H;if(!G.L||G.L.W!==W||G.L.H!==H||G.dirty){G.dirty=false;G.L=G.layout(W,H);G.L.W=W;G.L.H=H;G.onLayout?.();}G.hits=[];G.render();G.front.draw();});
 s.debug={G,st,hits:()=>G.hits,layout:()=>G.L,front:G.front,bot:()=>G.botAct()};
 // extra test hooks; getters stay live
 G.debug=o=>Object.defineProperties(s.debug,Object.getOwnPropertyDescriptors(o));
 G.end=async(scores,label)=>{G.front.coachOn=false;st.active=null;st.ui=null;G.front.phase(spec.endPhase||'GAME OVER','');await G.front.summary();snd.stop();s.finish(scores,label);};
 G.run=async flow=>{try{snd.music(true);await G.front.intro();G.front.coachStart();await flow();}catch(e){if(e!==STOP)throw e;}};
 return G;}
// a face picture in solid gold (Goldfinger's losers, Dennis the Golden God)
const GILD=new Map();function gild(hc){let c=GILD.get(hc);if(c)return c;c=document.createElement('canvas');c.width=hc.width;c.height=hc.height;const g=c.getContext('2d');g.drawImage(hc,0,0);try{const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){const v=(p[i]*.35+p[i+1]*.5+p[i+2]*.15)/255,q=Math.min(1,Math.pow(v,.8)*1.12);p[i]=Math.min(255,52+q*225);p[i+1]=Math.min(255,24+q*196);p[i+2]=Math.min(255,q*q*q*130);}g.putImageData(d,0,0);}catch{g.globalCompositeOperation='source-atop';g.fillStyle='rgba(232,180,40,.7)';g.fillRect(0,0,c.width,c.height);}GILD.set(hc,c);return c;}
Object.assign(exports,{createTable,gild,STOP,PCOL});
