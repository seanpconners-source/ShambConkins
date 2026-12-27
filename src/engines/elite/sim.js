// Road to the Elite Four: a two-against-two battle as pure rules (no drawing, no clock). Same maths as the Game Boy battles
// (pkmn/pkmnBattle.js): Gen 1 damage, types, stages, abilities; plus what a tag team needs: targets, moves that hit both, one shared bag, the
// TEAM meter and the DUO move.
//   const B=make({teams:[[{id,lvl,moves?}..],[..]],foes:[{id,lvl}..],seed,skill,bag});  B.slot[0|1] = ours (player 0 / 1), B.slot[2|3] = theirs
//   const ev=turn(B,[a0,a1])  a = {k:'m',m:'SURF',t:2|3} | {k:'s',i} | {k:'i',item:'potion'|'cure'|'revive',to:0|1} | {k:'duo'} | null (nobody there)
//   need(B) → our slots that must send somebody, replace(B,[i0,i1]) → events.   B.over = null | 'win' | 'lose'
// Both phones run the same battle from the same seed, so only the choices travel. Events are what the stage plays, see eliteFour.js.
const D=require('src/pkmn/pkmnData.js'),{seededRandom}=require('src/utils.js');
const SPREAD=new Set(['SURF','EARTHQUAKE','BLIZZARD','ROCK SLIDE','EXPLOSION','SELFDESTRUCT','SWIFT','RAZOR LEAF','PETAL DANCE','ACID','BUBBLE','GROWL','LEER','TAIL WHIP','LAUGH TRACK','THUNDER']);
const STAGE=n=>n>=0?(2+n)/2:2/(2-n),ACC=n=>n>=0?(3+n)/3:3/(3-n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const STRUGGLE={id:'STRUGGLE',name:'STRUGGLE',type:'NORMAL',power:50,acc:100,pp:1,cat:'phys',fx:[],recoil:true,anim:'tackle'},mv=id=>id==='STRUGGLE'?STRUGGLE:D.move(id);
function fighter({id,lvl,moves=null,hp=null,pp=null,status=null,ace=0},side,own){const sp=D.speciesFor(id),st=D.statsAt(id,lvl);if(ace)st.hp=Math.round(st.hp*(1.35+ace*.25));return {id,lvl,side,own,ace,name:sp.name,types:sp.types,ability:sp.ability,base:sp.base,stats:st,max:st.hp,hp:hp==null?st.hp:clamp(Math.round(hp),0,st.hp),moves:(moves||D.movesAt(id,lvl)).slice(0,4),pp:{...(pp||{})},status,slp:status==='slp'?2:0,st:{atk:0,def:0,spc:0,spd:0,acc:0,eva:0},conf:0,flinch:0,recharge:0,leech:null,focus:0,armor:0,heals:2,kos:0};}
const reset=f=>{f.st={atk:0,def:0,spc:0,spd:0,acc:0,eva:0};f.conf=0;f.flinch=0;f.recharge=0;f.leech=null;f.focus=0;};
function make({teams,foes,seed=1,skill=.6,bag={potion:2,cure:1,revive:1},meter=0}){const B={teams:teams.map((t,i)=>t.map(m=>fighter(m,0,i))),foes:foes.map(f=>fighter(f,1,2)),slot:[null,null,null,null],R:seededRandom('elite:'+seed),skill,bag:{...bag},meter,turn:0,over:null,down:0,combos:0};
 for(const i of [0,1])B.slot[i]=B.teams[i].find(f=>f.hp>0)||null;B.slot[2]=B.foes[0]||null;B.slot[3]=B.foes[1]||null;return B;}
const pp=(f,m)=>{const x=D.move(m).pp;return Number.isFinite(f.pp[m])?clamp(f.pp[m],0,x):x;};
const eff=(f,k)=>{let v=f.stats[k]*STAGE(f.st[k]);if(k==='spd'&&f.status==='par')v/=4;if(k==='atk'&&f.status==='brn')v/=2;if(k==='atk'&&f.ability==='HUGE POWER')v*=2;if(k==='atk'&&f.ability==='GUTS'&&f.status)v*=1.5;return Math.max(1,v);};
const typeK=(m,t)=>m.type==='GROUND'&&t.ability==='LEVITATE'?0:D.effectiveness(m.type,t.types);
function calc(B,a,t,m,live){const phys=m.cat==='phys';if(m.fixed)return {dmg:m.fixed,e:1,crit:false};if(m.level)return {dmg:a.lvl,e:1,crit:false};const cr=Math.min(.6,a.base.spd/512*(m.crit?8:1)*(a.focus?4:1)*(a.ability==='SUPER LUCK'?2:1)),crit=live&&B.R()<cr;
 const A=crit?a.stats[phys?'atk':'spc']*(phys&&a.ability==='HUGE POWER'?2:1):eff(a,phys?'atk':'spc'),V=crit?t.stats[phys?'def':'spc']:eff(t,phys?'def':'spc'),L=a.lvl*(crit?2:1);let d=Math.floor(Math.floor(Math.floor(2*L/5+2)*m.power*A/V)/50)+2;if(a.types.includes(m.type))d*=1.5;
 const pinch={BLAZE:'FIRE',TORRENT:'WATER',OVERGROW:'GRASS',SWARM:'BUG'}[a.ability]||(a.ability==='UNDERDOG'?a.types[0]:null);if(pinch===m.type&&a.hp<=a.max/3)d*=1.5;const e=typeK(m,t);d=Math.floor(d*e);if(live)d=Math.floor(d*(217+Math.floor(B.R()*39))/255);return {dmg:e?Math.max(1,d):0,e,crit};}
const alive=f=>!!f&&f.hp>0,name=f=>(f.side?'Foe ':'')+f.name,at=(B,f)=>B.slot.indexOf(f);
const other=s=>[1,0,3,2][s];
const hurt=(B,ev,f,n,o={})=>{f.hp=Math.max(0,f.hp-n);ev.push(['hp',at(B,f),f.hp,-n,o]);};
const mend=(B,ev,f,n)=>{const h=Math.min(f.max-f.hp,Math.max(1,Math.floor(n)));if(h<=0)return false;f.hp+=h;ev.push(['hp',at(B,f),f.hp,h,{}]);return true;};
function stat(B,ev,f,k,n,quiet){if(k==='acc'&&n<0&&f.ability==='KEEN EYE'){if(!quiet)ev.push(['say',`${name(f)} keeps its eyes open.`]);return false;}const o=f.st[k],v=clamp(o+n,-6,6);if(v===o)return false;f.st[k]=v;ev.push(['stat',at(B,f),k,n]);return true;}
function ail(B,ev,f,st,src){if(!alive(f))return false;if(st==='conf'){if(f.conf>0||f.ability==='OWN TEMPO')return false;f.conf=2+Math.floor(B.R()*3);ev.push(['ail',at(B,f),'conf']);return true;}if(st==='flinch'){f.flinch=1;return true;}if(f.status)return false;
 if(st==='brn'&&f.types.includes('FIRE')||st==='psn'&&f.types.includes('POISON')||st==='frz'&&f.types.includes('ICE')||st==='slp'&&f.ability==='INSOMNIA'||st==='par'&&f.types.includes('ELECTRIC')&&src==='ELECTRIC')return false;f.status=st;if(st==='slp')f.slp=1+Math.floor(B.R()*3);ev.push(['ail',at(B,f),st]);return true;}
function strike(B,ev,a,t,m,k=1){const e=typeK(m,t);if(!m.fixed&&!m.level&&e===0){ev.push(['none',at(B,t)]);return 0;}const n=m.multi?[2,2,2,3,3,3,4,5][Math.floor(B.R()*8)]:m.twice?2:1;let tot=0,crit=false,E=1;
 for(let h=0;h<n&&t.hp>0;h++){const r=calc(B,a,t,m,true);crit=crit||r.crit;E=r.e;let d=Math.max(1,Math.floor(r.dmg*k)),save='';if(t.hp-d<=0&&t.hp===t.max&&t.ability==='STURDY'&&t.max>1){d=t.hp-1;save='STURDY';}else if(t.hp-d<=0&&t.ability==='PLOT ARMOR'&&!t.armor&&B.R()<.5&&t.hp>1){d=t.hp-1;t.armor=1;save='PLOT ARMOR';}hurt(B,ev,t,d,{e:r.e,crit:r.crit,hit:h+1,n,save});tot+=d;}
 if(!t.hp)a.kos++;void crit;void E;return tot;}
const both=(B,a)=>(a.side?[0,1]:[2,3]).map(i=>B.slot[i]).filter(alive);
// what the foes do (seeded, so both phones see the same); skill 0..1
function foeMove(B,s){const f=B.slot[s];if(!alive(f))return null;const ok=f.moves.filter(m=>pp(f,m)>0);if(!ok.length)return {k:'m',m:'STRUGGLE',t:alive(B.slot[0])?0:1};let best=null,bv=-1;
 for(const id of ok){const m=D.move(id);for(const t of [0,1]){const q=B.slot[t];if(!alive(q))continue;let v;if(m.power||m.fixed||m.level){const d=calc(B,f,q,m,false).dmg*(m.multi?3:m.twice?2:1)*(m.acc?m.acc/100:1);v=Math.min(1.25,d/q.hp)+(d>=q.hp?.5:0);if(SPREAD.has(id))v*=1.35;if(m.explode)v*=f.hp<f.max*.3?1:.15;}else if(m.heal||m.rest)v=f.hp<f.max*.42&&f.heals>0?.9:0;else if(m.fx.some(e=>e.kind==='status'))v=q.status||m.fx[0].status==='conf'&&q.conf?0:.42;else if(m.fx.some(e=>e.who==='self'))v=f.st.atk+f.st.spc+f.st.def<2&&f.hp>f.max*.6?.34:0;else v=.2;
   v=v*(.25+.75*B.skill)+B.R()*(1.05-B.skill)*.9;if(v>bv){bv=v;best={k:'m',m:id,t};}}}return best;}
function go(B,ev,s,act,hitBy){const a=B.slot[s];if(!alive(a))return;if(a.recharge){a.recharge=0;ev.push(['say',`${name(a)} has to catch its breath.`,s]);return;}
 if(a.status==='slp'){a.slp--;if(a.slp<=0){a.status=null;ev.push(['cure',s,`${name(a)} woke up!`]);}else{ev.push(['say',`${name(a)} is fast asleep.`,s,'slp']);return;}}
 if(a.status==='frz'){if(B.R()<.25){a.status=null;ev.push(['cure',s,`${name(a)} thawed out!`]);}else{ev.push(['say',`${name(a)} is frozen solid.`,s,'frz']);return;}}
 if(a.flinch){a.flinch=0;ev.push(['say',`${name(a)} flinched!`,s]);return;}
 if(a.conf>0){a.conf--;if(!a.conf)ev.push(['cure',s,`${name(a)} is thinking straight again.`]);else if(B.R()<.4){ev.push(['say',`${name(a)} is confused and hits itself!`,s,'conf']);hurt(B,ev,a,calc(B,a,a,{power:40,type:'NONE',cat:'phys',fx:[]},false).dmg||4,{e:1,self:1});return;}}
 if(a.status==='par'&&B.R()<.22){ev.push(['say',`${name(a)} is paralyzed and can’t move!`,s,'par']);return;}
 let id=act.m;if(id!=='STRUGGLE'&&pp(a,id)<=0)id=a.moves.find(m=>pp(a,m)>0)||'STRUGGLE';const m=mv(id);let t=B.slot[act.t];if(!alive(t))t=B.slot[other(act.t)];if(!alive(t)&&(m.power||m.cat!=='status'))return;
 if(id!=='STRUGGLE')a.pp[id]=Math.max(0,pp(a,id)-(t?.ability==='PRESSURE'?2:1));
 const self=m.cat==='status'&&(m.heal||m.rest||m.haze||m.nothing||m.fx.every(f=>f.kind==='focus'||f.kind==='stat'&&f.who==='self')),T=self?[a]:SPREAD.has(id)?both(B,a):[t].filter(Boolean);
 ev.push(['use',s,id,T.map(q=>at(B,q))]);let total=0,any=false;const grace=a.ability==='SERENE GRACE'?2:1;
 for(const q of T){if(!self&&!alive(q))continue;if(m.acc&&!self&&B.R()>m.acc/100*ACC(a.st.acc)/ACC(q.st.eva)){ev.push(['miss',at(B,q)]);continue;}
  if(m.power||m.fixed||m.level){const same=hitBy[at(B,q)],pair=!a.side&&same!==undefined&&same!==s,k=(T.length>1?.78:1)*(pair?1.3:1);const d=strike(B,ev,a,q,m,k);total+=d;if(!a.side&&d){hitBy[at(B,q)]=s;const e=typeK(m,q);B.meter=Math.min(100,B.meter+(pair?26:9)+(e>1?8:0)+(!q.hp?12:0));if(pair){B.combos++;ev.push(['pair',at(B,q)]);}ev.push(['meter',B.meter]);}
   if(d&&m.cat==='phys'&&a.hp>0&&!a.status&&B.R()<.25){const ab={STATIC:'par','POISON POINT':'psn','FLAME BODY':'brn'}[q.ability];if(ab)ail(B,ev,a,ab);}if(!d)continue;}
  for(const f of m.fx){const ch=m.cat==='status'?100:f.chance*grace;if(f.kind==='focus'){a.focus=1;any=true;ev.push(['stat',s,'crit',1]);continue;}if(B.R()*100>=ch)continue;if(f.kind==='status'){if(ail(B,ev,q,f.status,m.type))any=true;}else if(f.kind==='stat'){const who=f.who==='self'?a:q;if(alive(who)&&(f.who!=='self'||q===T[0])&&stat(B,ev,who,f.stat,f.n,m.cat!=='status'))any=true;}}
  if(m.leech&&!q.leech&&!q.types.includes('GRASS')){q.leech=s;any=true;ev.push(['ail',at(B,q),'leech']);}}
 if(m.drain&&total)mend(B,ev,a,total/2);if(m.recoil&&a.ability!=='ROCK HEAD'&&total)hurt(B,ev,a,Math.max(1,Math.floor(total/4)),{self:1,e:1});if(m.explode)hurt(B,ev,a,a.hp,{self:1,e:1});if(m.recharge&&total)a.recharge=1;
 if(m.heal){if(a.heals>0&&mend(B,ev,a,a.max/2)){a.heals--;any=true;}}if(m.rest&&a.heals>0&&(a.hp<a.max||a.status)){a.heals--;mend(B,ev,a,a.max);a.status='slp';a.slp=2;ev.push(['ail',s,'slp']);any=true;}
 if(m.haze){for(const q of B.slot)if(q){q.st={atk:0,def:0,spc:0,spd:0,acc:0,eva:0};q.conf=0;}ev.push(['say','Everything is back to how it was.']);any=true;}if(m.cat==='status'&&!any)ev.push(['say',m.nothing?'But nothing happened!':'But it failed!',s]);}
const falls=(B,ev)=>{for(let s=0;s<4;s++){const f=B.slot[s];if(f&&f.hp<=0&&!f.out){f.out=1;ev.push(['faint',s]);if(!f.side)B.down++;}}const a=B.teams.some(t=>t.some(alive)),b=B.foes.some(alive);if(!a||!b){B.over=b?'lose':'win';if(!ev.some(e=>e[0]==='over'))ev.push(['over',B.over]);}return !!B.over;};
function enter(B,ev,s,f,back){const old=B.slot[s];if(old&&alive(old)&&back){if(old.ability==='REGENERATOR')old.hp=Math.min(old.max,old.hp+Math.floor(old.max/3));reset(old);ev.push(['back',s]);}B.slot[s]=f;if(!f)return;reset(f);ev.push(['in',s,f]);
 if(f.ability==='INTIMIDATE'){ev.push(['ability',s,'INTIMIDATE']);for(const q of both(B,f))stat(B,ev,q,'atk',-1,true);}}
function turn(B,acts){const ev=[];B.turn++;const A=[acts[0],acts[1],foeMove(B,2),foeMove(B,3)].map((a,i)=>alive(B.slot[i])?a:null),hitBy={};
 for(const s of [0,1]){const a=A[s];if(!a)continue;const T=B.teams[s];if(a.k==='s'){const f=T[a.i];if(alive(f)&&f!==B.slot[s])enter(B,ev,s,f,true);A[s]=null;}
  else if(a.k==='i'){const n=B.bag[a.item]||0,to=B.slot[a.to]||B.slot[s];A[s]=null;if(n<=0){ev.push(['say','The bag is empty.',s]);continue;}if(a.item==='revive'){const f=B.teams[a.to]?.find(q=>q.hp<=0)||B.teams[s].find(q=>q.hp<=0)||B.teams[1-s].find(q=>q.hp<=0);if(!f){ev.push(['say','Nobody needs that right now.',s]);continue;}B.bag.revive--;f.hp=Math.floor(f.max/2);f.out=0;f.status=null;ev.push(['item',s,'revive',at(B,f),f.name]);}
    else if(alive(to)){B.bag[a.item]--;ev.push(['item',s,a.item,at(B,to),to.name]);if(a.item==='potion')mend(B,ev,to,to.max*.6);else{to.status=null;to.conf=0;to.leech=null;ev.push(['cure',at(B,to),`${to.name} feels brand new.`]);}}}}
 // the DUO move: both of them at once, right at the start, half of each one's best type
 if((A[0]?.k==='duo'||A[1]?.k==='duo')&&B.meter>=100){B.meter=0;const p=[0,1].filter(i=>alive(B.slot[i])&&A[i]?.k==='duo'),P=p.map(i=>B.slot[i]),T=[2,3].map(i=>B.slot[i]).filter(alive);ev.push(['duo',p,T.map(q=>at(B,q))]);ev.push(['meter',0]);for(const q of T){let d=0;for(const a of P){const m={power:P.length>1?92:80,type:a.types[0],cat:D.PHYSICAL.has(a.types[0])?'phys':'spec',fx:[]};const r=calc(B,a,q,m,true);d+=Math.max(r.dmg,Math.floor(q.max*.08));}hurt(B,ev,q,d,{e:2,duo:1});if(!q.hp)P[0].kos++;}for(const i of p)A[i]=null;if(falls(B,ev))return ev;}
 for(const i of [0,1])if(A[i]?.k==='duo')A[i]={k:'m',m:B.slot[i].moves[0],t:2};
 const order=[0,1,2,3].filter(i=>A[i]?.k==='m').map(i=>({i,p:mv(A[i].m).prio?1:0,v:eff(B.slot[i],'spd')*(.94+B.R()*.12)})).sort((a,b)=>b.p-a.p||b.v-a.v);
 for(const o of order){go(B,ev,o.i,A[o.i],hitBy);if(falls(B,ev))return ev;}
 // end of the turn: poison, burns, seeds, second winds
 for(let s=0;s<4;s++){const f=B.slot[s];if(!alive(f))continue;f.flinch=0;if(f.status==='psn'||f.status==='brn')hurt(B,ev,f,Math.max(1,Math.floor(f.max/12)),{dot:f.status,e:1});if(alive(f)&&f.leech!==null){const d=Math.max(1,Math.floor(f.max/14)),w=B.slot[f.leech];hurt(B,ev,f,d,{dot:'leech',e:1});if(alive(w))mend(B,ev,w,d);}if(!alive(f))continue;if(f.ability==='SPEED BOOST')stat(B,ev,f,'spd',1,true);if(f.ability==='SECOND WIND'&&f.hp<f.max)mend(B,ev,f,f.max/16);if(f.ability==='SHED SKIN'&&f.status&&B.R()<.3){f.status=null;ev.push(['cure',s,`${name(f)} shed its skin.`]);}}
 if(falls(B,ev))return ev;
 for(const s of [2,3])if(!alive(B.slot[s])){const f=B.foes.find(q=>alive(q)&&!B.slot.includes(q));if(f)enter(B,ev,s,f);else if(B.slot[s])B.slot[s]=null;}
 for(const s of [0,1])if(!alive(B.slot[s])&&!B.teams[s].some(q=>alive(q)))B.slot[s]=null;return ev;}
const need=B=>B.over?[]:[0,1].filter(s=>!alive(B.slot[s])&&B.teams[s].some(alive));
function replace(B,ch){const ev=[];for(const s of need(B)){const T=B.teams[s],f=alive(T[ch[s]])?T[ch[s]]:T.find(alive);enter(B,ev,s,f);}return ev;}
// how good a move is against somebody, for the buttons and the test bot
const hint=(f,id,t)=>{const m=mv(id);return m.power||m.fixed||m.level?(m.fixed||m.level?1:typeK(m,t)):null;};
function bot(B,s,k=.8,r=Math.random){const f=B.slot[s];if(!alive(f))return null;if(B.meter>=100&&r()<k)return {k:'duo'};if(f.hp<f.max*.3&&(B.bag.potion||0)>0&&r()<k*.8)return {k:'i',item:'potion',to:s};let best=null,bv=-1;for(const id of f.moves){if(pp(f,id)<=0)continue;const m=D.move(id);for(const t of [2,3]){const q=B.slot[t];if(!alive(q))continue;let v=m.power||m.fixed||m.level?Math.min(1.2,calc(B,f,q,m,false).dmg*(m.multi?3:m.twice?2:1)*(m.acc?m.acc/100:1)*(SPREAD.has(id)?1.4:1)/q.hp)*(m.explode?.3:1):m.heal?(f.hp<f.max*.45&&f.heals>0?.8:0):m.fx.some(e=>e.kind==='status')&&!q.status?.3:.06;v=v*k+r()*(1-k);if(v>bv){bv=v;best={k:'m',m:id,t};}}}return best||{k:'m',m:'STRUGGLE',t:alive(B.slot[2])?2:3};}
const save=f=>({id:f.id,lvl:f.lvl,moves:f.moves,hp:f.hp,pp:f.pp,status:f.status});
Object.assign(exports,{SPREAD,make,turn,need,replace,alive,pp,mv,hint,bot,calc,save,fighter,other,typeK});
