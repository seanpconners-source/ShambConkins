"use strict";
// City game life (Dec 24, owner: "Bank and cash system. Pawn shops. Night clubs. Bars. Strip clubs... Gambling. Eating.
// Working out... Outfits. Stores..."): the full-screen moments you open at a counter, a table or a machine.
//  - BANK / ATM: cash in your pocket can be lost (WASTED drops some, BUSTED takes a fine); money in the bank is safe and
//    earns a little interest every night you sleep. ATMs on the street (a $3 fee) and a teller inside every bank.
//  - PAWN: things you lift (a robbery's register, a car's glovebox, a mugging) are LOOT; pawn and gun shops buy it.
//  - CASINO: slots (93% back over time), blackjack (3:2, dealer stands on 17), American roulette (0 and 00).
//  - CLUB: the dance floor (arrows on the beat); the cabaret's stage (tips, a private dance = a fade to black).
//  - GYM: bench press (tap fast), treadmill (left, right, in rhythm), heavy bag (tap on the ring): STRENGTH hits harder,
//    STAMINA runs faster.
//  - CLOTHES: store racks (buy and wear), the wardrobe at home (every outfit you own), a haircut.
// Every overlay is drawn on the HUD canvas (draw), takes taps (tap) and runs in step(dt); the world keeps going behind.
const LOOT=[['watch','Gold watch',120],['ring','Diamond ring',260],['phone','Smartphone',90],['laptop','Laptop',180],['chain','Gold chain',150],['tablet','Tablet',110],
 ['camera','Camera',140],['earrings','Earrings',80],['guitar','Electric guitar',200],['console','Game console',130],['sneakers','Rare sneakers',100],['cologne','Designer cologne',60]];
const LOOT_OF=Object.fromEntries(LOOT.map(l=>[l[0],l]));
const OUTFIT_NAMES={m:['Denim & tee','Hoodie','Flannel','Jersey & shorts','Striped tee','Orange tee','Business suit','Tracksuit','Gym kit','Leather jacket','Home-team jersey','Summer shirt'],
 f:['Denim & tee','Floral skirt','Blue top','Jersey & shorts','Hoodie','Yellow tank','Cocktail dress','Business suit','Gym kit','Leather jacket','Tracksuit','Summer tank']};
const OUTFIT_PRICE=[0,0,0,0,0,0,400,120,90,350,150,110];
const BASE_OUTFITS=[0,2,3,4,5];
// slots: the reel strip (weights) and what three of a kind pays (x the bet); one 7 = 2x, two 7s = 10x
const REEL=[['7',1,'#ff3a3a',200],['BAR',2,'#f2f2f2',50],['★',3,'#ffd23a',25],['♦',4,'#4ad8ff',15],['♣',5,'#7dff5a',10],['♥',5,'#ff6fb8',10]];
const REEL_W=REEL.reduce((a,r)=>a+r[1],0);
// American roulette: 0, 00, 1-36; the reds
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const WHEEL=[0,28,9,26,30,11,7,20,32,17,5,22,34,15,3,24,36,13,1,-1,27,10,25,29,12,8,19,31,18,6,21,33,16,4,23,35,14,2];// -1 = 00
const RBETS=[['red','RED',1],['black','BLACK',1],['odd','ODD',1],['even','EVEN',1],['low','1-18',1],['high','19-36',1],['d1','1st 12',2],['d2','2nd 12',2],['d3','3rd 12',2],['num','NUMBER',35]];
function rwin(b,n,pick){if(n<=0)return b==='num'&&pick===n;if(b==='red')return RED.has(n);if(b==='black')return !RED.has(n);if(b==='odd')return n%2===1;if(b==='even')return n%2===0;
 if(b==='low')return n<=18;if(b==='high')return n>=19;if(b==='d1')return n<=12;if(b==='d2')return n>12&&n<=24;if(b==='d3')return n>24;if(b==='num')return n===pick;return false;}
// blackjack cards: 52 per deck, 4 decks shuffled when a quarter is left
const SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function handVal(h){let v=0,a=0;for(const c of h){const r=c[0];if(r==='A'){a++;v+=11;}else if(r==='J'||r==='Q'||r==='K')v+=10;else v+=+r;}while(v>21&&a){v-=10;a--;}return v;}
// the dance floor: four lanes, notes on a 120 bpm beat, 32 s
const LANES=['←','↓','↑','→'],LANE_COL=['#ff4ad8','#4ad8ff','#7dff5a','#ffd23a'];
const BH=require("src/engines/mw/brewHaHa.js");
function makeLife(env){const {ST,W,store,save,say,big,cash,SFX,player,rand,roundRect,bubble,P}=env;
 const L={ov:null,rects:[],t:0};
 // ---- save fields (loadStore in midwest.js validates them): bank, loot, closet, skills
 if(!(store.bank>=0))store.bank=0;if(!Array.isArray(store.loot))store.loot=[];if(!Array.isArray(store.closet))store.closet=BASE_OUTFITS.slice();
 if(!store.skills||typeof store.skills!=='object')store.skills={str:0,sta:0};
 const sk=k=>Math.max(0,Math.min(100,store.skills[k]|0));
 L.strK=()=>1+sk('str')/100*.6;L.staK=()=>1+sk('sta')/100*.14;
 const kitOf=()=>env.isF()?'f':'m';
 L.outfitName=i=>(OUTFIT_NAMES[kitOf()]||OUTFIT_NAMES.m)[i]||('Outfit '+i);
 L.owns=i=>store.closet.includes(i);
 // ---- loot
 L.gainLoot=(why)=>{const it=LOOT[Math.floor(rand()*LOOT.length)];store.loot.push(it[0]);if(store.loot.length>30)store.loot.shift();save();say(`${why?why+': ':''}${it[1]} (sell it at a pawn shop).`,3);SFX.pick&&SFX.pick();return it;};
 const lootValue=()=>store.loot.reduce((a,k)=>a+(LOOT_OF[k]?LOOT_OF[k][2]:0),0);
 // ---- respawn: what WASTED / BUSTED cost you; the bank keeps the rest safe
 L.onRespawn=(busted)=>{let lost=0,msg='';if(!busted){lost=Math.floor(ST.money*.1);ST.money-=lost;msg=lost?` You dropped $${lost}.`:'';}
  else if(store.loot.length){msg=` The cops kept your loot (${store.loot.length}).`;store.loot=[];}
  store.money=ST.money;save();return msg+(store.bank>0?` Bank: $${store.bank.toLocaleString()} (safe).`:'');};
 // ---- a night's sleep: interest on the bank (0.5%, at most $250 a night)
 L.onSleep=()=>{if(store.bank<=0)return '';const i=Math.min(250,Math.floor(store.bank*.005));store.bank+=i;save();return i?` The bank paid $${i} interest.`:'';};
 // ---- open an overlay
 L.active=()=>!!L.ov;
 L.open=(kind,o={})=>{L.ov={kind,t:0,...o};L.rects=[];ST.busy=.3;
  if(kind==='bj')L.ov.bet=Math.min(25,Math.max(10,Math.floor(ST.money/10/5)*5||10));
  if(kind==='slots'){L.ov.bet=Math.min(25,Math.max(5,ST.money>=25?25:5));L.ov.reels=[0,2,4];L.ov.spin=null;}
  if(kind==='roul'){L.ov.bet=10;L.ov.pick=17;L.ov.bets={};L.ov.ang=0;}
  if(kind==='dance')startDance();if(kind==='lift')Object.assign(L.ov,{bar:0,reps:0,set:1,timeLeft:20,go:-1.5});if(kind==='run')Object.assign(L.ov,{v:0,dist:0,timeLeft:20,last:null,go:-1.5,zoneT:0});
  if(kind==='bag')Object.assign(L.ov,{hits:0,tries:0,ph:0,go:-1.5,flash:0,combo:0});
  if(kind==='shop'||kind==='wardrobe')Object.assign(L.ov,{scroll:0});
  if(kind==='openmic')Object.assign(L.ov,{beat:0,meter:.5,said:[],react:null,reactT:0,done:false,opts:BH.OPEN_MIC.map(b=>b.slice().sort(()=>rand()-.5))});
  if(kind==='cornhole'){cash(-10,'');Object.assign(L.ov,{bag:0,me:0,them:0,phase:'aim',p:0,dir:1,fly:null,log:[],done:false});}};
 L.close=()=>{const o=L.ov;L.ov=null;L.rects=[];if(o&&o.onClose)o.onClose();if(o&&(o.kind==='dance'||o.kind==='lift'||o.kind==='run'||o.kind==='bag')&&player())P.play(player(),'idle',{fade:.2});};
 // ---- menu actions from places.js MENUS rows flagged 'life'
 L.act=(k,v,price)=>{const r=ST;
  if(k==='bank')return L.open('bank',{name:v&&v.name});if(k==='atm')return L.open('atm');if(k==='sell')return L.open('pawn',{shop:v?v.name:'Pawn shop'});
  if(k==='slots')return L.open('slots');if(k==='bj')return L.open('bj');if(k==='roul')return L.open('roul');
  if(k==='dance')return L.open('dance');if(k==='lift'||k==='run'||k==='bag'){if(!gymOK(v))return;return L.open(k);}
  if(k==='pass'){if(gymOK(v,true)){say('Your day pass is good till close. Stations are all yours.',2.4);return;}if(r.money<price)return;cash(-price,'');ST.gymPass=v&&v.id;SFX.cash&&SFX.cash();say(`Day pass. Bench, treadmill and the bag are all yours. -$${price}`,2.6);return;}
  if(k==='member'){if(store.props.includes('gym')){say("You're already a member. Go lift.",2);return;}if(r.money<price)return;cash(-price,'');store.props.push('gym');save();SFX.cash&&SFX.cash();big('MEMBER','#7dff5a',1.6);say('Membership: every gym, every day, no day passes.',2.6);return;}
  if(k==='bottle'){if(r.money<price)return;cash(-price,'');ST.drunk+=20;SFX.cash&&SFX.cash();big('BOTTLE SERVICE','#ff4ad8',2);say('Sparklers, a bottle, the whole section cheers. -$'+price,2.6);store.stats.bottles=(store.stats.bottles||0)+1;save();return;}
  if(k==='tip5'||k==='tip20'){if(r.money<price)return;cash(-price,'');SFX.cash&&SFX.cash();const d=env.nearDancer();if(d){bubble(d,price>=20?['You\'re sweet!','Big spender!','Thanks, hon!'][Math.floor(rand()*3)]:['Thanks, sugar!','Aw, thank you!','Appreciate you!'][Math.floor(rand()*3)],2);}
   store.stats.tips=(store.stats.tips||0)+price;save();return;}
  if(k==='vip'){if(r.money<price)return;cash(-price,'');W.fade={t:3.4,max:3.4};ST.busy=3.4;setTimeout(()=>say('Twenty minutes and one song later... "Come back soon, okay?"',3.2),1400);store.stats.vip=(store.stats.vip||0)+1;save();return;}
  if(k==='shop')return L.open('shop',{stock:v&&v.stock||[6,7,8,9,10,11],name:v?v.name:'Clothes'});
  if(k==='hair'){if(r.money<price)return;cash(-price,'');const p=player();p.hair=((p.hair|0)+1)%4;store.hair=p.hair;save();SFX.cash&&SFX.cash();say('Fresh cut, new colour. -$'+price,2.2);return;}
  return false;};
 function gymOK(v,quiet){if(store.props.includes('gym')||(v&&ST.gymPass===v.id))return true;if(!quiet)say('Front desk first: a day pass is $15 (or join).',2.4);return false;}
 // ---- drawing helpers. Every screen splits into MAIN (the table, the reels, the wheel) and CTL (the buttons): side by side
 // when the screen is wide (a phone held sideways), stacked when it's tall; a short screen gets a one-line header
 const C=(g,x,y,w,h,r,fill,stroke)=>{g.fillStyle=fill;roundRect(g,x,y,w,h,r);g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}};
 function btn(g,id,x,y,w,h,label,on=true,col='#7dff5a',sub){L.rects.push({id,x,y,w,h,on});C(g,x,y,w,h,Math.min(14,h/2),on?'#141c24ee':'#1a1a1acc',on?col:'#555');g.fillStyle=on?'#fff':'#888';g.textAlign='center';
  let fs=Math.min(16,h*.4|0);g.font=`bold ${fs}px sans-serif`;while(fs>9&&g.measureText(label).width>w-10){fs--;g.font=`bold ${fs}px sans-serif`;}const two=sub&&h>=34;g.fillText(label,x+w/2,y+h/2+(two?-2:fs*.36));
  if(two){g.font='11px sans-serif';g.fillStyle=on?col:'#777';g.fillText(sub,x+w/2,y+h/2+13);}}
 // buttons in a grid inside rect r: items [id,label,on,col,sub]; returns the y under the last row
 function grid(g,r,y,items,cols,bh){const gap=8,bw=(r.w-gap*(cols-1))/cols;items.forEach((it,i)=>{const [id,label,on,col,sub]=it;btn(g,id,r.x+(i%cols)*(bw+gap),y+Math.floor(i/cols)*(bh+gap),bw,bh,label,on,col,sub);});return y+Math.ceil(items.length/cols)*(bh+gap);}
 function fitFont(g,text,size,max,style='bold',fam='sans-serif'){let fs=size;g.font=`${style} ${fs}px ${fam}`;while(fs>9&&g.measureText(text).width>max){fs--;g.font=`${style} ${fs}px ${fam}`;}return fs;}
 function head(g,w,h,title,col,sub){g.fillStyle='#000c';g.fillRect(0,0,w,h);const top=Math.max(48,(env.top&&env.top())||0),short=h<560;btn(g,'x',w-56,top-4,44,32,'✕',true,'#ff6a6a');g.lineWidth=5;g.strokeStyle='#000';
  if(short){g.textAlign='center';fitFont(g,title,21,w-230,'italic 900','Georgia,serif');g.fillStyle=col;g.strokeText(title,w/2,top+16);g.fillText(title,w/2,top+16);g.font='bold 12px sans-serif';g.textAlign='left';g.fillStyle='#7dff5a';g.fillText(`CASH $${ST.money.toLocaleString()}`,12,top+14);
   g.fillStyle='#9ad0ff';g.fillText(`BANK $${store.bank.toLocaleString()}`,12,top+30);if(sub){fitFont(g,sub,11,w-240,'');g.fillStyle='#c8d2de';g.textAlign='center';g.fillText(sub,w/2,top+34);}return top+44;}
  g.textAlign='center';fitFont(g,title,26,w-120,'italic 900','Georgia,serif');g.fillStyle=col;g.strokeText(title,w/2,top+30);g.fillText(title,w/2,top+30);
  if(sub){fitFont(g,sub,13,w-24,'');g.fillStyle='#d8e0ea';g.fillText(sub,w/2,top+52);}g.font='bold 14px sans-serif';g.fillStyle='#7dff5a';g.textAlign='left';g.fillText(`CASH $${ST.money.toLocaleString()}`,14,top+80);g.textAlign='right';g.fillStyle='#9ad0ff';g.fillText(`BANK $${store.bank.toLocaleString()}`,w-14,top+80);
  return top+92;}
 function lay(g,w,h,title,col,sub,mainK=.58){const y0=head(g,w,h,title,col,sub),side=w>h*1.2,pad=12,H=h-y0-pad;
  return side?{side,y0,main:{x:pad,y:y0,w:w*mainK-pad*1.5,h:H},ctl:{x:w*mainK+pad*.5,y:y0,w:w*(1-mainK)-pad*1.5,h:H}}:{side,y0,main:{x:pad,y:y0,w:w-pad*2,h:H*mainK},ctl:{x:pad,y:y0+H*mainK+6,w:w-pad*2,h:H*(1-mainK)-6}};}
 const fmt=n=>'$'+Math.round(n).toLocaleString();
 const bhOf=r=>Math.max(30,Math.min(46,r.h/6));
 // ================================================================ BANK / ATM
 function drawBank(g,w,h,atm){const A=lay(g,w,h,atm?'ATM':(L.ov.name||'BANK').toUpperCase(),'#9ad0ff',atm?'$3 fee a withdrawal · deposits at a bank teller':'Money in the bank is safe from WASTED and BUSTED · 0.5% a night',.5);
  const bh=Math.max(32,Math.min(46,(h-A.y0-30)/(atm?4.6:3.6))),info=(r)=>{g.font='13px sans-serif';g.textAlign='center';g.fillStyle='#ffcf6a';if(store.loot.length)g.fillText(`Loot on you: ${store.loot.length} · ~${fmt(lootValue()*.7)} at a pawn shop`,r.x+r.w/2,r.y+r.h-4);};
  if(atm){const r=A.side?A.main:{...A.main,h:A.main.h+A.ctl.h};g.textAlign='center';g.font='bold 14px sans-serif';g.fillStyle='#9ad0ff';g.fillText('WITHDRAW',r.x+r.w/2,r.y+14);
   grid(g,r,r.y+22,[40,100,300,'ALL'].map(a=>['wd:'+a,a==='ALL'?'EVERYTHING':fmt(a),store.bank>3,'#9ad0ff']),A.side?2:2,bh);if(A.side){g.font='13px sans-serif';g.fillStyle='#c8d2de';g.fillText('Balance '+fmt(store.bank),A.ctl.x+A.ctl.w/2,A.ctl.y+40);}info(A.side?A.ctl:r);return;}
  const r1=A.side?A.main:{x:A.main.x,y:A.main.y,w:A.main.w/2-4,h:A.main.h+A.ctl.h},r2=A.side?A.ctl:{x:A.main.x+A.main.w/2+4,y:A.main.y,w:A.main.w/2-4,h:r1.h};
  g.textAlign='center';g.font='bold 14px sans-serif';g.fillStyle='#7dff5a';g.fillText('DEPOSIT',r1.x+r1.w/2,r1.y+14);g.fillStyle='#9ad0ff';g.fillText('WITHDRAW',r2.x+r2.w/2,r2.y+14);
  grid(g,r1,r1.y+22,[100,1000,'ALL'].map(a=>['dep:'+a,a==='ALL'?'ALL CASH':fmt(a),ST.money>0,'#7dff5a']),1,bh);grid(g,r2,r2.y+22,[100,1000,'ALL'].map(a=>['wd:'+a,a==='ALL'?'EVERYTHING':fmt(a),store.bank>0,'#9ad0ff']),1,bh);info({x:0,y:0,w,h:h-6});}
 function tapBank(id,atm){const [a,b]=id.split(':');if(a==='dep'){const n=b==='ALL'?ST.money:Math.min(+b,ST.money);if(n<=0)return;ST.money-=n;store.bank+=n;store.money=ST.money;save();SFX.cash&&SFX.cash();say(`Deposited ${fmt(n)}.`,1.6);}
  if(a==='wd'){const fee=atm?3:0;let n=b==='ALL'?store.bank-fee:Math.min(+b,store.bank-fee);if(n<=0){say('Insufficient funds.',1.6);return;}store.bank-=n+fee;ST.money+=n;store.money=ST.money;save();SFX.cash&&SFX.cash();say(`Withdrew ${fmt(n)}${fee?' (+$3 fee)':''}.`,1.6);}}
 // ================================================================ PAWN
 function drawPawn(g,w,h){const A=lay(g,w,h,(L.ov.shop||'PAWN').toUpperCase(),'#ffcf6a','We buy gold, electronics, instruments. No questions.',.62);const counts={};for(const k of store.loot)counts[k]=(counts[k]||0)+1;
  const keys=Object.keys(counts);if(!keys.length){g.fillStyle='#ccc';g.textAlign='center';g.font='15px sans-serif';g.fillText("You've got nothing I want. Come back with something.",w/2,A.y0+40);return;}
  const r=A.main,rh=Math.max(30,Math.min(38,r.h/Math.min(keys.length,6)-4)),cols=!A.side&&w>560?2:1,cw=(r.w-(cols-1)*8)/cols,fit=Math.floor(r.h/(rh+4))*cols;
  keys.slice(0,fit).forEach((k,i)=>{const it=LOOT_OF[k],x=r.x+(i%cols)*(cw+8),y=r.y+Math.floor(i/cols)*(rh+4);C(g,x,y,cw,rh,10,'#1d1a14dd','#5a4a2a');g.font='14px sans-serif';g.fillStyle='#fff';g.textAlign='left';
   g.fillText(`${it[1]}${counts[k]>1?' ×'+counts[k]:''}`,x+10,y+rh/2+5);g.textAlign='right';g.fillStyle='#ffcf6a';g.fillText(fmt(it[2]*counts[k]*.7),x+cw-96,y+rh/2+5);btn(g,'sell:'+k,x+cw-88,y+3,82,rh-6,'SELL',true,'#ffcf6a');});
  if(keys.length>fit){g.font='12px sans-serif';g.fillStyle='#aaa';g.textAlign='center';g.fillText(`+${keys.length-fit} more`,r.x+r.w/2,r.y+r.h-2);}
  grid(g,A.ctl,A.ctl.y+(A.side?20:4),[['sellall',`SELL ALL · ${fmt(lootValue()*.7)}`,true,'#7dff5a']],1,Math.min(54,bhOf(A.ctl)+8));}
 function tapPawn(id){if(id==='sellall'){const v=Math.round(lootValue()*.7);if(!v)return;store.loot=[];cash(v,'pawned');store.stats.pawned=(store.stats.pawned||0)+v;save();SFX.cash&&SFX.cash();return;}
  if(id.startsWith('sell:')){const k=id.slice(5),i=store.loot.indexOf(k);if(i<0)return;store.loot.splice(i,1);const v=Math.round(LOOT_OF[k][2]*.7);cash(v,'pawned');store.stats.pawned=(store.stats.pawned||0)+v;save();SFX.cash&&SFX.cash();}}
 // ================================================================ SLOTS
 const spinReel=()=>{let x=rand()*REEL_W;for(let i=0;i<REEL.length;i++){x-=REEL[i][1];if(x<0)return i;}return REEL.length-1;};
 function slotPay(r){const [a,b,c]=r;if(a===b&&b===c)return REEL[a][3];const sevens=r.filter(i=>i===0).length;return sevens===2?10:sevens===1?2:0;}
 function drawSlots(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'SLOTS','#ff4a6a','Three of a kind · any 7 pays · 7-7-7 pays 200×'),M=A.main;const mw=Math.min(M.w,380,M.h*2.4),mh=Math.min(M.h,mw*.5),mx=M.x+(M.w-mw)/2,my=M.y+(M.h-mh)/2,rw=(mw-32)/3,rh=mh-28;
  C(g,mx,my,mw,mh,16,'#3a0d18','#ffd23a');for(let i=0;i<3;i++){const x=mx+16+i*rw,sp=o.spin;C(g,x+3,my+14,rw-6,rh,10,'#f8f4ea','#888');
   const shown=sp&&sp.stop[i]>sp.t?Math.floor(sp.t*18+i*3)%REEL.length:o.reels[i],R0=REEL[shown];g.fillStyle=R0[2];g.textAlign='center';g.font=`bold ${Math.min(R0[0]==='BAR'?rh*.32:rh*.55,R0[0]==='BAR'?rw*.36:rw*.6)|0}px sans-serif`;
   g.strokeStyle='#222';g.lineWidth=3;g.strokeText(R0[0],x+rw/2,my+14+rh*.64);g.fillText(R0[0],x+rw/2,my+14+rh*.64);if(sp&&sp.stop[i]>sp.t){g.fillStyle='#0003';g.fillRect(x+3,my+14,rw-6,rh);}}
  if(o.spin){o.spin.t+=dt;if(o.spin.t>=o.spin.stop[2]&&!o.spin.done){o.spin.done=true;o.reels=o.spin.res;const pay=slotPay(o.reels)*o.spin.bet;if(pay>0){cash(pay,pay>=o.spin.bet*25?'JACKPOT':'');if(pay>=o.spin.bet*25)big('JACKPOT!','#ffd23a',2.4);SFX.cash&&SFX.cash();o.msg=`WIN ${fmt(pay)}!`;store.stats.casinowon=(store.stats.casinowon||0)+pay;}else o.msg='No luck.';save();}
   else if(!o.spin.done&&Math.floor(o.spin.t*12)!==Math.floor((o.spin.t-dt)*12))SFX.tick&&SFX.tick();if(o.spin.done&&o.spin.t>o.spin.stop[2]+.4)o.spin=null;}
  const r=A.ctl,bh=Math.min(46,(r.h-24)/2.6);let y=r.y+(A.side?Math.max(0,(r.h-24-bh*2.4)/2):0);g.font='bold 17px sans-serif';g.textAlign='center';g.fillStyle='#ffd23a';g.fillText(o.msg||' ',r.x+r.w/2,y+16);y+=24;
  y=grid(g,r,y,[5,25,100].map(b=>['bet:'+b,'$'+b,ST.money>=b&&!o.spin,o.bet===b?'#ffd23a':'#888']),3,bh*.85);grid(g,r,y,[['spin',o.spin?'…':'SPIN · $'+o.bet,!o.spin&&ST.money>=o.bet,'#ff4a6a']],1,bh*1.15);}
 function tapSlots(id){const o=L.ov;if(id.startsWith('bet:')&&!o.spin)o.bet=+id.slice(4);if(id==='spin'&&!o.spin&&ST.money>=o.bet){ST.money-=o.bet;store.money=ST.money;o.msg='';o.spin={t:0,stop:[.9,1.3,1.7],res:[spinReel(),spinReel(),spinReel()],bet:o.bet};store.stats.spins=(store.stats.spins||0)+1;SFX.pick&&SFX.pick();}}
 // ================================================================ BLACKJACK
 const shoe=[];function draw1(){if(shoe.length<52){shoe.length=0;for(let d=0;d<4;d++)for(const s of SUITS)for(const r of RANKS)shoe.push([r,s]);for(let i=shoe.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[shoe[i],shoe[j]]=[shoe[j],shoe[i]];}}return shoe.pop();}
 function card(g,x,y,cw,ch,c,down){C(g,x,y,cw,ch,Math.max(3,cw*.09),down?'#7a1820':'#fffdf6','#333');if(down){g.strokeStyle='#ffd23a';g.lineWidth=1;g.strokeRect(x+4,y+4,cw-8,ch-8);return;}const red=c[1]==='♥'||c[1]==='♦';g.fillStyle=red?'#c8202a':'#111';g.textAlign='left';g.font=`bold ${cw*.32|0}px sans-serif`;g.fillText(c[0],x+4,y+cw*.34);g.textAlign='center';g.font=`${cw*.5|0}px sans-serif`;g.fillText(c[1],x+cw/2,y+ch*.7);}
 function drawBJ(g,w,h){const o=L.ov,A=lay(g,w,h,'BLACKJACK','#7dff5a','Blackjack pays 3 to 2 · dealer stands on 17 · double on any two'),M=A.main;C(g,M.x,M.y,M.w,M.h,18,'#0d4a2a','#c8a050');
  const cw=Math.max(26,Math.min(64,M.w/7,(M.h-44)/2/1.4)),ch=cw*1.4,step=cw*.72,lab=Math.min(13,(M.h-ch*2)/3.2|0),row1=M.y+lab+8,row2=M.y+M.h/2+lab+4;g.textAlign='center';g.font=`bold ${Math.max(10,lab)}px sans-serif`;g.fillStyle='#d8f0e0';
  const hand=(cards,y,hide)=>cards.forEach((c,i)=>card(g,M.x+M.w/2-((cards.length-1)*step+cw)/2+i*step,y,cw,ch,c,hide&&i===1));
  if(o.hand){const showAll=o.phase!=='play';g.fillText('DEALER'+(showAll?' · '+handVal(o.dealer):''),M.x+M.w/2,row1-3);hand(o.dealer,row1,!showAll);g.font=`bold ${Math.max(10,lab)}px sans-serif`;g.textAlign='center';g.fillStyle='#d8f0e0';g.fillText('YOU · '+handVal(o.hand)+(o.dbl?' · DOUBLED':''),M.x+M.w/2,row2-3);hand(o.hand,row2,false);}
  else{g.font='15px sans-serif';g.fillText('Place your bet, then DEAL.',M.x+M.w/2,M.y+M.h/2);}
  const r=A.ctl,bh=Math.min(48,(r.h-24)/2.6);let y=r.y+(A.side?Math.max(0,(r.h-24-bh*2.4)/2):0);g.font='bold 16px sans-serif';g.fillStyle='#ffd23a';g.textAlign='center';g.fillText(o.msg||' ',r.x+r.w/2,y+16);y+=24;
  if(!o.hand||o.phase==='done'){y=grid(g,r,y,[10,25,100,500].map(b=>['bet:'+b,'$'+b,ST.money>=b,o.bet===b?'#ffd23a':'#888']),A.side?2:4,bh*.8);grid(g,r,y,[['deal','DEAL · $'+o.bet,ST.money>=o.bet,'#7dff5a']],1,bh);}
  else if(o.phase==='play')grid(g,r,y,[['hit','HIT',true,'#7dff5a'],['stand','STAND',true,'#ffd23a'],['dbl','DOUBLE',o.hand.length===2&&ST.money>=o.bet,'#ff6fb8']],A.side?1:3,A.side?bh*.8:bh);}
 function bjSettle(){const o=L.ov,p=handVal(o.hand),d=handVal(o.dealer),bet=o.bet*(o.dbl?2:1);let pay=0,msg;
  if(p>21)msg='Bust.';else if(o.bj&&!(o.dealer.length===2&&d===21)){pay=bet*2.5;msg='BLACKJACK!';}else if(d>21){pay=bet*2;msg='Dealer busts. You win!';}else if(p>d){pay=bet*2;msg='You win!';}else if(p===d){pay=bet;msg='Push.';}else msg='Dealer wins.';
  if(pay){cash(pay,'');if(pay>bet)store.stats.casinowon=(store.stats.casinowon||0)+(pay-bet);SFX.cash&&SFX.cash();}o.msg=msg+(pay>bet?` +${fmt(pay-bet)}`:'');o.phase='done';store.stats.hands=(store.stats.hands||0)+1;save();}
 function dealerPlay(){const o=L.ov;while(handVal(o.dealer)<17)o.dealer.push(draw1());bjSettle();}
 function tapBJ(id){const o=L.ov;if(id.startsWith('bet:')&&(!o.hand||o.phase==='done'))o.bet=+id.slice(4);
  if(id==='deal'&&(!o.hand||o.phase==='done')&&ST.money>=o.bet){ST.money-=o.bet;store.money=ST.money;o.dbl=false;o.msg='';o.hand=[draw1(),draw1()];o.dealer=[draw1(),draw1()];o.phase='play';o.bj=handVal(o.hand)===21;SFX.pick&&SFX.pick();if(o.bj||handVal(o.dealer)===21){o.phase='dealer';bjSettle();}return;}
  if(o.phase!=='play')return;if(id==='hit'){o.hand.push(draw1());SFX.pick&&SFX.pick();if(handVal(o.hand)>21){o.phase='dealer';bjSettle();}}
  if(id==='stand'){o.phase='dealer';dealerPlay();}if(id==='dbl'&&o.hand.length===2&&ST.money>=o.bet){ST.money-=o.bet;store.money=ST.money;o.dbl=true;o.hand.push(draw1());o.phase='dealer';if(handVal(o.hand)>21)bjSettle();else dealerPlay();}}
 // ================================================================ ROULETTE
 function drawRoul(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'ROULETTE','#ffcf6a','American wheel · 0 and 00 · tap bets, then SPIN',.42),M=A.main,R=Math.max(40,Math.min(M.w,M.h)/2-14),cx=M.x+M.w/2,cy=M.y+R+6;
  if(o.spin){o.spin.t+=dt;const k=Math.min(1,o.spin.t/4),e=1-Math.pow(1-k,3);o.ang=o.spin.a0+(o.spin.a1-o.spin.a0)*e;o.ball=o.spin.b0+(o.spin.b1-o.spin.b0)*e;
   if(k>=1&&!o.spin.done){o.spin.done=true;const n=o.spin.n;let won=0;for(const [b,amt] of Object.entries(o.bets)){const def=RBETS.find(r=>r[0]===b);if(rwin(b,n,o.pick))won+=amt*(def[2]+1);}
    o.last=n;o.hist=[n,...(o.hist||[])].slice(0,8);if(won){cash(won,'');store.stats.casinowon=(store.stats.casinowon||0)+won;SFX.cash&&SFX.cash();}o.msg=`${n===-1?'00':n} ${n<=0?'GREEN':RED.has(n)?'RED':'BLACK'}${won?' · WIN '+fmt(won):''}`;o.bets={};save();}
   if(o.spin.done&&o.spin.t>4.6)o.spin=null;}
  const seg=Math.PI*2/WHEEL.length;for(let i=0;i<WHEEL.length;i++){const n=WHEEL[i],a=o.ang+i*seg;g.fillStyle=n<=0?'#178a3a':RED.has(n)?'#b81e24':'#141414';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,R,a,a+seg);g.closePath();g.fill();}
  g.fillStyle='#5a3a1e';g.beginPath();g.arc(cx,cy,R*.55,0,7);g.fill();g.strokeStyle='#c8a050';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.fillStyle='#c8a050';g.beginPath();g.arc(cx,cy,R*.12,0,7);g.fill();
  if(o.ball!=null){const br=o.spin&&o.spin.t<3?R*.92:R*.78;g.fillStyle='#fff';g.beginPath();g.arc(cx+Math.cos(o.ball)*br,cy+Math.sin(o.ball)*br,Math.max(3,R*.05),0,7);g.fill();}
  g.textAlign='center';g.font='bold 15px sans-serif';g.fillStyle='#ffd23a';if(o.msg)g.fillText(o.msg,cx,Math.min(M.y+M.h,cy+R+20));
  const r=A.ctl,cols=A.side?3:Math.max(3,Math.min(5,Math.floor(r.w/96))),rows=Math.ceil(RBETS.length/cols)+1,bh=Math.max(30,Math.min(42,(r.h-8)/rows-8));
  let y=grid(g,r,r.y,RBETS.map(b=>{const amt=o.bets[b[0]]||0;return ['b:'+b[0],b[0]==='num'?`# ${o.pick===-1?'00':o.pick}`:b[1],!o.spin,amt?'#ffd23a':'#666',amt?`${fmt(amt)} · ${b[2]}:1`:`pays ${b[2]}:1`];}),cols,bh);
  const tot=Object.values(o.bets).reduce((a,b)=>a+b,0);grid(g,r,y,[['n-','#−',!o.spin,'#9ad0ff'],['n+','#+',!o.spin,'#9ad0ff'],...[10,50,100].map(b=>['chip:'+b,'$'+b,true,o.bet===b?'#ffd23a':'#888']),['spin',o.spin?'…':`SPIN${tot?' '+fmt(tot):''}`,!o.spin&&tot>0,'#ff4a6a']],6,bh);}
 function tapRoul(id){const o=L.ov;if(o.spin)return;if(id.startsWith('chip:'))o.bet=+id.slice(5);if(id==='n-')o.pick=o.pick<=-1?36:o.pick===0?-1:o.pick-1;if(id==='n+')o.pick=o.pick>=36?-1:o.pick===-1?0:o.pick+1;
  if(id.startsWith('b:')){const b=id.slice(2);if(ST.money<o.bet){say('Not enough cash for that chip.',1.4);return;}ST.money-=o.bet;store.money=ST.money;o.bets[b]=(o.bets[b]||0)+o.bet;SFX.pick&&SFX.pick();}
  if(id==='spin'&&Object.keys(o.bets).length){const i=Math.floor(rand()*WHEEL.length),seg=Math.PI*2/WHEEL.length,a1=o.ang+Math.PI*2*(3+rand()*2);
   // the ball lands in pocket i: its final angle = the wheel's final angle + that pocket's middle
   o.spin={t:0,a0:o.ang,a1,b0:-Math.PI/2,b1:a1+(i+.5)*seg-Math.PI*2*6,n:WHEEL[i]};o.msg='';store.stats.spins=(store.stats.spins||0)+1;}}
 // ================================================================ DANCE FLOOR
 function startDance(){const o=L.ov,notes=[],beat=.5;let t=2;while(t<32){if(rand()<.8)notes.push({t,l:Math.floor(rand()*4),hit:0});if(t>12&&rand()<.25)notes.push({t:t+beat/2,l:Math.floor(rand()*4),hit:0});t+=beat;}
  Object.assign(o,{notes,score:0,combo:0,best:0,hype:.5,song:0,flash:[0,0,0,0]});if(player())P.play(player(),'dance',{fade:.2});}
 function laneLay(w,h){const top=(L.ov.y0||Math.max(120,(env.top&&env.top()||0)+60))+26,lw=Math.min(90,(w-80)/4),x0=w/2-lw*2,hitY=h-(h<560?42:110);return {lw,x0,hitY,top};}
 function drawDance(g,w,h,dt){const o=L.ov;o.song+=dt;g.fillStyle='#0a0412';o.y0=head(g,w,h,'THE DANCE FLOOR','#ff4ad8',`Tap the lane as an arrow hits the line · ${o.combo?o.combo+' in a row':'feel the beat'}`);const {lw,x0,hitY,top}=laneLay(w,h),speed=(hitY-top)/1.6;
  for(let i=0;i<4;i++){const x=x0+i*lw,p=o.flash[i];g.fillStyle=`rgba(255,255,255,${.04+p*.25})`;g.fillRect(x+3,top,lw-6,h-top);g.strokeStyle=LANE_COL[i];g.lineWidth=3;roundRect(g,x+6,hitY-22,lw-12,44,10);g.stroke();
   g.fillStyle=LANE_COL[i];g.font=`bold ${lw*.4|0}px sans-serif`;g.textAlign='center';g.fillText(LANES[i],x+lw/2,hitY+11);o.flash[i]=Math.max(0,p-dt*4);}
  for(const n of o.notes){const dtN=n.t-o.song;if(dtN<-.3||dtN>1.7||n.hit)continue;if(dtN<-.18&&!n.miss){n.miss=1;o.combo=0;o.hype=Math.max(0,o.hype-.06);}
   const y=hitY-dtN*speed,x=x0+n.l*lw;if(y<top-20)continue;C(g,x+10,y-18,lw-20,36,10,n.miss?'#444':LANE_COL[n.l]);g.fillStyle='#111';g.font=`bold ${lw*.34|0}px sans-serif`;g.textAlign='center';g.fillText(LANES[n.l],x+lw/2,y+9);}
  // the crowd's hype (a meter up the side) and the score
  const mx=Math.max(14,x0-40),mh=hitY-top;g.fillStyle='#222';g.fillRect(mx,top,14,mh);g.fillStyle=o.hype>.7?'#7dff5a':o.hype>.35?'#ffd23a':'#ff4a6a';g.fillRect(mx,top+mh*(1-o.hype),14,mh*o.hype);
  g.font='bold 15px sans-serif';g.fillStyle='#fff';g.textAlign='left';g.fillText(`SCORE ${o.score}`,x0,top-8);g.textAlign='right';g.fillText(o.song<32?`${Math.ceil(32-o.song)} s`:'',x0+lw*4,top-8);
  if(o.song>=33&&!o.done){o.done=true;const best=Math.max(store.stats.dancebest||0,o.score);store.stats.dancebest=best;save();const great=o.hype>.7;
   big(great?'THE FLOOR IS YOURS':o.hype>.4?'NOT BAD':'ROUGH NIGHT',great?'#7dff5a':'#ffd23a',2.4);say(`Score ${o.score} (best ${best}).${great?' Somebody slips you their number.':''}`,3);if(great)ST.hp=Math.min(100,ST.hp+15);setTimeout(()=>{if(L.ov===o)L.close();},1200);}}
 function tapDance(x,y,w,h){const o=L.ov,{lw,x0,top}=laneLay(w,h);const l=Math.floor((x-x0)/lw);if(l<0||l>3||y<top)return;o.flash[l]=1;
  let best=null,bd=.2;for(const n of o.notes){if(n.l!==l||n.hit||n.miss)continue;const d=Math.abs(n.t-o.song);if(d<bd){bd=d;best=n;}}
  if(best){best.hit=1;o.combo++;const pts=bd<.06?100:bd<.12?60:30;o.score+=pts*(1+Math.min(4,Math.floor(o.combo/8)));o.hype=Math.min(1,o.hype+.03);SFX.tick&&SFX.tick();}else{o.combo=0;o.hype=Math.max(0,o.hype-.04);}}
 // ================================================================ GYM
 function skillUp(k,base,label){const v=sk(k),g=Math.max(1,Math.round(base*(1-v/125)));store.skills[k]=Math.min(100,v+g);save();big(`${label} +${g}`,'#7dff5a',2);say(`${label}: ${store.skills[k]}/100.${k==='str'?' Your punches land harder.':' You run faster and longer.'}`,3);}
 function gymText(g,r,text){g.font=`bold ${Math.min(20,r.w/18)|0}px sans-serif`;g.fillStyle='#fff';g.textAlign='center';g.fillText(text,r.x+r.w/2,r.y+20);}
 function drawLift(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'BENCH PRESS','#7dff5a','Tap PUSH fast · the bar sinks back · a rep counts at the top');o.go+=dt;
  if(o.go>0&&!o.done){o.timeLeft-=dt;o.bar=Math.max(0,o.bar-dt*(.55+o.reps*.02));if(o.timeLeft<=0){o.done=true;skillUp('str',Math.min(8,1+Math.floor(o.reps/3)),'STRENGTH');setTimeout(()=>{if(L.ov===o)L.close();},1500);}}
  const M=A.main,cx=M.x+M.w/2,hw=Math.min(150,M.w*.42),top=M.y+16,bot=M.y+M.h-14,y=bot-(bot-top)*o.bar;g.strokeStyle='#888';g.lineWidth=6;g.beginPath();g.moveTo(cx-hw*.8,top);g.lineTo(cx-hw*.8,bot+6);g.moveTo(cx+hw*.8,top);g.lineTo(cx+hw*.8,bot+6);g.stroke();
  g.fillStyle='#7dff5a33';g.fillRect(cx-hw,top-10,hw*2,20);g.fillStyle='#ccc';g.fillRect(cx-hw,y-4,hw*2,8);for(const s of [-1,1]){g.fillStyle='#222';g.fillRect(cx+s*hw-(s>0?0:20),y-26,20,52);g.fillStyle='#444';g.fillRect(cx+s*(hw+22)-(s>0?0:12),y-18,12,36);}
  gymText(g,A.ctl,o.go<0?'GET READY':`REPS ${o.reps}  ·  ${Math.max(0,Math.ceil(o.timeLeft))} s`);grid(g,A.ctl,A.ctl.y+34,[['push','PUSH!',o.go>0&&!o.done,'#7dff5a']],1,Math.min(80,A.ctl.h-40));}
 function drawRun(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'TREADMILL','#4ad8ff','LEFT, RIGHT, LEFT, RIGHT · keep the speed in the green');o.go+=dt;
  if(o.go>0&&!o.done){o.timeLeft-=dt;o.v=Math.max(0,o.v-dt*.9);if(o.v>.55&&o.v<.85)o.zoneT+=dt;o.dist+=o.v*dt*4.4;if(o.timeLeft<=0){o.done=true;skillUp('sta',Math.min(8,1+Math.floor(o.zoneT/2.5)),'STAMINA');setTimeout(()=>{if(L.ov===o)L.close();},1500);}}
  const M=A.main,bx=M.x+10,bw=M.w-20,by=M.y+M.h*.3;g.fillStyle='#222';g.fillRect(bx,by,bw,22);g.fillStyle='#7dff5a55';g.fillRect(bx+bw*.55,by,bw*.3,22);g.fillStyle=o.v>.85?'#ff4a6a':o.v>.55?'#7dff5a':'#ffd23a';g.fillRect(bx,by+4,bw*Math.min(1,o.v),14);
  g.font='bold 16px sans-serif';g.fillStyle='#fff';g.textAlign='center';g.fillText(o.go<0?'GET READY':`${(o.dist/1000).toFixed(2)} km · ${Math.max(0,Math.ceil(o.timeLeft))} s · in the zone ${o.zoneT.toFixed(1)} s`,M.x+M.w/2,by+52);
  grid(g,A.ctl,A.ctl.y+6,[['L','LEFT',o.go>0&&!o.done,o.last==='L'?'#555':'#4ad8ff'],['R','RIGHT',o.go>0&&!o.done,o.last==='R'?'#555':'#4ad8ff']],2,Math.min(90,A.ctl.h-12));}
 function drawBag(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'HEAVY BAG','#ff6a3a','Tap PUNCH when the marker is in the green · 12 punches');o.go+=dt;if(o.go>0&&!o.done)o.ph+=dt*(1.6+o.hits*.12);o.flash=Math.max(0,o.flash-dt*3);
  const M=A.main,cx=M.x+M.w/2,R=Math.max(30,Math.min(M.w,M.h)/2-16),cy=M.y+M.h/2;g.strokeStyle='#666';g.lineWidth=10;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
  const tgt=Math.PI*1.5;g.strokeStyle=o.flash>0?'#fff':'#7dff5a';g.lineWidth=16;g.beginPath();g.arc(cx,cy,R,tgt-.28,tgt+.28);g.stroke();
  const a=o.ph*2;g.fillStyle='#ff6a3a';g.beginPath();g.arc(cx+Math.cos(a)*R,cy+Math.sin(a)*R,12,0,7);g.fill();g.fillStyle='#5a2a1a';g.beginPath();g.ellipse(cx,cy,R*.42,R*.6,0,0,7);g.fill();
  gymText(g,A.ctl,o.go<0?'GET READY':`HITS ${o.hits} / ${o.tries} · COMBO ${o.combo}`);grid(g,A.ctl,A.ctl.y+34,[['jab','PUNCH!',o.go>0&&!o.done,'#ff6a3a']],1,Math.min(80,A.ctl.h-40));
  if(o.tries>=12&&!o.done){o.done=true;skillUp('str',Math.min(7,1+Math.floor(o.hits/2)),'STRENGTH');setTimeout(()=>{if(L.ov===o)L.close();},1500);}}
 function tapGym(id){const o=L.ov;if(o.go<0||o.done)return;
  if(id==='push'){o.bar=Math.min(1,o.bar+.085);if(player())P.play(player(),'push',{speed:2});if(o.bar>=1){o.reps++;o.bar=.15;SFX.pick&&SFX.pick();}}
  if(id==='L'||id==='R'){if(o.last!==id){o.v=Math.min(1.1,o.v+.07);o.last=id;}else o.v=Math.max(0,o.v-.1);}
  if(id==='jab'){o.tries++;let a=(o.ph*2)%(Math.PI*2);if(a<0)a+=Math.PI*2;const d=Math.abs(a-Math.PI*1.5);if(d<.32){o.hits++;o.combo++;o.flash=1;SFX.punch&&SFX.punch();if(player())P.play(player(),o.hits%2?'jab':'cross',{restart:true});}else{o.combo=0;}}}
 // ================================================================ CLOTHES: the racks + the wardrobe
 function drawShop(g,w,h,ward){const o=L.ov,list=ward?store.closet.slice().sort((a,b)=>a-b):o.stock,p=player();const y0=head(g,w,h,ward?'WARDROBE':(o.name||'CLOTHES').toUpperCase(),'#e86fb8',ward?'Everything you own · tap to wear':'Tap to buy · tap something you own to wear it');
  const n=list.length+(ward?1:0),cols=w>820?3:w>520||w>h*1.2?2:1,rows=Math.ceil(n/cols),bh=Math.max(32,Math.min(48,(h-y0-14)/rows-8)),r={x:12,y:y0,w:w-24,h:h-y0-12};
  const items=list.map(i=>{const own=L.owns(i),wear=p&&p.outfit===i;return ['o:'+i,L.outfitName(i),true,wear?'#7dff5a':own?'#e86fb8':'#ffd23a',wear?'WEARING':own?'OWNED · WEAR':fmt(OUTFIT_PRICE[i]||100)];});if(ward)items.push(['hairw','HAIR COLOUR',true,'#9ad0ff','tap to change']);grid(g,r,r.y,items,cols,bh);}
 function tapShop(id){const o=L.ov,p=player();if(id==='hairw'){p.hair=((p.hair|0)+1)%4;store.hair=p.hair;save();return;}if(!id.startsWith('o:'))return;const i=+id.slice(2);
  if(!L.owns(i)){const pr=OUTFIT_PRICE[i]||100;if(ST.money<pr){say(`${L.outfitName(i)}: ${fmt(pr)}.`,1.8);return;}cash(-pr,'');store.closet.push(i);SFX.cash&&SFX.cash();say(`${L.outfitName(i)}: yours.`,1.8);}
  env.wear(i);}
 // ---- BREW HA HA: the open mic (four beats, pick a line; the room decides) and cornhole (four bags each)
 function drawMic(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'OPEN MIC · THE LAUGH TENT','#ffcf3a','Four beats. Pick your line. Read the room.');const M=A.main,C=A.ctl;
  g.fillStyle='#1a1018';g.fillRect(M.x,M.y,M.w,M.h);const cx=M.x+M.w/2;
  // the room: a meter (cold .. on fire) and the last reaction
  const mw=M.w*.8,mx=M.x+M.w*.1,my=M.y+18;g.fillStyle='#333';g.fillRect(mx,my,mw,12);const k=Math.max(0,Math.min(1,o.meter));const gr=g.createLinearGradient(mx,0,mx+mw,0);gr.addColorStop(0,'#4a6aff');gr.addColorStop(.5,'#e8c03a');gr.addColorStop(1,'#ff3a2a');g.fillStyle=gr;g.fillRect(mx,my,mw*k,12);
  g.fillStyle='#fff';g.font='bold 11px sans-serif';g.textAlign='left';g.fillText('COLD',mx,my+26);g.textAlign='right';g.fillText('ON FIRE',mx+mw,my+26);
  if(o.react){o.reactT-=dt;g.globalAlpha=Math.max(0,Math.min(1,o.reactT));fitFont(g,o.react,26,M.w*.9);g.textAlign='center';g.fillStyle=o.reactCol||'#fff';g.fillText(o.react,cx,M.y+M.h*.45);g.globalAlpha=1;}
  g.font='13px sans-serif';g.fillStyle='#d8c8e8';g.textAlign='center';const last=o.said[o.said.length-1];if(last){const ls=wrapT(g,'"'+last+'"',M.w*.86);ls.forEach((l,i)=>g.fillText(l,cx,M.y+M.h*.62+i*16));}
  if(o.done){wrapAt(g,C,o.result);btn(g,'x',C.x,C.y+C.h-46,C.w,40,'TAKE A BOW',true,'#ffcf3a');return;}
  g.fillStyle='#fff';g.font='bold 12px sans-serif';g.textAlign='left';g.fillText(`BEAT ${o.beat+1} OF ${o.opts.length}`,C.x,C.y+14);
  const bh=Math.min(58,(C.h-30)/3-8);o.opts[o.beat].forEach(([text],i)=>{btn(g,'line:'+i,C.x,C.y+24+i*(bh+8),C.w,bh,'',true,'#3a2a4a');g.fillStyle='#fff';g.font=`${bh<46?11:12}px sans-serif`;g.textAlign='left';wrapT(g,text,C.w-20).slice(0,3).forEach((l,j)=>g.fillText(l,C.x+10,C.y+24+i*(bh+8)+18+j*14));});}
 function wrapAt(g,r,text){g.font='bold 15px sans-serif';g.fillStyle='#fff';g.textAlign='center';const ls=wrapT(g,text,r.w-16);ls.forEach((l,i)=>g.fillText(l,r.x+r.w/2,r.y+r.h*.35+i*20-(ls.length-1)*10));}
 function wrapT(g,text,mw){const out=[];let line='';for(const wd of String(text).split(' ')){const t2=line?line+' '+wd:wd;if(g.measureText(t2).width>mw&&line){out.push(line);line=wd;}else line=t2;}if(line)out.push(line);return out;}
 function tapMic(id){const o=L.ov;if(o.done||!id.startsWith('line:'))return;const [text,q]=o.opts[o.beat][+id.slice(5)];o.said.push(text);
  // the room: the line's quality, how warm they already are, a little luck, and liquid courage helps a bit
  const roll=q*.75+o.meter*.15+(rand()-.5)*.3+Math.min(.08,(ST.drunk||0)/300);let d,txt,col;
  if(roll>.68){d=.22;txt=['HUGE LAUGH!','THEY LOVE IT!','APPLAUSE BREAK!'][Math.floor(rand()*3)];col='#7dff5a';SFX.cheer&&SFX.cheer();}
  else if(roll>.45){d=.06;txt=['Chuckles.','A few laughs.','Polite laughter.'][Math.floor(rand()*3)];col='#e8c03a';}
  else{d=-.2;txt=['...crickets.','Somebody coughs.','A groan from the back.'][Math.floor(rand()*3)];col='#7a8aff';}
  o.meter=Math.max(0,Math.min(1,o.meter+d));o.react=txt;o.reactCol=col;o.reactT=1.8;o.beat++;
  if(o.beat>=o.opts.length){o.done=true;const tips=Math.round(o.meter*o.meter*150/5)*5;if(tips>0)cash(tips,'TIPS');store.stats.sets=(store.stats.sets||0)+1;if(o.meter>.85){store.stats.killed=(store.stats.killed||0)+1;big('YOU KILLED!','#7dff5a',2.2);}save();
   o.result=o.meter>.85?`You killed. $${tips} in the tip jar and a booker wants your number.`:o.meter>.55?`Solid set. $${tips} in tips.`:o.meter>.25?`You survived. $${tips} in pity tips.`:'You bombed. The MC takes the mic back gently.';}}
 function drawCorn(g,w,h,dt){const o=L.ov,A=lay(g,w,h,'CORNHOLE','#ff6a3a','Hold to wind up, let go to throw. Board 1, in the hole 3.');const M=A.main,C=A.ctl;
  // the lane seen from behind you: the board up the middle, the hole
  g.fillStyle='#3a6a2a';g.fillRect(M.x,M.y,M.w,M.h);const bx=M.x+M.w/2,by=M.y+M.h*.3,bw=M.w*.16,bh=M.h*.32;g.fillStyle='#b02a24';g.beginPath();g.moveTo(bx-bw*.5,by);g.lineTo(bx+bw*.5,by);g.lineTo(bx+bw*.7,by+bh);g.lineTo(bx-bw*.7,by+bh);g.closePath();g.fill();
  const hx=bx,hy=by+bh*.22,hr=bw*.18;g.fillStyle='#120808';g.beginPath();g.ellipse(hx,hy,hr,hr*.7,0,0,7);g.fill();
  for(const b of o.log)if(b.on!=='miss'||true){g.fillStyle=b.me?'#2a6aff':'#e8c03a';g.fillRect(b.x-6,b.y-4,12,8);}
  if(o.fly){o.fly.t+=dt*1.6;const f=o.fly,k=Math.min(1,f.t),x=M.x+M.w/2+(f.tx-M.x-M.w/2)*k,y=M.y+M.h*.95+(f.ty-M.y-M.h*.95)*k-Math.sin(k*Math.PI)*M.h*.25;g.fillStyle=f.me?'#2a6aff':'#e8c03a';g.fillRect(x-7,y-5,14,10);
   if(k>=1){o.log.push({x:f.tx,y:f.ty,me:f.me});const pts=f.res==='hole'?3:f.res==='board'?1:0;if(f.me)o.me+=pts;else o.them+=pts;o.fly=null;o.msg=f.res==='hole'?'IN THE HOLE! +3':f.res==='board'?'On the board +1':'Off the board';o.msgT=1.2;
    if(f.me){o.phase='cpu';o.cpuT=.9;}else{o.bag++;o.phase=o.bag>=4?'done':'aim';if(o.phase==='done'){o.done=true;const win=o.me>o.them;if(win){cash(25,'CORNHOLE');}o.result=win?`You win ${o.me}-${o.them}. +$25`:o.me===o.them?`A tie, ${o.me}-${o.them}. Buy each other a beer.`:`They win ${o.them}-${o.me}.`;save();}}}}
  if(o.phase==='cpu'&&!o.fly){o.cpuT-=dt;if(o.cpuT<=0)throwBag(false,.5+(rand()-.5)*.36,M);}
  if(o.msgT>0){o.msgT-=dt;g.font='bold 20px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(o.msg,M.x+M.w/2,M.y+M.h*.8);}
  g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='left';g.fillText(`YOU ${o.me}   THEM ${o.them}   BAG ${Math.min(4,o.bag+1)}/4`,C.x,C.y+16);
  if(o.done){wrapAt(g,C,o.result);btn(g,'x',C.x,C.y+C.h-46,C.w,40,'DONE',true,'#ff6a3a');return;}
  // the power meter: hold THROW, it swings; the sweet spot is the middle
  if(o.hold){o.p+=o.dir*dt*1.15;if(o.p>1){o.p=1;o.dir=-1;}if(o.p<0){o.p=0;o.dir=1;}}
  const pw=C.w,py=C.y+40;g.fillStyle='#333';g.fillRect(C.x,py,pw,16);g.fillStyle='#2fbf5a';g.fillRect(C.x+pw*.42,py,pw*.16,16);g.fillStyle='#fff';g.fillRect(C.x+pw*o.p-2,py-4,4,24);
  btn(g,'throw',C.x,C.y+C.h-58,C.w,52,o.phase==='aim'?(o.hold?'LET GO!':'HOLD TO THROW'):'…',o.phase==='aim'&&!o.fly,'#ff6a3a');o.M=M;}
 function throwBag(me,p,M){const o=L.ov,err=Math.abs(p-.5),bx=M.x+M.w/2,by=M.y+M.h*.3,bw=M.w*.16,bh=M.h*.32;let res,tx,ty;
  if(err<.06){res='hole';tx=bx;ty=by+bh*.22;}else if(err<.22){res='board';tx=bx+(rand()-.5)*bw*.8;ty=by+bh*(.15+(p-.5)*-1.2+.4);}else{res='miss';tx=bx+(rand()-.5)*bw*2.6;ty=p>.5?by-14:by+bh+20;}
  o.fly={t:0,tx,ty,res,me};}
 function tapCorn(id){const o=L.ov;if(id==='throw'&&o.phase==='aim'&&!o.fly&&!o.hold){o.hold=true;o.p=0;o.dir=1;}}
 L.release=()=>{const o=L.ov;if(o&&o.kind==='cornhole'&&o.hold){o.hold=false;throwBag(true,o.p,o.M);o.phase='flying';}};
 // ---- the frame hook: overlays, plus the dancer near you in a cabaret
 L.step=dt=>{if(L.ov){L.ov.t+=dt;ST.busy=Math.max(ST.busy||0,.2);if(ST.deadT>0||ST.wanted>0&&L.ov.kind!=='atm')L.close();}};
 L.draw=(g,w,h,dt=1/60)=>{const o=L.ov;if(!o)return;L.rects=[];
  if(o.kind==='bank')drawBank(g,w,h,false);else if(o.kind==='atm')drawBank(g,w,h,true);else if(o.kind==='pawn')drawPawn(g,w,h);else if(o.kind==='slots')drawSlots(g,w,h,dt);else if(o.kind==='bj')drawBJ(g,w,h);
  else if(o.kind==='roul')drawRoul(g,w,h,dt);else if(o.kind==='dance')drawDance(g,w,h,dt);else if(o.kind==='lift')drawLift(g,w,h,dt);else if(o.kind==='run')drawRun(g,w,h,dt);else if(o.kind==='bag')drawBag(g,w,h,dt);
  else if(o.kind==='shop')drawShop(g,w,h,false);else if(o.kind==='wardrobe')drawShop(g,w,h,true);else if(o.kind==='openmic')drawMic(g,w,h,dt);else if(o.kind==='cornhole')drawCorn(g,w,h,dt);};
 L.tap=(x,y,w,h)=>{const o=L.ov;if(!o)return false;const r=L.rects.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);
  if(r&&r.id==='x'){L.close();return true;}if(o.kind==='dance'&&!r){tapDance(x,y,w,h);return true;}if(!r||!r.on)return true;
  if(o.kind==='bank'||o.kind==='atm')tapBank(r.id,o.kind==='atm');else if(o.kind==='pawn')tapPawn(r.id);else if(o.kind==='slots')tapSlots(r.id);else if(o.kind==='bj')tapBJ(r.id);else if(o.kind==='roul')tapRoul(r.id);
  else if(o.kind==='lift'||o.kind==='run'||o.kind==='bag')tapGym(r.id);else if(o.kind==='shop'||o.kind==='wardrobe')tapShop(r.id);else if(o.kind==='openmic')tapMic(r.id);else if(o.kind==='cornhole')tapCorn(r.id);return true;};
 // debug for tests
 L.debug={get ov(){return L.ov;},rects:()=>L.rects,press:id=>{const r=L.rects.find(q=>q.id===id);if(r)L.tap(r.x+r.w/2,r.y+r.h/2,env.size().w,env.size().h);return !!r;},slotPay,handVal,rwin,LOOT};
 return L;}
Object.assign(exports,{makeLife,LOOT,OUTFIT_NAMES,OUTFIT_PRICE,BASE_OUTFITS,REEL,slotPay:r=>{const [a,b,c]=r;if(a===b&&b===c)return REEL[a][3];const s=r.filter(i=>i===0).length;return s===2?10:s===1?2:0;},handVal,rwin,WHEEL,RED});
