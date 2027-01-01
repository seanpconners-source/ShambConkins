// runs in the page before the game starts: the new scene as extra shots, nothing of it is in the repo
window.__inject=(voices)=>{const M=ShambConkins.mod,EL=M('src/engines/mega/endLive.js'),LOOK=M('src/engines/mega/endLook.js'),ST=M('src/data/megaStory.js'),{keyOf}=M('src/data/megaVoice.js'),{CLIPS}=M('src/data/megaVoiceClips.js'),CS=M('src/engines/act/clips.js'),{ev,clamp}=M('src/engines/mega/sim.js');
 const E=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},IN=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u;},OUT=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return 1-(1-u)*(1-u);};const run=t=>'run'+(1+Math.floor(t/4)%4);
 // the draft voices
 const cs0=CS.clipStore;CS.clipStore=p=>{const C=cs0(p);if(p!=='mega-vo-')return C;return {...C,has:v=>C.has(v),get:(a,v,c)=>c.b64?(c.buf||(c.buf=a.decodeAudioData(Uint8Array.from(atob(c.b64),q=>q.charCodeAt(0)).buffer))):C.get(a,v,c)};};
 for(const q of voices){if(!q.b64)continue;const c=[q.id.length*7919+q.text.length,0,q.d];c.b64=q.b64;(CLIPS[q.who]||={})[keyOf(q.text)]=c;}
 // ---- the shots. m = the middle of the arena. Amber and KC behind him, the machine in front
 const AX=m=>m-58,KX=m=>m-84,PX=m=>m-20,BX=m=>m+66;
 const crowd=(w,m,F,gone,o={})=>{w.rb={m,F,amber:{x:AX(m),y:F,a:1},gone,white:null,pull:0,light:0,...o};const [kc]=w.pals;kc.a=1;kc.x=KX(m);kc.y=F;kc.dir=1;kc.pose='idle';kc.grey=1;w.hero=null;w.ember={a:0};w.grey=0;};
 EL.SHOT.rbstep={len:470,hold:[[60,1.15],[170,1.2],[226,1.5],[330,1.9]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F,0);const j=n%4<2?1:-1,X=PX(m);w.dark=.5;
  if(on(8))say(0);b.x=BX(m)+44-20*E(t,20,60);b.pose=t<60?(t%34<17?'laugh':'idle'):t<118?'move1':'idle';if(on(66))ev(w,'rev',b.x,F);
  // he gets up once more and steps between them
  p.dir=1;const X0=m-106;p.x=t<84?X0:X0+(X-X0)*E(t,84,122);p.force=t<66?'kneel':t<84?'idle':t<122?run(t):'growl';if(on(122)){ev(w,'thump',X,F);w.shake=8;}if(t>122)p.x+=.3*j;
  if(on(134))say(1);if(on(180)||on(204))ev(w,'beat',X,F);if(on(196))say(2);if(on(262))say(3);if(t>340&&on(352)){b.pose='inhale';}
  if(t>=352){b.pose='inhale';b.big=1+.3*E(t,352,420);w.rb.pull=E(t,360,420);if(on(353)){ev(w,'maw',b.x,F);w.shake=14;}if(on(384))ev(w,'inhale',b.x,F);if(n%5===0)w.shake=Math.max(w.shake,4);}
  w.white=IN(t,452,470)*.0;
  w.cine=t<66?{x:m-12,y:F-38,k:1.02,span:252,bars:1,cut:t<2}:t<134?{x:m-30,y:F-30,k:1.5,span:170,bars:1,cut:on(66)}:t<190?{x:b.x-16,y:F-44,k:2,span:104,bars:1,cut:on(134)}:t<340?{x:X-4-6*E(t,262,330),y:F-25,k:2.5-.35*E(t,262,330),span:82+22*E(t,262,330),bars:1,cut:on(190)}:{x:m-4,y:F-38,k:1.2,span:214,bars:1,cut:on(340)};}};
 // he holds. What is taken goes through the white flash into the picture that follows
 const held=(i,len,at1)=>({len,hold:[[at1,i>2?1.35:1.1]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F,0);const j=n%4<2?1:-1,X=PX(m)+i*3.2,u=t/len;w.dark=.5+.08*i;b.x=BX(m)-i*2;b.pose='inhale';b.big=1.3+.05*i;w.rb.pull=1;w.rb.gone=Math.min(1,i*.24+.2*E(t,at1,len));
  p.dir=1;p.x=X+2.6*E(t,at1,len)+.55*j;p.force=i<2?'growl':i<3?(t<at1?'growl':'hurt'):'kneel';p.y=F;
  if(on(3)){ev(w,'inhale',b.x,F);w.shake=8;}if(on(14))say(0);if(n%7===0){ev(w,'scrape',X+4,F);w.shake=Math.max(w.shake,3+i*.8);}for(let q=30;q<len;q+=Math.round(34-i*2))if(on(q))ev(w,'beat',X,F);if(on(at1+6)){ev(w,'maw',b.x,F);w.shake=16;}
  w.white=IN(t,len-12,len);const z=i%2;
  w.cine=i===0?{x:m+4,y:F-34,k:1.45-.0*u,span:172,bars:1,cut:t<2}:{x:X+(z?6:12),y:F-24,k:2.05+.18*i+.25*u,span:110-10*i-10*u,bars:1,cut:t<2};}});
 EL.SHOT.rb1=held(0,128,104);EL.SHOT.rb2=held(1,112,90);EL.SHOT.rb3=held(2,104,82);EL.SHOT.rb4=held(3,118,92);
 // nothing left: the wind stops, there is nothing more to take
 EL.SHOT.rbempty={len:300,hold:[[214,1.5]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F,1);const X=PX(m)+12;w.dark=.72+.1*E(t,40,160);b.x=BX(m)-8+30*E(t,120,190);b.big=1.5-.5*E(t,30,90);b.pose=t<70?'inhale':t<214?'idle':(t%36<18?'laugh':'idle');w.rb.pull=1-E(t,10,60);
  p.k=.001;p.x=X;p.force='idle';w.rb.gone=0;w.rb.white={pose:t<46?'idle1':t<62?'slam':'spent',x:X,y:F,dir:1,dim:.45*E(t,60,150)};if(on(5)){w.shake=6;}if(on(48)){ev(w,'thud2',X,F);w.shake=4;}if(on(24))ev(w,'silence',X,F);if(on(96)||on(150))ev(w,'beat',X,F);if(on(120))ev(w,'back',b.x,F);
  if(on(128))say(0);w.white=1-OUT(t,0,14);w.black=E(t,262,298);
  w.cine=t<112?{x:X+2,y:F-20,k:2.5,span:84,bars:1,cut:t<2}:{x:m+2,y:F-40-10*E(t,112,290),k:1.25-.2*E(t,112,290),span:206+40*E(t,112,290),bars:1,cut:on(112)};}};
 // he doesn't know who she is. He stands there anyway
 EL.SHOT.rbstand={len:520,hold:[[112,1.1],[178,1.5],[268,1.5],[332,1.9],[470,2.6]],at(w,t,{b,p,m,F,n,on,say}){crowd(w,m,F,0);const a=AX(m),X=m-26;w.dark=.58;p.k=.001;p.x=X;p.force='idle';const A0=m-108;
  // the machine rolls up to her
  b.x=t<150?m+96-74*E(t,6,92):m+22+34*OUT(t,150,186)+(t>380?10*E(t,380,440):0);b.pose=t<92?(t%10<5?'move1':'move2'):t<150?'inhale':t<176?'hurt':t<380?'idle':'hurt';b.big=1+.18*E(t,92,140)-.18*E(t,150,160);if(on(8))ev(w,'rev',b.x,F);if(on(92)){ev(w,'growl2',b.x,F);}if(t<92&&n%8===0)w.shake=Math.max(w.shake,3);
  w.rb.pull=.6*E(t,96,130)*(1-E(t,146,156));
  // and there he is
  const on2=t>=118;w.rb.white={pose:t<118?'walk'+(1+Math.floor(t/9)%4):'idle'+(1+Math.floor(t/26)%2),x:t<62?-999:A0+(X-A0)*E(t,62,118),y:F,dir:1,dim:0};if(on(70)||on(88)||on(106))ev(w,'step2',w.rb.white.x,F);if(on(118)){ev(w,'plant2',X,F);w.shake=12;}
  if(on(150)){say(0);}if(on(226))say(1);if(on(292))say(2);if(on(352))say(3);if(on(420)||on(450))ev(w,'beat',X,F);if(t>300&&n%3===0)ev(w,'lift',X+(w.rand()-.5)*90,F);w.rb.light=E(t,118,200)*.5+.5*E(t,300,470);
  w.black=E(t,496,519);
  w.cine=t<118?{x:a+34,y:F-36,k:1.35,span:190,bars:1,cut:t<2}:t<214?{x:X+3,y:F-30,k:2.15,span:98,bars:1,cut:on(118)}:t<280?{x:b.x-14,y:F-42,k:1.95,span:108,bars:1,cut:on(214)}:t<344?{x:X+2,y:F-30,k:2.9,span:72,bars:1,cut:on(280)}:t<410?{x:m,y:F-36,k:1.4,span:182,bars:1,cut:on(344)}:{x:X+2,y:F-30,k:2+.9*E(t,410,500),span:104-32*E(t,410,500),bars:1,cut:on(410)};}};
 // ---- how it looks
 const mk=LOOK.makeEndLook;LOOK.makeEndLook=(G,A,env)=>{if(window.__film){const b0=G.btn;G.btn=function(o,...r){return o?.id==='talkskip'?undefined:b0.call(this,o,...r);};}const B=mk(G,A,env),{x}=G,SK=.195,GR=new Map();
  const cellAt=(n,pose,X,Y,dir,k,al=1,grey=false)=>{const c=A.cell(n,pose);if(!c)return false;let im=c.im,sx=c.sx,sy=c.sy,sw=c.sw,sh=c.sh;if(grey){const id=n+pose;let o=GR.get(id);if(!o){o=document.createElement('canvas');o.width=Math.round(c.sw);o.height=Math.round(c.sh);const g=o.getContext('2d'),put=()=>g.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,0,0,o.width,o.height);put();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,o.width,o.height);g.globalCompositeOperation='destination-in';put();GR.set(id,o);}im=o;sx=sy=0;sw=o.width;sh=o.height;}
   x.save();x.globalAlpha*=al;x.translate(X,Y);x.scale(dir*k,k);x.imageSmoothingEnabled=false;x.drawImage(im,sx,sy,sw,sh,-c.foot[0],-c.foot[1],c.w,c.h);x.restore();return true;};
  const shadow=(X,Y,r)=>{x.save();x.globalAlpha=.42;x.fillStyle='#07050d';x.beginPath();x.ellipse(X,Y,r,2.6,0,0,7);x.fill();x.restore();};
  return {...B,
   back(w,t){const q=w.rb;if(q){const edge=w.boss.x-52*w.boss.big;for(let j=0;j<15;j++){const X=q.m-196+j*25+((j*53)%13),n=1+(j*5)%14,al=.3*clamp((edge-X)/14,0,1);if(al>0)cellAt('crowd','p'+n,X,q.F-3,j%2?1:-1,.155,al);}}
    if(q?.light>0){const X=q.white?.x??w.p.x,g=x.createLinearGradient(0,q.F-190,0,q.F);g.addColorStop(0,`rgba(205,220,255,${.34*q.light})`);g.addColorStop(1,`rgba(205,220,255,${.05*q.light})`);x.save();x.globalCompositeOperation='lighter';x.fillStyle=g;for(const k of [1,.72,.46]){x.beginPath();x.moveTo(X-16*k,q.F-200);x.lineTo(X+16*k,q.F-200);x.lineTo(X+40*k,q.F);x.lineTo(X-40*k,q.F);x.fill();}x.restore();}
    B.back(w,t);if(q){shadow(q.amber.x,q.F,13);cellAt('crowd','amber',q.amber.x,q.F+1,1,.2);}},
   front(w,t){B.front(w,t);const q=w.rb;if(!q)return;const p=w.p,b=w.boss,mx=b.x-38*b.big,my=b.y-25*b.big;
    if(q.gone>0&&!q.white){const f=p.force,n=f==='growl'?'growl'+(1+Math.floor(t*5)%2):f,s=f==='growl'||f==='kneel'?'hero-end':'hero-p1';cellAt(s,n,p.x+(f==='kneel'?Math.sin(t*60)*.5:0),p.y,p.dir,SK,q.gone,true);}
    if(q.white&&q.white.x>-900){const h=q.white,X=h.x;shadow(X,h.y,11);cellAt('white-move',h.pose,X,h.y,h.dir,.15);if(h.dim>0){x.save();x.globalAlpha=h.dim;cellAt('white-move',h.pose,X,h.y,h.dir,.15,1,true);x.restore();}}
    if(q.pull>0){const k=.135,c=A.cell('maw-wind','w'+(1+Math.floor(t*10)%4));if(c){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.42*q.pull;x.drawImage(c.im,c.sx,c.sy,c.sw,c.sh,mx-c.foot[0]*k,my-c.foot[1]*k,c.w*k,c.h*k);x.restore();}
     if(!q.white){const col=['#2f7bff','#1a1420','#e23a3a','#fff','#d98a3a','#7fd4ff'];x.save();for(let j=0;j<34;j++){const v=(t*1.25+j*.1373)%1,e=v*v,sx=p.x+Math.sin(j*12.9)*11,sy=p.y-4-((j*37)%28),X=sx+(mx-sx)*e,Y=sy+(my-sy)*e-Math.sin(v*3.1)*6*Math.sin(j);x.globalAlpha=q.pull*Math.min(1,v*5,(1-v)*6);x.fillStyle=j%6<3&&q.gone>.6?'#b8b4c4':col[j%6];const z=2.1*(1-.5*e);x.fillRect(X,Y,z,z);}x.restore();}}}};};
 // ---- the order of it
 const D=(from)=>({n:0,from,to:[1.03,.45],ball:[.5,.5,.00001]});
 const L=voices.reduce((a,q)=>(a[q.id]=[q.who,q.mood,q.text,q.face],a),{});
 const own=t=>{for(const L2 of [...Object.values(ST.SCENES).flat().map(q=>q.lines||[]),...Object.values(ST.TALK)])for(const q of L2)if(q[2].startsWith(t))return [...q];throw Error('no line '+t);};
 ST.SCENES.rb=[
  {live:'rbstep',lines:[L.s1,['suck','evil','Look at you. Still shaking. Still afraid of me.'],['mylo','cold','Yes. I’m afraid.'],['mylo','cold','But I’m done running from it.']]},
  {live:'rb1',lines:[L.m1]},
  {p:'home-1',mem:1,cut:1,song:'',flash:'#fff',s:'wind',drain:D([.4,.3]),lines:[own('Nothing gets past us')]},
  {live:'rb2',lines:[L.m2]},
  {p:'truckstop-after',mem:1,cut:1,flash:'#fff',s:'wind',drain:D([.44,.55]),lines:[own('It’s okay. That’s how I always')]},
  {live:'rb3',lines:[L.m3]},
  {p:'pup-2',mem:1,cut:1,flash:'#fff',s:'wind',drain:D([.53,.45]),lines:[own('You were six months old')]},
  {live:'rb4',lines:[L.m4]},
  {p:'home-2',mem:1,cut:1,flash:'#fff',s:'wind',drain:D([.66,.45]),lines:[own('Hey. It’s only the closet')]},
  {live:'rbempty',lines:[L.s2]},
  {p:'last-2',bg:'bag',s:'wind',rise:3,hold:{wait:.9,fade:1.4,dark:.5},a:[],lines:[L.n1,L.n2,L.n3].filter(q=>!window.__have||window.__have.has(q[2]))},
  {live:'rbstand',lines:[L.m5,L.s3,L.m6,L.s4]},
  {p:'gate-5',bg:'bag',rise:1.1,hold:{wait:1.5,fade:.8,dark:.25},a:[],lines:[['mylo','cold','A good boy.']]},
  {p:'gate-4',bg:'bag',s:['thunder','bigboom'],flash:'#fff',cut:1,sh:1,hold:{wait:1.6,fade:1.6,dark:.6},a:[],lines:[L.n4].filter(q=>!window.__have||window.__have.has(q[2]))}].map(q=>({...q,lines:q.lines?.filter(Boolean)}));
};
