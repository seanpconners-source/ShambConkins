// The shows' own pictures for their TV promos (owner, Dec 23: "Why no images for millionaire commercial"): Millionaire and Wheel of
// Fortune have no Arcade key art, so their spots (src/engines/gameshow/commercials.js) and their window in the TV guide
// (src/engines/tpir/guide.js) are staged here from the pictures the shows already use: the sets, the hosts, the logo, the check, the wheel.
//   scene(g, 'wm'|'wof', shot 0..2, x,y,w,h, t = seconds into the shot) -> true when it was drawn (false = pictures not loaded yet)
const WM=require('src/data/wmSprites.js'),WS=require('src/data/wofSprites.js');
const BIG='"SC Bangers",Impact,sans-serif';
const NEED={wm:[['cu-host-bg','bg'],['set-wide','bg'],['set-hotseat','bg'],['title-bg','bg'],['host-stand-welcome'],['logo'],['check']],
 wof:[['title-bg','bg'],['set-wide','bg'],['set-board','bg'],['set-wheel','bg'],['logo'],['pat-welcome'],['vanna-wave'],['wheel-r1'],['wheel-hub'],['wheel-pointer'],['wedge-wild'],['wedge-gift'],['wedge-prize'],['wedge-million']]};
const S=show=>show==='wm'?WM:WS;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pop=k=>{k=clamp(k,0,1);return 1+Math.sin(k*Math.PI)*.1-(1-k)*.35;};
// start loading; true when everything for this show is in
function load(show,w=800,h=800){if(show==='temple')return templeKit().SET.ready();let ok=true;const m=S(show);for(const [n,bg] of NEED[show]||[]){if(bg){const b=m.backdrop(n,w,h);if(!b.im)ok=false;}else if(m.has(n)&&!m.picture(n))ok=false;}return ok;}
// Family Squabble's: its logo, the house opening on an answer, Lucky's kiss (squabble/draw.js: its pictures once they're in)
function squabbleScene(g,shot,x,y,w,h,t){const D=require('src/engines/squabble/draw.js'),B=require('src/data/squabbleQuestions.js').QUESTIONS;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
 if(shot===0){D.backdrop(g,w,h,t,'title-bg');D.logo(g,w/2,h*.44,Math.min(w*.84,h*1.2)*pop(t/.45),t);}
 else if(shot===1){D.backdrop(g,w,h,t,'set-board');const q=B.find(b=>b.a.length===6)||B[0],o={q,open:new Set([0,2,3].filter((_,i)=>t>.5+i*.7)),flip:new Map([[0,.5],[2,1.2],[3,1.9]]),bank:0,mult:1},bw=Math.min(w*.94,h*1.1),bh=Math.min(h*.84,bw*1.0);D.houseBoard(g,(w-bw)/2,(h-bh)*.4,bw,bh,t,o);}
 else{D.backdrop(g,w,h,t,'set-host');const hh=Math.min(h*1.5,w*1.9);D.host(g,w/2,h*.1+hh,hh,t<.5?'laugh':'kiss',t,false);if(t>.7)D.hearts(g,w*.55,h*.3,w*.96,h*.08,t-.7,Math.min(w,h)*.06);}
 g.restore();return true;}
// Legends of the Hidden Temple's: Olmec talks, a flight along the rooms until a guard jumps out, the name over the gate (all from the game's own set)
let TP=null;
function templeKit(){if(!TP){const art=require('src/engines/act/art.js').artSet('temple',require('src/data/kits/temple.js').SLOTS),Gm={T:0,FONT:BIG,BODY:'sans-serif',s:{dpr:1},x:{getTransform:()=>({a:1})},flipped:false,face(){},neck(){},small(){}},S={jaw:0,talk:null},SET=require('src/engines/temple/set.js').makeSet(Gm,art),P=require('src/engines/temple/people.js').makePeople(Gm,art),RM=require('src/engines/temple/rooms.js').makeRooms(Gm,art,SET,P);TP={Gm,S,SET,P,W:require('src/engines/temple/world.js').makeWorld(Gm,{SET,P,RM,S,art}),T:require('src/engines/temple/temple.js').makeTemple(12,{pend:[1,1]})};TP.T.key='promo';}return TP;}
function templeScene(g,shot,x,y,w,h,t){const {Gm,S,SET,P,W,T}=templeKit(),o={people:false,relicKind:'nose',dim:.12,budget:3};Gm.T=performance.now()/1000;S.jaw=shot===0?Math.abs(Math.sin(t*8)*Math.sin(t*2.7)):0;S.talk=shot===0?'o':null;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
 if(shot===0){const k=Math.max(w/620,h/560)*(1+t*.012);W.draw(g,w,h,T,{x:W.OX,y:W.GND-300,k},o);}
 else if(shot===1){const a=W.room(w,h,0),b=W.room(w,h,4),k=clamp(t/3.4,0,1),e=k*k*(3-2*k);W.draw(g,w,h,T,W.mixCam(a,b,e),o);const j=clamp((t-3.3)/.25,0,1);if(j>0){g.fillStyle=`rgba(150,10,0,${.28*j})`;g.fillRect(0,0,w,h);const q=Math.min(w/90,h/150)*(1.25-.2*j);P.guard(g,w*(1.15-.6*j),h*1.02,q,{pose:'cheer',ph:Gm.T,dir:-1});}}
 else{W.draw(g,w,h,T,W.gate(w,h),{...o,dim:.3});g.fillStyle='rgba(8,5,2,.42)';g.fillRect(0,0,w,h);const lw=Math.min(w*.7,h*.66);SET.logo(g,w/2,h*.42,lw*pop(t/.45),{glow:1});}
 g.restore();return true;}
function scene(g,show,shot,x,y,w,h,t=0){if(show==='squabble')return squabbleScene(g,shot,x,y,w,h,t);if(show==='temple')return templeScene(g,shot,x,y,w,h,t);const m=S(show);if(!m)return false;const bg=(n,z=1,py=.5)=>{const b=m.backdrop(n,w,h).im;if(!b)return false;const k=Math.max(w/b.width,h/b.height)*z;g.drawImage(b,x+(w-b.width*k)/2,y+(h-b.height*k)*py,b.width*k,b.height*k);return true;};
 const words=(s,cy,size,t0,col='#ffe14a')=>{const k=(t-t0)/.35;if(k<=0)return;g.save();g.globalAlpha=clamp(k*2,0,1);const q=size*pop(k);g.font=`${q}px ${BIG}`;const mw=g.measureText(s).width,f=mw>w*.92?w*.92/mw:1;g.translate(x+w/2,y+h*cy);g.scale(f,f);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=q*.16;g.strokeStyle='#0a0438';g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore();};
 const put=(im,cx,cy,ww,k=1)=>{if(!im)return;const q=ww/im.width*k;g.drawImage(im,x+w*cx-im.width*q/2,y+h*cy-im.height*q/2,im.width*q,im.height*q);};
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();let ok=true;const fs=Math.min(w*.1,h*.11);
 if(show==='wm'){
  if(shot===0){ok=bg('cu-host-bg',1.12-.02*t);const im=m.picture('host-stand-welcome');if(im){const hh=Math.min(h*1.34,w*2.0),q=hh/im.height*(1+t*.012);g.drawImage(im,x+w*.5-im.width*q/2,y+h*.99-hh*.66,im.width*q,im.height*q);}else ok=false;
   const sh=g.createLinearGradient(0,y+h*.62,0,y+h);sh.addColorStop(0,'rgba(4,2,30,0)');sh.addColorStop(1,'rgba(4,2,30,.8)');g.fillStyle=sh;g.fillRect(x,y+h*.62,w,h*.38);}
  else if(shot===1){const d=t-3.06;if(d<0){ok=t<1.72?bg('set-wide',1.05+t*.05):bg('set-hotseat',1.02+(t-1.72)*.05);const sh=g.createLinearGradient(0,y+h*.5,0,y+h);sh.addColorStop(0,'rgba(4,2,30,0)');sh.addColorStop(1,'rgba(4,2,30,.8)');g.fillStyle=sh;g.fillRect(x,y+h*.5,w,h*.5);
    if(t<1.72)words('FIFTEEN QUESTIONS',.74,fs,.1);else words('THREE LIFELINES',.74,fs,1.74);}
   else{ok=bg('title-bg',1.05+d*.03);g.fillStyle='rgba(4,2,30,.45)';g.fillRect(x,y,w,h);const im=m.picture('check');if(im){const ww=Math.min(w*.92,h*1.5),z=pop(d/.4),q=ww/im.width*z,X=x+w/2-im.width*q/2,Y=y+h*.42-im.height*q/2;g.drawImage(im,X,Y,im.width*q,im.height*q);
      g.fillStyle='#12124a';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${im.height*q*.17}px Georgia,serif`;g.fillText('ONE MILLION DOLLARS',X+im.width*q*.527,Y+im.height*q*.632,im.width*q*.72);g.font=`italic 700 ${im.height*q*.1}px Georgia,serif`;g.fillText('You!',X+im.width*q*.68,Y+im.height*q*.375);}
    words('$1,000,000',.76,fs*1.25,3.1);}}
  else{ok=bg('set-wide',1.18-.02*t);g.fillStyle='rgba(4,2,30,.35)';g.fillRect(x,y,w,h);const im=m.picture('logo');put(im,.5,.4,Math.min(w*.66,h*.6),pop(t/.45));}}
 else{
  if(shot===0){ok=bg('title-bg',1.05+t*.03);put(m.picture('logo'),.5,.42,Math.min(w*.8,h*1.0),pop(t/.45));}
  else if(shot===1){if(t<2.62){ok=bg('set-wide',1.04+t*.02);const p=m.picture('pat-welcome'),v=m.picture('vanna-wave'),hh=Math.min(h*.86,w*1.05);for(const [im,cx] of [[v,.66],[p,.36]])if(im){const q=hh/1220;g.drawImage(im,x+w*.5+(cx-.5)*Math.min(w,hh*1.3)-im.width*q/2,y+h*.97-1250*q,im.width*q,im.height*q);}}
   else{const im=m.backdrop('set-wheel',w,h).im;if(im){const sh=im.height*.56,k=Math.max(w/im.width,h/sh);g.drawImage(im,(im.width-w/k)/2,im.height*.44,w/k,h/k,x,y,w,h);g.fillStyle='rgba(3,4,24,.4)';g.fillRect(x,y,w,h);}else ok=false;
    const RU=require('src/engines/wof/rules.js'),WA=require('src/engines/wof/wheelArt.js');const d=t-2.62,R=Math.min(w,h)*(.41+d*.02);WA.drawTop(g,x+w/2,y+h*.52,R,d*2.6-d*d*.16,PW||(PW=RU.makeWheel(0)),{},{active:Math.floor(d*2)%3,sway:()=>Math.abs(Math.sin(d*22))});}}
  else{ok=bg('set-board',1.05+t*.02);g.fillStyle='rgba(8,4,40,.35)';g.fillRect(x,y,w,h);put(m.picture('logo'),.5,.4,Math.min(w*.76,h*.92),pop(t/.45));}}
 g.restore();return ok;}
let PW=null;
Object.assign(exports,{scene,load});
