// THE FIGHTER's rules (Street Fighter feel, Mortal Kombat manners): six styles, chains, launchers and juggles, high / low / overhead, blocks with chip
// damage, throws, breakers, supers and finishers. Pure and deterministic (60 ticks a second), runs inside act/rollback.js. Metres; x right, y up.
const {rnd}=require('src/engines/act/rollback.js');
const B={P:1,K:2,B:4,S:8},clamp=(v,a,b)=>v<a?a:v>b?b:v,EDGE=6.4,GRAV=.0112,BAR=100;
// s startup, a active, r recovery (ticks), d damage, x reach [from,to], h height [from,to], g guard: m any, l low, o overhead, u can't be blocked;
// st hit stun, kb push back per tick, up = launch speed, kd = knocks down, v = own speed while it comes out, n = what it chains into
const M={
 p1:{s:4,a:3,r:8,d:4,x:[.2,1.02],h:[1.2,1.65],g:'m',st:18,kb:.022,hi:1,n:{P:'p2',K:'k1'}},p2:{s:5,a:3,r:10,d:5,x:[.2,1.08],h:[1.05,1.65],g:'m',st:21,kb:.024,v:.018,n:{P:'p3',K:'k2'}},p3:{s:8,a:4,r:18,d:9,x:[.2,1.1],h:[.9,1.75],g:'m',st:24,kb:.05,v:.022,stag:1},
 up:{s:7,a:6,r:24,d:12,x:[.1,.98],h:[.5,2.3],g:'m',st:30,kb:.018,up:.232,big:1},fp:{s:15,a:4,r:16,d:12,x:[.2,1.22],h:[.6,1.9],g:'o',st:28,kb:.05,v:.03,stag:1,big:1},
 k1:{s:7,a:4,r:12,d:7,x:[.2,1.24],h:[.75,1.3],g:'m',st:21,kb:.03,n:{K:'k2'}},k2:{s:9,a:4,r:18,d:10,x:[.2,1.32],h:[1.1,1.75],g:'m',st:26,kb:.066,hi:1,v:.014},ck:{s:5,a:3,r:10,d:5,x:[.2,1.12],h:[0,.5],g:'l',st:18,kb:.02,low:1,n:{K:'bk'}},
 bk:{s:9,a:4,r:21,d:8,x:[.2,1.36],h:[0,.42],g:'l',st:0,kb:.02,kd:1,low:1},fk:{s:11,a:4,r:17,d:11,x:[.2,1.42],h:[.7,1.4],g:'m',st:28,kb:.105,v:.02,big:1},
 jp:{s:4,a:14,r:4,d:7,x:[-.1,.95],h:[-.2,1.3],g:'o',st:20,kb:.028,air:1},jk:{s:5,a:16,r:4,d:9,x:[-.1,1.12],h:[-.35,1],g:'o',st:22,kb:.034,air:1},
 th:{s:5,a:2,r:22,d:15,x:[0,.92],h:[.4,1.6],g:'u',grab:'throw'}};
// the styles: how they move, and what S does with nothing / forward / down / back, plus the super
const TYPES=[
 {id:'ninja',name:'NINJA',line:'Fast hands, a chain with a hook on it, and never where you hit.',spd:1.14,jmp:1.05,dmg:.98,hp:1.02,S:[{n:'HOOK AND CHAIN',k:'proj',p:'hook',s:14,r:26,d:7,v:.24,y:1.25,life:20},{n:'SHADOW DASH',k:'rush',s:7,a:14,r:15,d:10,v:.125,h:[.5,1.6],x:[0,.8],st:26,kb:.05},{n:'RISING CRESCENT',k:'rise',s:4,a:16,r:24,d:13,v:.02,vy:.205,h:[.3,2.1],x:[-.1,.95],up:.2,inv:9},{n:'SMOKE STEP',k:'tele',s:10,r:9}],sup:{n:'HUNDRED SHADOWS',hits:12,d:3.1}},
 {id:'brawler',name:'BRAWLER',line:'Learned it in a car park. Hits like one, too.',spd:1,jmp:1,dmg:.82,hp:1,S:[{n:'LAST ORDERS',k:'proj',p:'bottle',s:13,r:20,d:10,v:.12,vy:.09,y:1.6,g:.0062,life:80},{n:'SHOULDER BARGE',k:'rush',s:10,a:16,r:18,d:13,v:.105,h:[.5,1.5],x:[0,.75],st:0,kb:.09,kd:1,arm:1},{n:'CHIN CHECK',k:'rise',s:4,a:14,r:27,d:16,v:.03,vy:.2,h:[.4,2.2],x:[0,.9],up:.24,inv:10},{n:'LIVERPOOL KISS',k:'rush',s:6,a:5,r:16,d:12,v:.05,h:[1.1,1.8],x:[0,.85],st:36,kb:.03,stag:1,g:'o'}],sup:{n:'CLOSING TIME',hits:10,d:3.8}},
 {id:'grappler',name:'GRAPPLER',line:'Get close. That is the whole plan, and it works.',spd:.86,jmp:.9,dmg:.92,hp:1.12,S:[{n:'SEISMIC STOMP',k:'proj',p:'quake',s:17,r:20,d:9,v:.1,y:.12,life:60,low:1,kd:1},{n:'CLOTHESLINE',k:'rush',s:9,a:22,r:18,d:13,v:.075,h:[.95,1.8],x:[-.6,.9],st:0,kb:.05,kd:1,arm:1},{n:'SKY HOOK',k:'grab',s:5,a:9,r:26,d:18,x:[0,1.1],h:[.8,2.7],airOnly:1},{n:'PILEDRIVER',k:'grab',s:7,a:4,r:30,d:24,x:[0,1.12],h:[.2,1.7]}],sup:{n:'THE BIG FINISH',hits:4,d:11}},
 {id:'kicker',name:'KICKER',line:'Hands are for wrapping. Everything else is legs.',spd:1.16,jmp:1.12,dmg:.87,hp:1.03,S:[{n:'FIREBALL',k:'proj',p:'fire',s:12,r:20,d:9,v:.115,y:1.15,life:110},{n:'FLYING KNEE',k:'rush',s:6,a:15,r:15,d:11,v:.115,vy:.06,h:[.6,1.7],x:[0,.9],st:26,kb:.05},{n:'FLASH KICK',k:'rise',s:3,a:15,r:26,d:15,v:0,vy:.195,h:[.3,2.4],x:[-.3,1],up:.21,inv:11},{n:'HUNDRED KICKS',k:'multi',s:6,a:30,r:16,d:2.6,every:5,h:[.6,1.7],x:[.1,1.3],st:14,kb:.02,v:.012}],sup:{n:'TORNADO',hits:14,d:2.8}},
 {id:'heavy',name:'HEAVY',line:'Brought a flamethrower to a fist fight. No regrets.',spd:.84,jmp:.88,dmg:.86,hp:1.08,S:[{n:'GRENADE',k:'proj',p:'nade',s:16,r:22,d:13,v:.085,vy:.12,y:1.5,g:.0066,life:70,kd:1,boom:1},{n:'WRECKING BALL',k:'rush',s:13,a:24,r:22,d:15,v:.085,h:[.2,1.7],x:[-.2,.8],st:0,kb:.09,kd:1,arm:2},{n:'EARTHSHAKER',k:'slam',s:18,a:4,r:24,d:12,x:[-1.7,1.7],h:[0,.4],g:'l',kd:1,low:1},{n:'FLAMETHROWER',k:'multi',s:12,a:34,r:18,d:2.4,every:6,h:[.7,1.6],x:[.3,2.1],st:14,kb:.03,fire:1}],sup:{n:'DANGER CLOSE',hits:7,d:6}},
 {id:'mystic',name:'MYSTIC',line:'Ancient arts. Modern grudges.',spd:1.02,jmp:1.02,dmg:1.06,hp:1.1,S:[{n:'SEEKER ORB',k:'proj',p:'orb',s:14,r:20,d:8,v:.062,y:1.35,home:.0026,life:150},{n:'PHASE THROUGH',k:'rush',s:8,a:18,r:12,d:9,v:.13,h:[.3,1.7],x:[-.4,.7],st:24,kb:.02,ghost:1},{n:'THUNDERBOLT',k:'pillar',s:22,a:6,r:18,d:13,h:[0,5],w:.55,up:.17},{n:'ICE AGE',k:'proj',p:'ice',s:15,r:26,d:4,v:.1,y:1.1,life:75,frz:78}],sup:{n:'WRATH OF THE SKY',hits:9,d:4.2}}];
const other=i=>1-i;
function fighter(o,i){const T=TYPES[o.type];return {ty:o.type,x:i?1.6:-1.6,y:0,vx:0,vy:0,f:i?-1:1,hp:100,mt:0,st:'idle',t:0,mv:'',q:0,hit:0,hits:0,stun:0,dz:0,inv:0,jg:0,cmb:0,cd:0,cdmg:0,pb:0,bf:0,bt:0,frz:0,arm:0,aid:0,cr:0,bl:0,red:100,wins:0,tl:0,dash:0,lx:0,lt:0,hk:(o.hp||1)*T.hp,dk:(o.dmg||1)*T.dmg,n:0,sup:0};}
function init(seed,o){return {rng:seed|0,o,f:[fighter(o.p[0],0),fighter(o.p[1],1)],pr:[],ph:'intro',pt:0,round:1,tm:(o.time||75)*60,hs:0,slow:0,need:o.need||2,fin:-1,win:-1,over:false,ev:[],pid:1,sc:0};}
function reset(st){st.f.forEach((f,i)=>{const k=fighter(st.o.p[i],i);k.wins=f.wins;k.mt=f.mt;st.f[i]=k;});st.pr=[];st.ph='intro';st.pt=0;st.tm=(st.o.time||75)*60;st.hs=0;st.slow=0;}
const set=(f,s,mv='')=>{f.st=s;f.t=0;f.mv=mv;f.hit=0;f.hits=0;f.aid++;};
const move=f=>f.mv[0]==='S'?TYPES[f.ty].S[+f.mv[1]]:M[f.mv];
const busy=f=>!(f.st==='idle'||f.st==='walk'||f.st==='crouch'||f.st==='block');
const hurtH=f=>f.st==='down'||f.st==='rise'?0:f.cr&&f.y<=0&&!/hurt|launch/.test(f.st)?1.12:f.y>0?1.45:1.76;
function say(st,...a){st.ev.push(a);}
function gain(f,v){f.mt=clamp(f.mt+v,0,BAR*3);}
// somebody is hit: a = attacker index, m = the move, q = where
function strike(st,a,m,{proj=false,x=null,y=1.2}={}){const A=st.f[a],D=st.f[other(a)],T=TYPES[A.ty];if(D.inv>0||D.st==='down'||D.st==='rise'||D.st==='ko'||D.st==='held')return 0;if(st.ph==='finish'){if(D.st==='wob'){set(D,'ko');D.vy=.1;D.vx=A.f*.03;D.y=.02;st.win=a;st.ph='ko';st.pt=0;say(st,'hit',D.x,1.2,20,'big',other(a),0);say(st,'ko',other(a));}return 1;}if(st.ph!=='fight')return 0;const px=x??(A.x+D.x)/2+A.f*.1,g=m.g||'m';
 const low=g==='l'||m.low,can=D.bl&&D.y<=0&&(D.st==='block'||D.st==='bstun')&&g!=='u'&&(low?D.cr:g==='o'?!D.cr:true)&&!(m.behind);
 if(can){const chip=Math.max(0,Math.round(m.d*A.dk*(m.k?.16:.05)*10)/10);D.hp=Math.max(.5,D.hp-chip/D.hk);D.stun=Math.max(8,Math.round((m.st||18)*.55)+(st.od===a?1:0));set(D,'bstun');D.vx=A.f*(m.kb||.03)*.9;if(!proj&&A.y<=0)A.vx-=A.f*.022;st.hs=4;gain(A,m.d*.5);gain(D,m.d*.6);say(st,'block',px,y,other(a));return 2;}
 if(D.arm>0&&!m.k?.startsWith?.('grab')&&g!=='u'){D.arm--;D.hp=Math.max(.5,D.hp-m.d*.5*A.dk/D.hk);st.hs=5;say(st,'armor',px,y);return 3;}
 const inAir=D.y>0||D.st==='launch',cont=D.stun>0||inAir&&D.st==='launch'||D.frz>0,n=cont?A.cmb+1:1;A.cmb=n;const sc=Math.max(.32,Math.pow(.89,Math.max(0,n-1))),cr=busy(D)&&D.st==='mv'&&!cont?1.2:1,dm=m.d*A.dk*sc*cr/D.hk;D.hp-=dm;A.cdmg=(cont?A.cdmg:0)+dm;D.dz+=m.d*1.15;D.bl=0;gain(A,m.d*.95);gain(D,m.d*.7);A.sc=(A.sc||0)+Math.round(m.d*10);if(D.frz>0){D.frz=0;say(st,'shatter',D.x,1.1);}
 const big=m.big||m.kd||m.up||m.d>=11;st.hs=m.k==='multi'?2:big?9:6;say(st,'hit',px,y,Math.round(dm*10)/10,big?'big':m.fire?'fire':proj?'proj':'hit',other(a),cr>1?1:0);if(n>1)say(st,'combo',a,n,Math.round(A.cdmg));
 if(m.frz){D.frz=m.frz;set(D,'froz');D.vx=0;if(D.y>0){D.vy=0;}say(st,'freeze',D.x);}
 else if(m.up||inAir||m.kd&&!m.low){D.jg=inAir?D.jg+1:0;const u=(m.up||.15)-Math.min(.09,D.jg*.018);set(D,'launch');D.vy=Math.max(.07,u);D.y=Math.max(D.y,.05);D.vx=A.f*(m.up?.026:Math.max(.045,m.kb||.04));}
 else if(m.kd){set(D,'launch');D.vy=.085;D.y=.03;D.vx=A.f*.035;}else{D.stun=(m.st||18)+(m.stag?6:0)+(st.od===a?1:0);// the one who runs second still ticks once more

  set(D,'hurt',y>1.25?'hi':'lo');D.cr=0;D.vx=A.f*(m.kb||.03);}
 if(D.hp<=0)kill(st,other(a));else if(D.dz>=72){D.dz=0;D.dzq=1;}return 1;}
function kill(st,d){const D=st.f[d],A=st.f[other(d)];D.hp=0;A.wins++;const last=A.wins>=st.need;if(last&&!st.o.nofinish){st.ph='finish';st.pt=0;set(D,'wob');D.y=0;D.vx=D.vy=0;D.stun=0;set(A,'idle');A.y=Math.max(0,A.y);say(st,'finish',other(d));st.hs=14;}else{if(D.st!=='launch'){set(D,'ko');D.vy=.1;D.y=.02;D.vx=A.f*.04;}else D.st='ko';st.ph='ko';st.pt=0;st.win=other(d);st.hs=16;st.slow=50;say(st,'ko',d);}}
function shoot(st,i,m){const f=st.f[i];st.pr.push({id:st.pid++,o:i,p:m.p,x:f.x+f.f*.55,y:f.y+(m.y||1.2),vx:f.f*m.v,vy:m.vy||0,g:m.g&&typeof m.g==='number'?m.g:0,t:0,life:m.life||60,m:+f.mv[1],home:m.home||0});say(st,'shoot',f.x,m.p,i);}
function grabbed(st,i,m,kind){const A=st.f[i],D=st.f[other(i)];set(A,'hold',kind);A.dgr=m.d;set(D,'held',kind);D.y=0;D.vx=D.vy=0;D.cr=0;D.bl=0;D.stun=0;D.frz=0;A.y=0;A.vx=A.vy=0;st.hs=6;say(st,'grab',(A.x+D.x)/2,1.2,i,kind);}
const HOLD={throw:[34,20],piledriver:[78,58],skyhook:[62,44]};
function start(st,i,mv){const f=st.f[i],m=mv[0]==='S'?TYPES[f.ty].S[+mv[1]]:M[mv];set(f,'mv',mv);f.arm=m.arm||0;if(m.inv)f.inv=m.inv+m.s;f.cr=mv==='ck'||mv==='bk'?1:0;f.bl=0;say(st,mv[0]==='S'?'special':'swing',i,mv,m.n||'');}
function sup(st,i){const f=st.f[i];f.mt=0;set(f,'super');f.inv=70;f.cr=0;f.sup=0;st.hs=26;say(st,'super',i,TYPES[f.ty].sup.n);}
function act(st,i,I){const f=st.f[i],o=st.f[other(i)],b=I.b|0,pr=b&~f.pb;f.pb=b;const fw=I.x*f.f>.4,bw=I.x*f.f<-.4,dn=I.y>.5,upw=I.y<-.55;
 // remember a press for a moment, so mashing feels right
 if(pr&(B.P|B.K|B.S)){f.bf=pr;f.bt=9;f.bd=(fw?1:0)|(bw?2:0)|(dn?4:0)|(upw?8:0)|(b&B.B?16:0);}else if(f.bt>0)f.bt--;const P=f.bt>0&&f.bf&B.P,K=f.bt>0&&f.bf&B.K,S=f.bt>0&&f.bf&B.S,q=f.bd||0,used=()=>{f.bt=0;};
 // out of a combo: block + special with a full bar
 if((f.st==='hurt'||f.st==='launch'&&f.y>0)&&S&&(q&16||b&B.B)&&f.mt>=BAR&&st.ph==='fight'&&f.t>3){f.mt-=BAR;used();set(f,'brk');f.inv=26;f.vy=0;f.vx=0;f.stun=0;o.cmb=0;if(Math.abs(o.x-f.x)<2.6){set(o,'launch');o.vy=.1;o.y=.03;o.vx=-o.f*.075;}st.hs=12;say(st,'breaker',f.x,i);return;}
 if(f.st==='mv'){const m=move(f),T=TYPES[f.ty];// chains on contact, normals into specials
  if(f.hit&&f.t<m.s+m.a+10&&!m.k&&!m.air){if(S&&!(q&16)){used();start(st,i,'S'+(q&4?2:q&1?1:q&2?3:0));f.hit=0;return;}if(S&&f.mt>=BAR*3){used();sup(st,i);return;}const nx=m.n&&(P&&m.n.P||K&&m.n.K);if(nx&&f.t>=m.s+m.a-1){used();start(st,i,nx);return;}if(f.mv==='up'&&f.hit===1&&upw&&f.t>m.s+6){set(f,'jump');f.vy=.21;f.vx=f.f*.05;f.y=.02;say(st,'jump',i);}}
  void T;return;}
 if(f.st==='jump'){if(!f.hits&&f.t>2){if(P){used();f.hits=1;f.mv='jp';f.aid++;f.t2=0;say(st,'swing',i,'jp');}else if(K){used();f.hits=1;f.mv='jk';f.aid++;f.t2=0;say(st,'swing',i,'jk');}}return;}
 if(busy(f)||f.y>0)return;f.bl=b&B.B&&!0?1:0;f.cr=dn?1:0;
 if(f.f*(o.x-f.x)<-.05){f.f=o.x>f.x?1:-1;}
 if(st.ph==='finish'&&st.f[other(i)].st==='wob'&&S&&Math.abs(o.x-f.x)<2.4){used();st.ph='fatal';st.pt=0;st.fin=q&4||q&2?1:0;st.win=i;set(f,'fatal');set(o,'fatal2');f.f=o.x>f.x?1:-1;o.f=-f.f;say(st,'fatal',i,f.ty,st.fin);return;}
 if(S&&(q&16||f.bl)&&f.mt>=BAR*3){used();sup(st,i);return;}if(P&&(q&16||f.bl)){used();start(st,i,'th');return;}
 if(S&&!f.cd){used();start(st,i,'S'+(q&4?2:q&1?1:q&2?3:0));return;}if(P){used();start(st,i,q&4?'up':q&1?'fp':'p1');return;}if(K){used();start(st,i,q&4?'ck':q&2?'bk':q&1?'fk':'k1');return;}
 if(f.bl){if(f.st!=='block')set(f,'block');f.vx*=.7;return;}
 // jump, dash (tap tap), walk, crouch
 if(upw){set(f,'jump');f.vy=.2*TYPES[f.ty].jmp;f.y=.01;f.vx=(fw?1:bw?-1:0)*f.f*.054;f.cr=0;say(st,'jump',i);return;}
 const dir=fw?1:bw?-1:0;if(dir&&!f.lx){if(f.lt>0&&f.ld===dir){f.lt=0;set(f,'dash',dir>0?'f':'b');f.vx=f.f*dir*.13;if(dir<0)f.inv=7;say(st,'dash',i);f.lx=dir;return;}f.ld=dir;f.lt=13;}f.lx=dir;if(f.lt>0)f.lt--;
 const sp=.043*TYPES[f.ty].spd;if(dn){if(f.st!=='crouch')set(f,'crouch');f.vx=0;}else if(dir){if(f.st!=='walk'||f.mv!==(dir>0?'f':'b'))set(f,'walk',dir>0?'f':'b');f.vx=f.f*dir*sp*(dir<0?.8:1);}else{if(f.st!=='idle')set(f,'idle');f.vx=0;}}
const near=(A,D,x,h)=>{const a=A.x+A.f*x[0],b=A.x+A.f*x[1],lo=Math.min(a,b),hi=Math.max(a,b),H=hurtH(D);return H>0&&D.x+.3>lo&&D.x-.3<hi&&A.y+h[1]>D.y&&A.y+h[0]<D.y+H;};
function run(st,i){const f=st.f[i],o=st.f[other(i)];f.t++;if(f.inv>0)f.inv--;if(f.cd>0)f.cd--;f.dz=Math.max(0,f.dz-.11);if(f.red>f.hp&&!f.stun)f.red=Math.max(f.hp,f.red-.6);if(f.red<f.hp)f.red=f.hp;
 if(f.st==='mv'){const m=move(f),k=m.k,t=f.t;
  if(!k){if(m.v&&t<=m.s+m.a)f.vx=f.f*m.v;else f.vx*=.75;if(t>=m.s&&t<m.s+m.a&&!f.hit&&near(f,o,m.x,m.h)){if(m.grab){if(o.y<=0&&!/hurt|bstun|launch|down|rise|froz/.test(o.st)&&!o.inv){f.hit=1;grabbed(st,i,m,'throw');return;}}else{const r=strike(st,i,m,{y:(m.h[0]+m.h[1])/2});if(r)f.hit=r;}}if(t>=m.s+m.a+m.r)set(f,'idle');}
  else if(k==='proj'){f.vx*=.7;if(t===m.s&&st.pr.filter(p=>p.o===i).length<2)shoot(st,i,m);if(t>=m.s+m.r){set(f,'idle');f.cd=10;}}
  else if(k==='rush'){if(t<m.s)f.vx*=.6;else if(t<m.s+m.a){f.vx=f.f*m.v*(f.hit?.35:1);if(m.vy&&t===m.s){f.vy=m.vy*1.6;f.y=.02;}if(m.ghost)f.inv=Math.max(f.inv,2);if(!f.hit&&near(f,o,m.x,m.h)){const r=strike(st,i,m,{y:(m.h[0]+m.h[1])/2});if(r)f.hit=r;}}else f.vx*=.8;if(t>=m.s+m.a+m.r&&f.y<=0){set(f,'idle');f.cd=8;}}
  else if(k==='rise'){if(t===m.s){f.vy=m.vy;f.y=.02;f.vx=f.f*m.v;}if(t>=m.s&&t<m.s+m.a&&!f.hit&&near(f,o,m.x,m.h)){const r=strike(st,i,m,{y:1.5+f.y});if(r)f.hit=r;}if(t>m.s+4&&f.y<=0&&t>=m.s+m.a+m.r){set(f,'idle');f.cd=10;}}
  else if(k==='tele'){f.vx=0;f.inv=Math.max(f.inv,t<m.s+4?2:0);if(t===m.s){say(st,'smoke',f.x,.9);f.x=clamp(o.x-o.f*-1*-.95,-EDGE,EDGE);if(Math.abs(f.x-o.x)<.4)f.x=clamp(o.x+o.f*.95,-EDGE,EDGE);f.f=o.x>f.x?1:-1;say(st,'smoke',f.x,.9);}if(t>=m.s+m.r){set(f,'idle');f.cd=26;}}
  else if(k==='grab'){f.vx*=.6;if(t>=m.s&&t<m.s+m.a&&!f.hit&&near(f,o,m.x,m.h)&&!o.inv&&!/down|rise|held|ko/.test(o.st)&&(m.airOnly?o.y>.15:o.y<=.05)){f.hit=1;grabbed(st,i,m,m.airOnly?'skyhook':'piledriver');return;}if(t>=m.s+m.a+m.r){set(f,'idle');f.cd=12;}}
  else if(k==='multi'){f.vx=f.f*(m.v||0)*(t>m.s?1:0);if(t>=m.s&&t<m.s+m.a&&(t-m.s)%m.every===0){if(near(f,o,m.x,m.h)){const r=strike(st,i,{...m,g:'m',kb:t>m.s+m.a-m.every*1.5?.08:m.kb},{y:(m.h[0]+m.h[1])/2+(rnd(st)-.5)*.4});if(r)f.hit=r;}else say(st,'swish',i);}if(t>=m.s+m.a+m.r){set(f,'idle');f.cd=16;}}
  else if(k==='slam'){if(t===4){f.vy=.13;f.y=.02;}if(t===m.s){f.y=0;f.vy=0;say(st,'quake',f.x);if(o.y<=.08&&Math.abs(o.x-f.x)<m.x[1])strike(st,i,m,{y:.2,x:o.x});}f.vx=0;if(t>=m.s+m.a+m.r){set(f,'idle');f.cd=16;}}
  else if(k==='pillar'){f.vx=0;if(t===4){f.tx=o.x;say(st,'mark',o.x);}if(t<m.s-9)f.tx=f.tx+(o.x-f.tx)*.12;if(t===m.s){say(st,'bolt',f.tx);if(Math.abs(o.x-f.tx)<m.w)strike(st,i,m,{x:o.x,y:1.3});}if(t>=m.s+m.a+m.r){set(f,'idle');f.cd=22;}}}
 else if(f.st==='super'){const S=TYPES[f.ty].sup,t=f.t;if(t<14)f.vx=0;else if(!f.sup&&t<34){f.vx=f.f*.19;if(near(f,o,[-.2,.9],[0,1.9])&&!o.inv&&!/down|rise|ko/.test(o.st)){f.sup=1;f.t=40;set(o,'held','super');o.y=0;o.vx=o.vy=0;o.frz=0;f.vx=0;f.x=o.x-f.f*.95;say(st,'superhit',o.x,i);}}else if(!f.sup){f.vx*=.8;if(t>56){f.inv=0;set(f,'idle');}}
  if(f.sup){f.vx=0;f.inv=5;const every=6,k=f.t-44;if(k>=0&&k%every===0&&f.sup<=S.hits){f.sup++;const dm=S.d*f.dk/o.hk;o.hp-=dm;f.cmb++;f.cdmg+=dm;f.sc=(f.sc||0)+Math.round(S.d*10);st.hs=2;say(st,'hit',o.x+(rnd(st)-.5)*.4,.7+rnd(st)*.9,Math.round(dm*10)/10,'sup',other(i),0);say(st,'combo',i,f.cmb,Math.round(f.cdmg));}if(f.sup>S.hits){set(o,'launch');o.y=.05;o.vy=.21;o.vx=f.f*.05;set(f,'idle');f.inv=12;st.hs=14;say(st,'hit',o.x,1.2,0,'big',other(i),0);if(o.hp<=0)kill(st,other(i));}}}
 else if(f.st==='hold'){const [len,at]=HOLD[f.mv];f.vx=0;o.x=clamp(f.x+f.f*(f.mv==='throw'?.7-Math.min(1,Math.max(0,(f.t-12)/12))*1.5*0:.45),-EDGE-.2,EDGE+.2);if(f.t===at){const dm=f.dgr*f.dk/o.hk;o.hp-=dm;f.sc=(f.sc||0)+f.dgr*10;st.hs=10;say(st,'hit',o.x,.4,Math.round(dm*10)/10,'big',other(i),0);gain(f,12);if(f.mv==='throw'){set(o,'launch');o.y=.4;o.vy=.09;o.vx=f.f*.075;}else{set(o,'launch');o.y=.2;o.vy=.09;o.vx=f.f*.035;say(st,'quake',o.x);}if(o.hp<=0)kill(st,other(i));}if(f.t>=len&&f.st==='hold')set(f,'idle');}
 else if(f.st==='held'){f.vx=0;if(o.st!=='hold'&&o.st!=='super'){set(f,'launch');f.vy=.06;f.y=.02;}}
 else if(f.st==='hurt'||f.st==='bstun'){f.stun--;f.vx*=.86;if(f.stun<=0){if(f.st==='hurt'){o.cmb=0;o.cdmg=0;}set(f,'idle');f.stun=0;if(f.dzq){f.dzq=0;set(f,'dizzy');f.stun=100;say(st,'dizzy',i);}}}
 else if(f.st==='dizzy'){f.vx=0;f.stun-=1;if(f.stun<=0){f.stun=0;set(f,'idle');o.cmb=0;}}
 else if(f.st==='froz'){f.vx=0;if(--f.frz<=0){f.frz=0;set(f,'idle');o.cmb=0;say(st,'shatter',f.x,1);}}
 else if(f.st==='brk'){f.vx=0;if(f.t>22)set(f,'idle');}
 else if(f.st==='dash'){f.vx*=.9;if(f.t>15)set(f,'idle');}
 else if(f.st==='down'){f.vx*=.85;if(f.t>(f.dzq?26:20)){set(f,'rise');f.inv=26;}}
 else if(f.st==='rise'){f.vx=0;if(f.t>22){set(f,'idle');o.cmb=0;o.cdmg=0;if(f.dzq){f.dzq=0;set(f,'dizzy');f.stun=105;f.inv=0;say(st,'dizzy',i);}}}
 else if(f.st==='wob'){f.vx=0;}
 // in the air
 if(f.y>0||f.vy>0){f.y+=f.vy;f.vy-=GRAV*(f.st==='launch'?1+Math.min(.7,f.jg*.09):1);if(f.st==='jump'&&f.mv&&f.hits){f.t2=(f.t2||0)+1;const m=M[f.mv];if(f.t2>=m.s&&f.t2<m.s+m.a&&!f.hit&&near(f,o,m.x,m.h)){const r=strike(st,i,m,{y:f.y+.7});if(r)f.hit=r;}}
  if(f.y<=0){f.y=0;f.vy=0;if(f.st==='jump'){set(f,'idle');f.vx=0;say(st,'land',f.x);}else if(f.st==='launch'){set(f,'down');say(st,'slam',f.x);f.vx*=.5;}else if(f.st==='ko'){if(!f.kd1){f.kd1=1;f.vy=.05;f.y=.01;say(st,'slam',f.x);}else{f.vx=0;}}}}
 f.x=clamp(f.x+f.vx,-EDGE,EDGE);if((f.st==='launch'||f.st==='hurt')&&Math.abs(f.x)>=EDGE-.01&&Math.abs(f.vx)>.055){f.vx*=-.25;st.hs=Math.max(st.hs,3);say(st,'wall',f.x,f.y+1);if(f.st==='hurt')f.stun+=8;}}
function step(st,I){st.pt++;if(st.hs>0){st.hs--;I.forEach((k,i)=>{const f=st.f[i],b=k.b|0,pr=b&~f.pb;if(pr&11){f.bf=pr;f.bt=10;f.bd=(k.x*f.f>.4?1:0)|(k.x*f.f<-.4?2:0)|(k.y>.5?4:0)|(k.y<-.55?8:0)|(b&4?16:0);}f.pb=b;});return;}
 if(st.slow>0){st.slow--;if(st.slow%3)return;}
 const idle={x:0,y:0,b:0};if(st.ph==='intro'){if(st.pt===1)say(st,'round',st.round);if(st.pt===78)say(st,'fight');if(st.pt>96){st.ph='fight';st.pt=0;}st.f.forEach(f=>f.t++);return;}
 const live=st.ph==='fight'||st.ph==='finish';
 if(st.ph==='fatal'){st.f.forEach(f=>f.t++);if(st.pt>=330){st.over=true;}return;}
 for(const i of [0,1])if(live&&st.f[i].st!=='wob')act(st,i,I[i]||idle);else if(!live){const f=st.f[i];if(!busy(f)&&f.st!=='idle')set(f,'idle');f.vx*=.8;}
 st.od=st.pt&1;run(st,st.od);run(st,1-st.od);// take turns going first, so neither seat wins every trade
 // bodies don't share a spot
 const [a,b]=st.f;if(a.y<1.1&&b.y<1.1&&!/held|hold|down|ko|super/.test(a.st+b.st)&&!(a.st==='mv'&&move(a).ghost)&&!(b.st==='mv'&&move(b).ghost)&&Math.abs(a.y-b.y)<1.2){const d=b.x-a.x,g=.62;if(Math.abs(d)<g){const p=(g-Math.abs(d))/2*(d>=0?1:-1);a.x=clamp(a.x-p,-EDGE,EDGE);b.x=clamp(b.x+p,-EDGE,EDGE);if(Math.abs(b.x-a.x)<g){if(Math.abs(a.x)>=EDGE-.01)b.x=a.x-Math.sign(a.x)*g;else if(Math.abs(b.x)>=EDGE-.01)a.x=b.x-Math.sign(b.x)*g;}}}
 // and nobody walks out of the picture
 if(Math.abs(a.x-b.x)>7.4){const m=(a.x+b.x)/2,s=Math.sign(b.x-a.x);a.x=m-s*3.7;b.x=m+s*3.7;}
 for(const p of st.pr){p.t++;const O=st.f[other(p.o)],A=st.f[p.o],m=TYPES[A.ty].S[p.m];p.x+=p.vx;p.y+=p.vy;p.vy-=p.g;if(p.home)p.vy+=clamp((O.y+1-p.y)*p.home*.5,-.004,.004),p.vy*=.95;
  for(const q of st.pr)if(q!==p&&q.o!==p.o&&!p.dead&&!q.dead&&Math.abs(q.x-p.x)<.35&&Math.abs(q.y-p.y)<.6){p.dead=q.dead=1;say(st,'clash',(p.x+q.x)/2,p.y);}
  if(p.dead)continue;const H=hurtH(O),R=p.p==='quake'?.35:.26;if(H>0&&O.inv<=0&&Math.abs(O.x-p.x)<.3+R&&p.y+R>O.y&&p.y-R<O.y+H){const r=strike(st,p.o,{...m,g:m.low?'l':'m',v:0,kb:.05,st:24,up:m.boom?.17:0},{proj:true,x:p.x,y:p.y});if(r){p.dead=1;if(m.boom)say(st,'boom',p.x,p.y);if(m.p==='hook'&&r===1&&st.ph==='fight'){const D=st.f[other(p.o)];D.x=clamp(A.x+A.f*1.05,-EDGE,EDGE);D.y=0;set(D,'hurt','lo');D.stun=44;D.vx=0;set(A,'idle');say(st,'yank',D.x,p.o);}}}
  if(p.y<.05&&p.p!=='quake'){p.dead=1;if(m.boom){say(st,'boom',p.x,.2);if(Math.abs(O.x-p.x)<1.05&&O.y<1)strike(st,p.o,{...m,g:'m',v:0,up:.17},{proj:true,x:O.x,y:.8});}else say(st,'plink',p.x,.1,p.p);}if(p.t>p.life||Math.abs(p.x)>EDGE+1.2)p.dead=1;}
 st.pr=st.pr.filter(p=>!p.dead);
 if(st.ph==='fight'){if(--st.tm<=0){st.tm=0;const d=a.hp*1-b.hp;say(st,'time');if(Math.abs(d)<.01){a.wins++;b.wins++;if(a.wins>=st.need&&b.wins>=st.need){a.wins--;b.wins--;}st.win=-1;}else{const w=d>0?0:1;st.f[w].wins++;st.win=w;}st.ph='ko';st.pt=0;st.f.forEach(f=>{if(!busy(f))set(f,'idle');});}}
 else if(st.ph==='finish'){if(st.pt>60*6.5){const l=st.f.findIndex(f=>f.st==='wob');set(st.f[l],'ko');st.f[l].kd1=1;st.win=other(l);st.ph='ko';st.pt=0;say(st,'ko',l);}}
 else if(st.ph==='ko'){if(st.pt===70)say(st,'wins',st.win);if(st.pt>190){if(st.f.some(f=>f.wins>=st.need)){st.over=true;st.win=st.f[0].wins>st.f[1].wins?0:1;}else{st.round++;reset(st);}}}}
// ---- the CPU: walks to a range it likes, guards what it sees coming, punishes misses, strings the chains together
function bot(st,i,k,m){const f=st.f[i],o=st.f[other(i)],T=TYPES[f.ty],R=()=>{m.s=(m.s*16807)%2147483647;return m.s/2147483647;},I={x:0,y:0,b:0},d=Math.abs(o.x-f.x),fw=f.f;m.t=(m.t||0)+1;const tap=b=>{if(m.last!==m.t-1||!(m.lb&b))I.b|=b;};
 const out=()=>{m.last=I.b?m.t:m.last;m.lb=I.b;return I;};
 if(st.ph==='finish'){if(o.st==='wob'){if(d>1.6)I.x=fw;else if(m.t%26===0){I.b=B.S;I.y=R()<.5?1:0;}}return out();}
 if(st.ph!=='fight')return out();
 // hold a plan for a few ticks
 if(m.q&&m.q.length){const q=m.q[0];if(q.w>0){q.w--;if(q.keep){I.x=q.x||0;I.y=q.y||0;I.b=q.kb||0;}return out();}m.q.shift();I.x=(q.x||0)*fw;I.y=q.y||0;I.b=q.b||0;return out();}
 const plan=(...L)=>{m.q=L.flatMap(q=>q.w?[{w:q.w},q]:[q]);};
 if((f.st==='hurt'||f.st==='launch')&&f.mt>=BAR&&st.f[other(i)].cmb>=3&&R()<k*.05){I.b=B.B|B.S;return out();}
 // see it coming?
 const thr=o.st==='mv'&&move(o)&&o.t<(move(o).s+(move(o).a||0))&&d<2.4,inc=st.pr.find(p=>p.o!==i&&(f.x-p.x)*p.vx>0&&Math.abs(f.x-p.x)<1.9),key=thr?'a'+o.aid+'|'+o.mv:inc?'p'+inc.id:'';
 if(key){if(m.seen!==key){m.seen=key;m.ok=R()<.12+k*.78;m.jmp=!!inc&&R()<.35+k*.2&&d>2;m.rt=Math.round((1-k)*9);}if(m.rt>0)m.rt--;else if(m.ok){if(m.jmp&&Math.abs(f.x-inc.x)<1.5&&!busy(f)){I.y=-1;I.x=fw;return out();}const mv=thr?move(o):null;I.b=B.B;I.y=(mv?mv.g==='l'||mv.low:inc?.p==='quake')?1:0;if(mv?.k==='grab'||o.mv==='th'){I.b=0;I.y=-1;I.x=-fw;}return out();}}
 if(busy(f)){// carry on the chain that landed
  if(f.st==='mv'&&f.hit===1&&R()<.25+k*.6){const c=f.mv;if(f.mt>=BAR*3&&(c==='p3'||c==='k2')){plan({b:B.B|B.S});return out();}const n={p1:B.P,p2:R()<.6?B.P:B.K,k1:B.K,ck:B.K}[c];if(n&&f.t>=M[c].s+M[c].a-2)tap(n);else if(/p3|k2|p2|ck/.test(c)&&R()<k*.5){const s=R();tap(B.S);I.x=(s<.5?1:0)*fw;I.y=s>.8?1:0;}}return out();}
 if(o.y>.4&&d<1.7&&o.st==='jump'&&R()<.03+k*.22){I.y=1;I.b=R()<.5?B.P:B.S;return out();}
 if(o.st==='launch'&&d<1.6&&R()<.1+k*.4){plan(R()<.5?{b:B.K,x:1}:{b:B.P});return out();}
 if(/dizzy|froz/.test(o.st)){if(d>1)I.x=fw;else plan({b:B.P,y:1},{w:14,b:B.K},{w:14,b:B.S,x:1});return out();}
 if(m.wt>0){m.wt--;I.x=m.dx*fw;if(m.dy)I.y=m.dy;return out();}
 const r=R(),far=T.S[0].k==='proj',grp=T.id==='grappler';
 if(f.mt>=BAR*3&&d<1.9&&r<.05+k*.12){plan({b:B.B|B.S});return out();}
 if(d<1.15){if(r<.2)plan({b:B.P},{w:7,b:B.P},{w:9,b:B.P});else if(r<.36)plan({b:B.K},{w:10,b:B.K});else if(r<.47)plan({b:B.K,y:1},{w:8,b:B.K});else if(r<.56)plan({b:B.P,y:1},{w:16,b:B.P});else if(r<.56+(o.st==='block'?.24:.08))plan(grp?{b:B.S,x:-1}:{b:B.B|B.P});else if(r<.8){m.wt=6+R()*16*(1.4-k);m.dx=-1;m.dy=0;}else if(r<.88)plan({b:B.S,y:R()<.5?1:0,x:R()<.4?1:0});else if(r<.93)plan({b:B.P,x:1});else m.wt=Math.round(10*(1.3-k)),m.dx=0,m.dy=0;}
 else if(d<2){if(r<.2)plan({b:B.K,x:1});else if(r<.34)plan({b:B.S,x:1});else if(r<.44)plan({y:-1,x:1},{w:12+R()*6,b:B.K});else if(r<.52)plan({b:B.K,x:-1});else{m.wt=5+R()*10;m.dx=r<.86?1:-1;m.dy=0;}}
 else{if(far&&r<.09+k*.09&&!st.pr.some(p=>p.o===i))plan({b:B.S});else if(r<.17)plan({b:B.S,x:T.id==='mystic'?0:1,y:T.id==='mystic'&&R()<.6?1:0});else if(r<.24)plan({y:-1,x:1},{w:14,b:B.K});else if(r<.29&&T.id==='ninja')plan({b:B.S,x:-1});else{m.wt=8+R()*14;m.dx=r<.88?1:r<.95?0:-1;m.dy=0;}}
 if(R()>.35+k*.65)m.wt=(m.wt||0)+Math.round((1-k)*22);return out();}
Object.assign(exports,{init,step,bot,TYPES,M,B,EDGE,BAR,HOLD,move,hurtH,busy});
