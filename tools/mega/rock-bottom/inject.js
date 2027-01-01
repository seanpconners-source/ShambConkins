// runs in the page before the game starts: the new scene as extra shots, nothing of it is in the game. Version 4 (Jan 1, 2027): Mylo never forgets; Suckulon swallows what the others know about HIM; then all his feelings break out at once
window.__inject=(voices)=>{const M=ShambConkins.mod,EL=M('src/engines/mega/endLive.js'),LOOK=M('src/engines/mega/endLook.js'),ST=M('src/data/megaStory.js'),{keyOf}=M('src/data/megaVoice.js'),{CLIPS}=M('src/data/megaVoiceClips.js'),CS=M('src/engines/act/clips.js'),{ev,clamp}=M('src/engines/mega/sim.js');
 const E=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},IN=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u;},OUT=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return 1-(1-u)*(1-u);};const run=t=>'run'+(1+Math.floor(t/4)%4);let G0=null;const pl=(n,o)=>G0?.sfx.play(n,o);
 // the draft voices
 const cs0=CS.clipStore;CS.clipStore=p=>{const C=cs0(p);if(p!=='mega-vo-')return C;return {...C,has:v=>C.has(v),get:(a,v,c)=>c.b64?(c.buf||(c.buf=a.decodeAudioData(Uint8Array.from(atob(c.b64),q=>q.charCodeAt(0)).buffer))):C.get(a,v,c)};};
 for(const q of voices){if(!q.b64)continue;const c=[q.id.length*7919+q.text.length,0,q.d];c.b64=q.b64;(CLIPS[q.who]||={})[keyOf(q.text)]=c;}
 // ---- the shots. m = the middle of the arena. Amber and KC behind him, the machine in front
 const AX=m=>m-58,KX=m=>m-84,PX=m=>m-20,BX=m=>m+66;
 const crowd=(w,m,F,o={})=>{w.rb={m,F,amber:{x:AX(m),y:F,a:1},white:null,pull:0,light:0,...o};const [kc]=w.pals;kc.a=1;kc.x=KX(m);kc.y=F;kc.dir=1;kc.pose='idle';kc.grey=1;w.hero=null;w.ember={a:0};w.grey=1;delete w.p.k;};
 // he gets up once more and steps between them
 EL.SHOT.rbstep={len:520,hold:[[60,1.15],[170,1.2],[226,1.5],[330,1.7],[500,1.15]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const j=n%4<2?1:-1,X=PX(m);w.dark=.5;
  if(on(8))say(0);b.x=BX(m)+44-20*E(t,20,60);b.pose=t<60?(t%34<17?'laugh':'idle'):t<118?'move1':'idle';if(on(66))ev(w,'rev',b.x,F);
  p.dir=1;const X0=m-112;p.x=t<84?X0:X0+(X-X0)*E(t,84,122);p.force=t<66?'kneel':t<84?'idle':t<122?run(t):'growl';if(on(122)){ev(w,'thump',X,F);w.shake=8;}if(t>122)p.x+=.3*j;
  if(on(134))say(1);if(on(180)||on(204))ev(w,'beat',X,F);if(on(196))say(2);if(on(262))say(3);
  if(t>=344){b.pose=t<430?'idle':'inhale';b.big=1+.3*E(t,430,500);w.rb.pull=E(t,436,500);if(on(352))say(4);if(on(431)){ev(w,'maw',b.x,F);w.shake=14;}if(on(470))ev(w,'inhale',b.x,F);if(t>430&&n%5===0)w.shake=Math.max(w.shake,4);}
  w.cine=t<66?{x:m-22,y:F-38,k:1.02,span:268,bars:1,cut:t<2}:t<134?{x:m-30,y:F-30,k:1.5,span:170,bars:1,cut:on(66)}:t<190?{x:b.x-16,y:F-44,k:2,span:104,bars:1,cut:on(134)}:t<340?{x:X-4-6*E(t,262,330),y:F-25,k:2.5-.35*E(t,262,330),span:82+22*E(t,262,330),bars:1,cut:on(190)}:t<428?{x:b.x-14,y:F-42,k:1.9,span:110,bars:1,cut:on(340)}:{x:m-4,y:F-38,k:1.2,span:214,bars:1,cut:on(428)};}};
 // he stands in front of them; what they know about him goes past him, into the machine. Each one goes through the white flash into the picture that follows
 const held=(i,len,at1)=>({len,hold:[[at1,i>1?1.35:1.1]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const j=n%4<2?1:-1,X=PX(m)+i*3.2,u=t/len;w.dark=.5+.08*i;b.x=BX(m)-i*2;b.pose='inhale';b.big=1.3+.05*i;w.rb.pull=1;
  p.dir=1;p.x=X+2.6*E(t,at1,len)+.55*j;p.force=i<1?'growl':i<2?(t<at1?'growl':'hurt'):'kneel';p.y=F;
  if(on(3)){ev(w,'inhale',b.x,F);w.shake=8;}if(on(14))say(0);if(n%7===0){ev(w,'scrape',X+4,F);w.shake=Math.max(w.shake,3+i*.8);}for(let q=30;q<len;q+=Math.round(34-i*3))if(on(q))ev(w,'beat',X,F);if(on(at1+6)){ev(w,'maw',b.x,F);w.shake=16;}
  w.white=IN(t,len-12,len);const z=i%2;
  w.cine=i===0?{x:m-6,y:F-34,k:1.4,span:184,bars:1,cut:t<2}:{x:X+(z?0:6),y:F-25,k:2+.24*i+.25*u,span:112-12*i-10*u,bars:1,cut:t<2};}});
 EL.SHOT.rb1=held(0,128,104);EL.SHOT.rb2=held(1,112,90);EL.SHOT.rb3=held(2,122,98);
 // the bottom: the wind stops. Nobody in the world knows him any more
 EL.SHOT.rbbot={len:322,hold:[[112,1.5],[196,1.45],[312,1.5]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const X=PX(m)-4;w.dark=.66;b.x=BX(m)+26-8*E(t,120,170);b.big=1;b.pose=t<128?'idle':t<206?'idle':(t%40<20?'laugh':'idle');
  p.x=X;p.y=F;p.force='kneel';p.dir=t<38?1:t<208?-1:1;if(on(20))ev(w,'silence',X,F);for(const q of [52,84,150,230,262,294])if(on(q))ev(w,'beat',X,F);if(on(62))say(0);if(on(130)){say(1);ev(w,'back',b.x,F);}if(on(212))say(2);w.rb.light=.0;
  w.cine=t<126?{x:m-40,y:F-27,k:2.15,span:96,bars:1,cut:t<2}:t<206?{x:b.x-16,y:F-44,k:2,span:104,bars:1,cut:on(126)}:{x:X+2,y:F-21-3*E(t,212,310),k:2.5+.8*E(t,212,316),span:84-22*E(t,212,316),bars:1,cut:on(206)};}};
 // and it breaks out of him
 const RING=(w,t,at,X,k=1)=>{const u=(t-at)/26;if(u>=0&&u<1)(w.rb.rings||=[]).push([X,u,k]);};
 EL.SHOT.rbsnap={len:470,hold:[[150,1.25],[346,1.25]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);const X=PX(m)-4,j=n%4<2?1:-1,pw=E(t,40,420);w.dark=.66+.1*E(t,0,200);w.grey=1;p.y=F;p.dir=1;p.x=X+.5*j*E(t,20,120);
  p.force=t<128?'kneel':'growl';if(on(4))pl('growl',{p:1.2,v:.4});if(on(60))pl('growl',{p:1.1,v:.6});if(on(128)){ev(w,'rise',X,F);w.shake=12;}
  // stones rise, the light comes out of him, and it gets away from him: white, blue, white
  if(t>20&&n%Math.max(1,Math.round(5-4*pw))===0)ev(w,'lift',X+(w.rand()-.5)*(60+220*pw),F);if(n%5===0)w.shake=Math.max(w.shake,1+9*pw);w.aura=.12*E(t,24,100)+.35*E(t,128,200)+.75*E(t,352,440)+.08*Math.sin(n*.9)*pw;
  if(on(84))say(0);
  const fl=t<176?0:t<352?(Math.sin(t*.16)+Math.sin(t*.43)>1.15?1:0):(n%(t<400?9:5)<(t<400?4:3)?1:0);if(fl){p.k=.001;p.force='idle';w.rb.white={pose:t<400?'idle1':'barkin',x:X+.6*j,y:F,dir:1,dim:0};}w.rb.sparks=.62*E(t,150,420);
  for(const [a,k] of [[128,.7],[178,.9],[236,1.1],[290,1.2],[352,1.5],[392,1.7],[424,2]]){RING(w,t,a,X,k);if(on(a)){if(a!==290&&a!==236)pl('thunder',{v:.35+.3*pw});pl('thud');w.shake=Math.max(w.shake,10+10*pw);}}
  // the machine tries to hold on to him and can't: it is pushed away
  b.x=BX(m)+18-16*E(t,186,214)+52*OUT(t,226,330)+1.2*j*E(t,226,250);b.pose=t<186?'idle':t<226?'inhale':'hurt';b.big=1+.25*E(t,186,212)-.25*E(t,226,244);w.rb.pull=.8*E(t,186,206)*(1-E(t,222,232));w.rb.blow=E(t,224,240);if(on(187))ev(w,'inhale',b.x,F);if(on(227)){pl('clang');pl('rev',{p:.7});}if(t>230&&t<340&&n%6===0)ev(w,'scrape',b.x-26,F);if(on(270))say(1);
  w.white=IN(t,444,470);
  w.cine=t<126?{x:X+2,y:F-22,k:3-.3*E(t,60,124),span:68+8*E(t,60,124),bars:1,cut:t<2}:t<184?{x:X+2,y:F-30,k:1.9,span:112,bars:1,cut:on(126)}:t<256?{x:m+4,y:F-38,k:1.2,span:214,bars:1,cut:on(184)}:t<350?{x:b.x-14,y:F-42,k:1.9,span:110,bars:1,cut:on(256)}:{x:X+2,y:F-32-6*E(t,350,460),k:2.5-.9*E(t,350,460),span:84+52*E(t,350,460),bars:1,cut:on(350)};}};
 // quiet. He stands in front of her, as she once did for him
 EL.SHOT.rbstand={len:430,hold:[[170,1.9],[388,1.6]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F);w.grey=1;const a=AX(m),X0=m-32,step=E(t,206,222)*9+E(t,238,254)*9+E(t,270,286)*9,X=X0+step;w.dark=.6;p.k=.001;p.x=X;p.y=F;p.force='idle';
  b.x=m+104+step*.9;b.big=1;b.pose=t<206?'idle':'hurt';
  w.aura=.42+.06*Math.sin(t*.13);w.rb.sparks=.28;w.rb.light=E(t,0,40)*.7;if(t%2<1&&n%4===0)ev(w,'lift',X+(w.rand()-.5)*130,F);if(on(2)||n%64===0)pl('saber-hum',{v:.4,p:.5});if(on(2))pl('wind',{v:.5});
  const mv=t>204&&t<288;w.rb.white={pose:mv?'walk'+(1+Math.floor(t/9)%4):'idle'+(1+Math.floor(t/26)%2),x:X,y:F,dir:t>70&&t<190?-1:1,dim:0};for(const q of [220,252,284])if(on(q)){pl('tread');pl('thud',{v:.9});w.shake=9;}for(const q of [220,252,284])RING(w,t,q,X+4,.5);
  if(on(96))say(0);if(on(306))say(1);if(t>300&&t<400)b.x+=.7*(n%4<2?1:-1);
  w.cine=t<62?{x:m+6,y:F-40,k:1.15,span:226,bars:1,cut:t<2}:t<196?{x:m-46,y:F-28,k:2.15,span:96,bars:1,cut:on(62)}:t<296?{x:X+30,y:F-36,k:1.35,span:190,bars:1,cut:on(196)}:{x:b.x-12,y:F-43,k:2.05+.25*E(t,300,420),span:102-10*E(t,300,420),bars:1,cut:on(296)};w.black=E(t,408,429);}};
 // ---- how it looks
 const mk=LOOK.makeEndLook;LOOK.makeEndLook=(G,A,env)=>{G0=G;if(window.__film){const b0=G.btn;G.btn=function(o,...r){return o?.id==='talkskip'?undefined:b0.call(this,o,...r);};}const B=mk(G,A,env),{x}=G,SK=.195;
  const cellAt=(n,pose,X,Y,dir,k,al=1)=>{const c=A.cell(n,pose);if(!c)return false;x.save();x.globalAlpha*=al;x.translate(X,Y);x.scale(dir*k,k);x.imageSmoothingEnabled=false;x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,-c.foot[0],-c.foot[1],c.w,c.h);x.restore();return true;};
  const shadow=(X,Y,r)=>{x.save();x.globalAlpha=.42;x.fillStyle='#07050d';x.beginPath();x.ellipse(X,Y,r,2.6,0,0,7);x.fill();x.restore();};
  return {...B,title(w,W,H){const L=w.live.lines[w.live.line];if(L?.[0]!=='amber')return B.title(w,W,H);const f=G.text,k=L[0];L[0]='suck';G.text=(s,X,Y,z,o)=>s==='LORD SUCKULON'?f('AMBER',X,Y,z,{...o,col:'#ff9ad0'}):f(s,X,Y,z,o);try{B.title(w,W,H);}finally{G.text=f;L[0]=k;}},
   back(w,t){const q=w.rb;if(q){const edge=w.boss.x-52*w.boss.big;for(let j=0;j<15;j++){const X=q.m-196+j*25+((j*53)%13),n=1+(j*5)%14,al=.3*clamp((edge-X)/14,0,1);if(al>0)cellAt('crowd','p'+n,X,q.F-3,j%2?1:-1,.155,al);}shadow(q.amber.x,q.F,13);cellAt('crowd','amber',q.amber.x,q.F+1,1,.2);}
    B.back(w,t);if(q?.rings){x.save();x.globalCompositeOperation='lighter';for(const [X,u,k] of q.rings){const c=A.cell('white-ring','r'+(1+Math.min(3,Math.floor(u*4))));if(!c)continue;const z=.13*k*(.5+u);x.globalAlpha=1-u*.7;x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,X-c.foot[0]*z,q.F-(u<.5?c.foot[1]:176)*z+1,c.w*z,c.h*z);}x.restore();}
    if(q?.light>0){const X=q.white?.x??w.p.x,g=x.createLinearGradient(0,q.F-190,0,q.F);g.addColorStop(0,`rgba(205,220,255,${.34*q.light})`);g.addColorStop(1,`rgba(205,220,255,${.05*q.light})`);x.save();x.globalCompositeOperation='lighter';x.fillStyle=g;for(const k of [1,.72,.46]){x.beginPath();x.moveTo(X-16*k,q.F-200);x.lineTo(X+16*k,q.F-200);x.lineTo(X+40*k,q.F);x.lineTo(X-40*k,q.F);x.fill();}x.restore();}},
   front(w,t){B.front(w,t);const q=w.rb;if(!q)return;const p=w.p,b=w.boss,mx=b.x-38*b.big,my=b.y-25*b.big;
    if(q.white&&q.white.x>-900){const h=q.white,X=h.x;shadow(X,h.y,11);cellAt('white-move',h.pose,X,h.y,h.dir,.15);}
    if(q.sparks>0){x.save();x.globalCompositeOperation='lighter';for(let j=0;j<6;j++){const k=Math.floor(t*13+j*1.7);if((k*7+j*3)%6>=5*q.sparks)continue;const z=(15+24*q.sparks)*(1+((k*5+j)%3)*.3);A.mid(x,'white-spark',p.x+(j%2?1:-1)*(11+(9+30*q.sparks)*Math.abs(Math.sin(k*3.1+j))),p.y-18+Math.cos(k*2.3+j*2)*(12+18*q.sparks),z,{pose:'e'+(1+k%6)});}x.restore();}
    if(q.blow>0){/* the wind turns round: away from him */x.save();x.fillStyle='#dfe8ff';for(let j=0;j<40;j++){const v=(t*1.5+j*.1373)%1,a=(j*2.399)%6.283,d=18+190*v;x.globalAlpha=q.blow*.5*Math.min(1,v*5,(1-v)*4);x.fillRect(p.x+Math.cos(a)*d,p.y-16-Math.abs(Math.sin(a))*d*.5,(4+9*v)*Math.sign(Math.cos(a)||1),1.1);}x.restore();}
    if(q.pull>0){const k=.135,c=A.cell('maw-wind','w'+(1+Math.floor(t*10)%4));if(c){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.42*q.pull;x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,mx-c.foot[0]*k,my-c.foot[1]*k,c.w*k,c.h*k);x.restore();}
     // his colours come out of the others: everything they know about him
     if(!q.white){const col=['#2f7bff','#d98a3a','#e23a3a','#fff','#2f7bff','#7fd4ff'],SRC=[q.amber.x,q.m-84,q.amber.x,q.m-150,q.m-120,q.amber.x];x.save();for(let j=0;j<54;j++){const v=(t*.95+j*.1373)%1,e=v*v,sx=SRC[j%6]+Math.sin(j*12.9)*7,sy=q.F-8-((j*37)%28),X=sx+(mx-sx)*e,Y=sy+(my-sy)*e-Math.sin(v*3.1)*(10+8*Math.sin(j));x.globalAlpha=q.pull*Math.min(1,v*5,(1-v)*6);x.fillStyle=col[(j*5)%6];const z=2.4*(1-.45*e);x.fillRect(X,Y,z,z);}x.restore();}}}};};
 // ---- the order of it
 const D=(from)=>({n:0,from,to:[1.03,.45],ball:[.5,.5,.00001]});
 const L=voices.reduce((a,q)=>(a[q.id]=[q.who,q.mood,q.text,q.face],a),{});
 const own=t=>{for(const L2 of [...Object.values(ST.SCENES).flat().map(q=>q.lines||[]),...Object.values(ST.TALK)])for(const q of L2)if(q[2].startsWith(t))return [...q];throw Error('no line '+t);};
 const fl=(p,rise,s='heart')=>({p,cut:1,flash:'#fff',s,rise});
 ST.SCENES.rb=[
  {p:'home-2',song:'demo',rise:1,hold:{wait:.5,fade:1,dark:.3},lines:[own('Hey. It’s only the closet'),L.g0]},
  {live:'rbstep',song:'vile1',lines:[L.s1,['suck','evil','Look at you. Still shaking. Still afraid of me.'],['mylo','cold','Yes. I’m afraid.'],['mylo','cold','But I’m done running from it.'],L.s5]},
  {live:'rb1',lines:[L.h1]},
  {p:'home-1',mem:1,cut:1,song:'',flash:'#fff',s:'wind',drain:D([.4,.3]),lines:[own('Nothing gets past us')]},
  {live:'rb2',lines:[L.h2]},
  {p:'truckstop-after',mem:1,cut:1,flash:'#fff',s:'wind',drain:D([.44,.55]),lines:[own('It’s okay. That’s how I always')]},
  {live:'rb3',lines:[L.h3]},
  {p:'home-2',mem:1,cut:1,flash:'#fff',s:'wind',drain:D([.66,.45]),lines:[own('Hey. It’s only the closet'),L.g0]},
  {p:'gate-3',s:['flame','wind'],rise:1.4,hold:{wait:.7,fade:1.3,dark:.4},lines:[L.s6]},
  {live:'rbbot',lines:[own('Whose is he?'),L.s7,L.s8]},
  fl('fall-2',1),fl('fall-3',.9),fl('gate-1',.8),fl('pup-2',.62),fl('truckstop-after',.5),fl('home-1',.4),fl('home-2',.34),
  {live:'rbsnap',lines:[L.gb,L.s9]},
  {p:'last-2',cut:1,flash:'#fff',s:['bigboom','wind'],sh:2,hold:{wait:.5,fade:.5,dark:.25,song:1},lines:[L.n5]},
  {p:'gate-4',s:['thunder','bigboom'],flash:'#fff',cut:1,sh:5,hold:{wait:1.6,fade:1,dark:.3,song:1}},
  {live:'rbstand',lines:[L.w1,L.s10]},
  {p:'gate-5',rise:1.1,hold:{wait:2,fade:1,dark:.5},lines:[L.g1]}].map(q=>({bg:'bag',a:[],...q,...(q.lines?{lines:q.lines.filter(Boolean)}:{})}));
};
