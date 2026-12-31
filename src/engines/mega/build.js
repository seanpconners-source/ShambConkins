// Mega Mylo: turns a stage recipe (data/megaStages.js: a list of set pieces) into a tile map with things in it, and keeps the way points
// tests/mega-sim.mjs uses to prove that every piece can be crossed.
const {T}=require('src/engines/mega/sim.js');
function build(R,won=[],have=null){/* have(picture) = is it painted: moments that wait for one are left out until then, their `or` pieces stand there */const W=R.W||340,H=R.H||64,f0=R.f||34,out=R.outdoor,G=Array.from({length:H},()=>Array(W).fill(out?' ':'#')),BK=Array.from({length:H},()=>Array(W).fill(' ')),things=[],zones=[],way=[];let c=2,f=f0,RH=R.rh||9,zone=null;
 const set=(x,y,k)=>{if(y>=0&&y<H&&x>=0&&x<W)G[y][x]=k;},get=(x,y)=>G[y]?.[x];
 // open air (indoors: carve a room with a back wall), and ground under it
 const room=(x0,n,h=RH,fl=f)=>{for(let x=x0;x<x0+n;x++){for(let y=fl-h;y<fl;y++){set(x,y,' ');const u=fl-1-y;if(BK[y])BK[y][x]=out&&u>8?'z':String.fromCharCode(97+u%9);}}};// back wall row (a = just over the floor)
 const ground=(x0,n,fl=f)=>{for(let x=x0;x<x0+n;x++)for(let y=fl;y<(out?H:fl+1);y++)set(x,y,'#');};
 const foes=(L,x0,fl=f)=>{for(const [k,dx,up=0,o] of L||[])things.push({k:'foe',f:k,x:(x0+dx+.5)*T,y:(fl-up)*T,...(o||{})});};
 const mark=(n)=>way.push([c-1,f,n]);
 const item=(i,x,y)=>things.push({k:'item',i,x:(x+.5)*T,y:y*T});
 // the world's own eight painted things stand about on the flat stretches, never where something happens (the street and the dust works place theirs by hand)
 let dn=0;const deco=(n,o)=>{if(R.k==='bark'||R.loki||n<6||o.bare)return;const busy=[...(o.foes||[]).map(q=>q[1]),...(o.blocks||[]).map(q=>q[0]),...(o.brk||[]).map(q=>q[0]),...(o.b||[]).map(q=>q.x),...(o.items||[]).map(q=>q[1])];for(const [a,b=1] of o.spikes||[])for(let i=0;i<b;i++)busy.push(a+i);
  let last=-9;for(let x=2;x<n-1;x++)if(x-last>=6&&!busy.some(q=>Math.abs(q-x)<2)){last=x;things.push({k:'prop',i:String(1+(dn++*3)%8),x:(c+x+.5)*T,y:f*T,dir:dn%2?1:-1});}};
 const P={
  flat(n,o={}){room(c,n);ground(c,n);deco(n,o);foes(o.foes,c);for(const [dx,up,w=2,k='='] of o.plats||[])for(let i=0;i<w;i++)set(c+dx+i,f-up,k);for(const [dx,w] of o.spikes||[])for(let i=0;i<w;i++)set(c+dx+i,f-1,'^');for(const [dx,h,w=1] of o.blocks||[])for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(c+dx+i,f-1-j,'#');for(const [i,dx,up=0] of o.items||[])item(i,c+dx,f-up);for(const [dx,h,w=1] of o.brk||[])for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(c+dx+i,f-1-j,'%');c+=n;},
  pit(n,o={}){room(c,n);const d=out?H-f:3;for(let x=c;x<c+n;x++)for(let y=f;y<f+d;y++){set(x,y,o.liq&&y>=f+1?'~':' ');if(!out)BK[y][x]='y';}if(!o.liq&&!out)for(let x=c;x<c+n;x++){for(let y=f+3;y<H;y++)set(x,y,' ');}foes(o.foes,c);for(const [dx,up,w=2,k='='] of o.plats||[])for(let i=0;i<w;i++)set(c+dx+i,f-up,k);for(const [i,dx,up=0] of o.items||[])item(i,c+dx,f-up);c+=n;},
  stairs(n,o={}){const s=Math.sign(n),w=o.w||2;for(let i=0;i<Math.abs(n);i++){f-=s;room(c,w,RH+(s>0?1:1));ground(c,w);c+=w;}foes(o.foes,c-w);},
  up(h,o={}){// a shaft with a ladder: up h rows, and out to the right
   const w=o.w||6;room(c,w,h+RH);ground(c,w);const nf=f-h,lx=c+(o.lx??w-2);for(let y=nf;y<f-(o.gap||0);y++)set(lx,y,'H');for(let x=c+w;x<c+w+1;x++)for(let y=nf;y<f+(out?0:1);y++)set(x,y,'#');for(const [dx,u,pw=2] of o.plats||[])for(let i=0;i<pw;i++)set(c+dx+i,f-u,'=');foes(o.foes,c);for(const [i,dx,u=0] of o.items||[])item(i,c+dx,f-u);
   if(out){for(let x=c+w;x<c+w+1;x++)for(let y=nf;y<H;y++)set(x,y,'#');for(let i=lx+1;i<c+w;i++)set(i,nf,'#');}else for(let i=lx+1;i<c+w;i++)set(i,nf,'#');f=nf;c+=w;room(c,1);ground(c,1);c++;},
  down(h,o={}){const w=o.w||6;room(c,w);const nf=f+h;for(let x=c;x<c+w;x++)for(let y=f;y<nf;y++){set(x,y,' ');BK[y][x]=out?'z':String.fromCharCode(97+(nf-1-y)%9);}ground(c,w,nf);for(let y=f;y<nf;y++)set(c+(o.lx??1),y,'H');if(o.lx!==0)set(c,f,'=');if(o.shelf!==0)for(let i=0;i<(o.shelf||0);i++)set(c+2+i,f,'=');for(const [dx,u,pw=2] of o.plats||[])for(let i=0;i<pw;i++)set(c+dx+i,nf-u,'=');foes(o.foes,c,nf);for(const [i,dx,u=0] of o.items||[])item(i,c+dx,nf-u);f=nf;c+=w;if(out)for(let x=c-w-1;x>=c-w-1;x--)for(let y=nf;y<H;y++)set(x,y,'#');},
  climb(h,o={}){// a tall room of ledges, left and right; o.lava chases you up it
   const w=o.w||11,nf=f-h;room(c,w,h+RH);ground(c,w);let s=0;for(let u=3;u<h;u+=3){const pw=o.pw||4,x=s%2?c+1:c+w-1-pw;for(let i=0;i<pw;i++)set(x+i,f-u,o.k||'=');s++;}for(let y=nf;y<f+1;y++)set(c+w,y,'#');for(let i=0;i<5;i++)set(c+w-1-i,nf,'=');if(o.lava)things.push({k:'lava',x:c*T,y:(f+3)*T,y1:(nf+3)*T,top:0,w:w*T,h:(h+4)*T,v:o.lava,trig:26});foes(o.foes,c);for(const [i,dx,u=0] of o.items||[])item(i,c+dx,f-u);f=nf;c+=w;room(c,2);ground(c,2);c+=2;},
  movers(n,o={}){P.pit(n,o);const x0=c-n;for(const m of o.m||[])things.push({k:'mover',x:(x0+m.x)*T,y:(f-(m.up||0))*T,w:(m.w||3)*T,h:8,rx:(m.rx||0)*T,ry:-(m.ry||0)*T,sp:m.sp||.22,ph:m.ph||0,look:m.look||0});},
  trucks(n,o={}){P.pit(n,o);const x0=c-n;for(let i=0;i<(o.count||3);i++){const L=(n+16)*T;things.push({k:'mover',look:'truck',loop:L,v:o.v||1.1,ph:Math.round(L/(o.count||3)*i),x:x0*T,y:(f-(o.up||0))*T,w:(o.w||6)*T,h:14,off:8*T});}},
  vanish(n,o={}){P.pit(n,o);const x0=c-n,S=o.seq,per=o.per||S.length*(o.beat||44);S.forEach(([dx,up],i)=>things.push({k:'vanish',x:(x0+dx)*T,y:(f-up)*T,w:(o.w||2)*T,h:T,ph:(per-i*(o.beat||44))%per,per,len:Math.max(o.len||104,Math.round(per*.72)),i}));},
  tunnel(n,o={}){room(c,n);ground(c,n);for(let x=c;x<c+n;x++)for(let y=f-RH;y<f-1;y++)set(x,y,'#');foes(o.foes,c);for(const [i,dx] of o.items||[])item(i,c+dx,f);c+=n;},
  belt(n,o={}){P.flat(n,o);const x0=c-n;for(let i=0;i<n;i++)set(x0+i,f,o.dir<0?'<':'>');},
  crumble(n,o={}){P.pit(n,o);for(let i=c-n;i<c;i++)if(!o.gaps?.includes(i-c+n))set(i,f,'C');},
  beams(n,o={}){P.flat(n,o);const x0=c-n;for(const b of o.b)things.push(b.hz?{k:'beam',hz:true,x:(x0+b.x)*T,y:(f-b.up)*T-0,len2:b.n*T,h:4,per:b.per||150,len:b.len||60,ph:b.ph||0}:{k:'beam',x:(x0+b.x+.5)*T,y:(f-RH)*T,h:RH*T,per:b.per||150,len:b.len||62,ph:b.ph||0});},
  press(n,o={}){P.flat(n,o);const x0=c-n;if(o.belt)for(let i=0;i<n;i++)set(x0+i,f,o.belt<0?'<':'>');for(const b of o.b)things.push({k:'press',x:(x0+b.x)*T,y:(f-RH)*T,w:(b.w||2)*T,h:RH*T,per:b.per||150,ph:b.ph||0});},
  wall(h,n=3,o={}){room(c,n,RH+h);f-=h;ground(c,n);if(!out)for(let y=f;y<f+h+1;y++)for(let x=c;x<c+n;x++)set(x,y,'#');foes(o.foes,c);c+=n;},
  drop(h,n=3,o={}){f+=h;room(c,n,RH+h);ground(c,n);foes(o.foes,c);c+=n;},
  // ---- New Bark City. car = a wreck to climb over, jets = pits full of burst hydrants (or one that throws you up a wall), shaft = kick your way up
  car(dx,o={}){const x=c+dx,w=o.w||5;for(let i=0;i<w;i++)for(let j=0;j<2;j++)if(j===0||i>0&&i<w-1)set(x+i,f-1-j,'X');things.push({k:'prop',i:'1',car:o.col||0,x:(x+w/2)*T,y:f*T,w:w*T,dir:o.dir||1});},
  prop(i,dx,up=0,dir=1){things.push({k:'prop',i:String(i),x:(c+dx+.5)*T,y:(f-up)*T,dir});},
  jets(n,o={}){P.pit(n,o);const x0=c-n;for(const [dx,ph=0,h=9] of o.j){set(x0+dx,f,'=');for(let y=f+1;y<H;y++)set(x0+dx,y,'|');things.push({k:'jet',x:(x0+dx+.5)*T,y:f*T,h:h*T,per:o.per||150,len:o.len||84,ph});}},
  lift(h,o={}){const w=o.w||7;room(c,w,h+RH);ground(c,w);things.push({k:'jet',x:(c+w-1.8)*T,y:f*T,h:(h+1.6)*T,per:o.per||170,len:o.len||104,ph:o.ph||0,big:1});foes(o.foes,c);f-=h;c+=w;room(c,2);ground(c,2);c+=2;},
  shaft(h,o={}){const w=o.w||4,nf=f-h;room(c,w+1,h+RH);ground(c,w+1);for(let y=nf-2;y<f-4;y++)set(c,y,'#');foes(o.foes,c);for(const [i,dx,u=0] of o.items||[])item(i,c+dx,f-u);f=nf;c+=w+1;room(c,2);ground(c,2);c+=2;},
  talk(id,dx=0){things.push({k:'talk',id,x:(c+dx)*T,y:f*T});},
  // the road shuts, a big one comes down, and takes the road with it: a hall under it to climb out of
  ambush(n=22,o={}){room(c,n);ground(c,n);const D=o.depth||8;for(let x=c+3;x<c+n-3;x++)for(let y=f+2;y<f+D;y++){set(x,y,' ');BK[y][x]='y';}things.push({k:'ambush',x:(c+(o.at||8))*T,y:f*T,L:c*T,R:(c+n)*T,F:f*T,D:D*T,c0:c+3,c1:c+n-3});c+=n;},
  eatOn(){zone={ex:c};},eatOff(){things.push({k:'eater',x:(zone.ex+2)*T,x1:c*T,y:f*T,F:f*T});zone=null;},
  gloom(d,dx=0){things.push({k:'gloom',d,x:(c+dx)*T,y:f*T});},
  hintLow(s,n=9,dx=0){P.hint(s,n,dx);things[things.length-1].low=1;},
  hint(s,n=9,dx=0){things.push({k:'hint',s,x:(c+dx)*T,y:f*T,w:n*T});},
  // ---- Loki's level: a room that shuts until the swarm is gone, the run from the dragon, the cages
  swarm(n,o={}){P.flat(n,o);things.push({k:'swarm',x:(c-n)*T,y:f*T,F:f*T,w:n*T,count:o.count||14,kinds:o.kinds||['vacling'],max:o.max});},
  intro(dx){things.push({k:'intro',x:(c+dx)*T,y:f*T});},
  chaseOn(){zone={cx:c};},chaseOff(){things.push({k:'chase',x:zone.cx*T,x1:(c-2)*T,y:f*T});zone=null;},
  outro(n){P.flat(n);things.push({k:'outro',x:(c-n+6)*T,cx:(c-n/2)*T,y:f*T});},
  capsule(part){P.flat(9);things.push({k:'capsule',part,x:(c-4.5)*T,y:f*T});},
  // where Loki hid the other pieces (armour.js): always beside the way, never on it; who only runs to the right doesn't see it. A chamber of its own, 8 wide, 6 high
  pod(kind){const cham=(x,y)=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++){set(x+i,y-1-j,' ');BK[y-1-j][x+i]=String.fromCharCode(97+j);}for(let i=-1;i<9;i++)set(x+i,y,'#');},/* a room nobody sees: solid ground until its cracked wall (column wx) is shot open */vault=(x,y,wx)=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++)set(x+i,y-1-j,'#');things.push({k:'vault',x:x*T,y:(y-6)*T,w:8,h:6,wx});},at=(x,y)=>things.push({k:'capsule',hid:1,part:'next',x:(x+.5)*T,y:y*T}),box=(x0,x1,y0,y1)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,'#');},hole=(x0,x1,y0,y1)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){set(x,y,' ');if(BK[y])BK[y][x]='y';}};
   if(kind==='crack'){// a pit that isn't one: its floor is close, and the wall on the left has a crack (a charged shot)
    const n=14;P.flat(n,{bare:1});const x0=c-n;box(x0-1,c-1,f,f+8);hole(x0+9,x0+11,f,f+6);cham(x0,f+7);for(let y=f+4;y<f+7;y++)set(x0+8,y,'%');for(let y=f;y<f+7;y++)set(x0+11,y,'H');at(x0+3,f+7);vault(x0,f+7,x0+8);item('shard',x0+10,f+6);}
   else if(kind==='chimney'){// two ledges that lead nowhere: a hole in the ceiling over them, up by wall kicks
    const n=12;P.flat(n,{bare:1,plats:[[2,3,3],[6,6,3]]});const x0=c-n,top=f-RH;box(x0-1,c-1,top-9,top-1);hole(x0+7,x0+9,top-9,top-1);cham(x0-1,top-3);box(x0-2,x0-2,top-9,top-3);set(x0+7,top-3,'#');for(let y=top-8;y<top-3;y++){set(x0+7,y,' ');if(BK[y])BK[y][x0+7]='b';}at(x0+2,top-3);item('shard',x0+8,top-2);}
   else if(kind==='cellar'){// planks that give way, a cellar under the street; the way out is the ladder, the way on is behind the wall
    const n=16;P.flat(n,{bare:1});const x0=c-n;box(x0-1,c-1,f,f+8);hole(x0+8,x0+12,f+1,f+6);for(let i=8;i<13;i++)set(x0+i,f,i===12?'=':'C');for(let y=f;y<f+7;y++)set(x0+12,y,'H');for(let i=8;i<13;i++)set(x0+i,f+7,'#');cham(x0-1,f+7);for(let y=f+4;y<f+7;y++)set(x0+7,y,'%');at(x0+2,f+7);vault(x0-1,f+7,x0+7);item('shard',x0+10,f+6);}
   else{// far: a shelf on the other side, only for somebody who dashes once more in the air
    const n=17;room(c,n,RH+5);ground(c,n);box(c,c+1,f-5,f-1);set(c-1,f-3,'=');box(c+9,c+17,f-RH-6,f-7);cham(c+9,f-7);for(let y=f-12;y<f-7;y++){set(c+8,y,' ');set(c+9,y,' ');}at(c+12,f-7);item('shard',c+5,f-9);c+=n;}},
  mid(k,o={}){P.boss(k,{...o,mid:1});const g=things[things.length-1],x=Math.round(g.R/T);for(let i=0;i<4;i++)for(let y=f-3;y<f;y++)if(i){set(x+i,y,' ');}for(let y=f-3;y<f;y++)set(x,y,' ');if(!out)for(let i=0;i<4;i++)for(let y=f-3;y<f;y++)BK[y][x+i]='y';if(out)for(let i=0;i<4;i++)for(let y=f;y<H;y++)set(x+i,y,'#');things.push({k:'gate',exit:1,x:x*T,y:(f-3)*T,w:T,h:3*T});RH=R.rh||9;},
 // the prisoner: on a ledge off the way, somebody the winner may keep
  cage(o={}){const n=o.n||8;room(c,n,RH+3);ground(c,n);for(let i=0;i<3;i++)set(c+4+i,f-(o.up||6),'#');set(c+1,f-3,'=');set(c+2,f-3,'=');things.push({k:'cage',x:(c+5.5)*T,y:(f-(o.up||6))*T,hp:6});c+=n;},
  // ---- the nine worlds (engines/mega/worlds.js)
  // an elevator: h rows up on a floor that lifts off when you stand on it. half = [[rows up, 'L'|'R']] laser gates over one half: stand in the other. alc = [rows up, item] a niche in the left wall
  elev(h,o={}){const w=o.w||9,nf=f-h;room(c,w,h+RH);ground(c,w);for(let i=0;i<w;i++){set(c+i,f,' ');set(c+i,f+1,'#');}things.push({k:'mover',route:[[0,-h]],v:o.v||.95,x:c*T,y:f*T,w:w*T,h:8,look:'lift'});
   for(const [u,s,n] of o.half||[]){const len=n||Math.ceil(w/2);things.push({k:'beam',hz:true,x:(s==='L'?c:c+w-len)*T,y:(f-u)*T,len2:len*T,h:4,per:100,len:100,ph:0});}
   for(const [u,i] of o.alc||[]){for(let x=c-5;x<c;x++)for(let y=f-u-4;y<f-u;y++){set(x,y,' ');BK[y][x]='c';}for(let x=c-5;x<c;x++)set(x,f-u,'#');item(i,c-4,f-u);}
   for(let y=nf;y<f+1;y++)set(c+w,y,'#');foes(o.foes,c);for(const [i,dx,u=0] of o.items||[])item(i,c+dx,f-u);f=nf;c+=w;room(c,2);ground(c,2);c+=2;},
  // a cart over a chasm: hills = [[tiles along, tiles up]]; jump off before the end, the last gap swallows it
  cart(n,o={}){P.pit(n,o);const x0=c-n,y0=f,hills=o.hills||[[n-7,0]];let up=0,hi=0;for(const [,u] of hills){up+=u;hi=Math.max(hi,up);}for(let x=x0;x<x0+n;x++)for(let y=f-RH-hi;y<f-RH;y++){if(!out)set(x,y,' ');if(BK[y])BK[y][x]=out?'z':'i';}
   things.push({k:'mover',route:hills.map(([a,u])=>[a,-u]),v:o.v||1.75,x:x0*T,y:f*T,w:(o.w||4)*T,h:8,look:o.look||'cart'});if(up){f-=up;void y0;}},
  zap(n,o={}){P.flat(n,o);things.push({k:'zap',x:(c-n)*T,x1:c*T,y:f*T,per:o.per||170,v:o.v||2,dir:o.dir||-1,ph:o.ph||0});if(o.two)things.push({k:'zap',x:(c-n)*T,x1:c*T,y:f*T,per:o.per||170,v:o.v||2,dir:o.dir||-1,ph:(o.ph||0)+(o.per||170)/2});},
  elite(k,o={}){const n=o.n||18;P.flat(n,{bare:1,plats:o.plats});things.push({k:'elite',f:k,hp:o.hp,x:(c-n+4)*T,y:f*T,F:f*T,L:(c-n)*T,R:c*T});},
  // inside the bag: whirls of dust that carry you over a hole; things of home that slip his mind (keep = how many weapons stay); people who stand there
  whirls(n,o={}){P.pit(n,o);const x0=c-n;for(const [dx,ph=0,h=9] of o.j)things.push({k:'jet',look:'dust',x:(x0+dx+.5)*T,y:(f+3)*T,h:(h+3)*T,per:o.per||190,len:o.len||130,ph});},
  forget(keep,id,n=9){P.flat(n,{bare:1});things.push({k:'forget',keep,id,x:(c-n+4)*T,y:f*T});},
  hush(song,dx=0){things.push({k:'hush',song,x:(c+dx)*T,y:f*T});},
  crowd(n,m=n,i0=0){P.flat(n,{bare:1});for(let i=0;i<m;i++)things.push({k:'crowd',i:i+i0,x:(c-n+1+(i+.5)*(n-2)/m)*T+((i*37)%11-5),y:f*T,far:(i+i0)%3});},
  finish(dx=-3){things.push({k:'finish',x:(c+dx)*T,y:f*T});},
  huntOn(look){zone={hx:c,look};},huntOff(){things.push({k:'eater',look:zone.look,keep:!['light','quiet'].includes(zone.look),x:(zone.hx+2)*T,x1:c*T,y:f*T,F:f*T});zone=null;},
  // secrets. kick = up between two pillars with wall kicks, onto the right one. cell = a box on a ledge whose front only a charged shot opens
  kick(i,o={}){const u=o.up||9,n=10;room(c,n,u+5);ground(c,n);for(let y=f-u+1;y<f-3;y++)set(c+2,y,'#');for(let y=f-u;y<f-3;y++)for(let x=c+6;x<c+9;x++)set(x,y,'#');item(i,c+7,f-u);c+=n;},
  cell(i,o={}){const n=9;room(c,n,RH+1);ground(c,n);for(let x=c+2;x<c+8;x++){set(x,f-3,'#');set(x,f-6,'#');}for(let y=f-6;y<f-2;y++)set(c+7,y,'#');for(const y of [f-5,f-4])set(c+4,y,'%');item(i,c+5,f-3);for(let j=0;j<1;j++)set(c+1,f-3,'=');void o;c+=n;},
  // ---- THE BIG MOMENTS (engines/mega/moments.js says what happens in each): only the rooms are here
  plunge(d,o={}){const w=9,x0=c,nf=f+d;room(c,w,RH+5);ground(c,w);for(let y=f;y<nf;y++)for(let i=0;i<w;i++){set(x0+i,y,' ');BK[y][x0+i]=String.fromCharCode(97+(nf-1-y)%9);}ground(c,w,nf);for(let i=0;i<w;i++)BK[f][x0+i]='a';
   things.push({k:'mover',own:1,id:'plunge',x:x0*T,y:f*T,w:w*T,h:8,look:'lift'},{k:'moment',m:'plunge',x:x0*T,y:f*T,F:f*T,w:w*T,y1:nf*T,b:(o.b||[]).map(([r,s,n])=>{const len=(n||5)*T,L=s==='L';return {y:(f+r)*T,x0:L?x0*T:(x0+w)*T-len,x1:L?x0*T+len:(x0+w)*T};})});for(let y=f-RH-5;y<nf-3;y++)set(x0+w,y,'#');f=nf;c+=w;room(c,3);ground(c,3);for(let y=nf-RH;y<nf-4;y++)set(c,y,'#');c+=3;},
  wheel(o={}){const n=74,x0=c,H0=13;room(c,n,H0);ground(c,n);const pit=(x,w,d=0)=>{for(let i=0;i<w;i++)for(let y=f;y<(d?f+d:out?H:f+4);y++){set(x0+x+i,y,' ');BK[y][x0+x+i]='y';}if(!d&&!out)for(let i=0;i<w;i++)for(let y=f+4;y<H;y++)set(x0+x+i,y,' ');},blk=(x,w,h)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(x0+x+i,f-1-j,'#');};
   pit(17,3);blk(25,1,1);blk(31,2,2);pit(38,3);blk(45,1,1);pit(50,3);blk(56,2,2);pit(64,3,2);for(let i=0;i<3;i++)for(let j=0;j<H0;j++)set(x0+68+i,f-1-j,'#');things.push({k:'moment',m:'wheel',x:x0*T,y:f*T,F:f*T,R:37,x1:(x0+68)*T,c1:x0+68,cw:3,ch:7},{k:'hint',s:'DOWN! Into the gap, and let it roll over you',x:(x0+57)*T,y:f*T,w:11*T,m:'wheel'});c+=n;void o;},
  cycle(o={}){const n=200,x0=c;room(c,n,RH);ground(c,n);const pit=(x,w)=>{for(let i=0;i<w;i++)for(let y=f;y<H;y++){set(x0+x+i,y,' ');if(!out&&y<f+4)BK[y][x0+x+i]='y';}},blk=(x,w,h)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(x0+x+i,f-1-j,'#');},bar=x=>things.push({k:'beam',hz:true,x:(x0+x)*T,y:f*T-17,len2:3*T,h:4,per:100,len:100,ph:0});
   pit(18,4);blk(32,1,1);bar(45);pit(69,5);blk(84,1,2);bar(107);pit(118,6);blk(134,1,1);bar(157);blk(169,1,2);pit(184,10);things.push({k:'moment',m:'cycle',x:(x0+4)*T,y:f*T,F:f*T,x1:(x0+183)*T,karts:[65,103,153].map(x=>({x:(x0+x)*T}))});c+=n;void o;},
  breach(o={}){const n=44,x0=c,h=RH-1;room(c,n,h);ground(c,n);for(const [x,q=2] of o.b||[[11],[18],[25,1],[31],[38]])for(let j=0;j<q;j++)set(x0+x,f-1-j,'#');things.push({k:'moment',m:'breach',x:x0*T,y:f*T,F:f*T,x1:(x0+n-1)*T,h});c+=n;},
  convoy(o={}){const n=168,x0=c,d=5,w=9;P.flat(4,{bare:1});room(c,n,RH+2);for(let x=c;x<c+n;x++){for(let y=f;y<f+d;y++){set(x,y,' ');BK[y][x]='z';}for(let y=f+d;y<(out?H:f+d+1);y++)set(x,y,'#');}let x=c;for(let i=0;i<5;i++){things.push({k:'mover',own:1,id:'convoy',look:'truck',ph:i*100,x:x*T,y:f*T,w:w*T,h:14});x+=w+[3,3,4,3,3][i];}
   things.push({k:'moment',m:'convoy',x:c*T,y:f*T,F:f*T,deep:d*T,x1:(c+n)*T});c+=n;P.flat(6,{bare:1});void x0;void o;},
  duel(o={}){const n=22,x0=c;room(c,n,RH+4);ground(c,n);things.push({k:'moment',m:'duel',x:x0*T,y:f*T,F:f*T,x1:(x0+n)*T,len:13*T,tower:!have||have('tower')});c+=n;void o;},
  // out through the airlock: a room, then nothing (22 rows of it), then a hatch
  airlock(o={}){const h=RH-2,x0=c,W2=o.n||44,up=9,dn=9;room(c,14,h);ground(c,14);const c0=c,c1=c+14;c+=14;for(let i=0;i<2;i++)for(let y=f-h;y<f;y++){set(c+i,y,'#');BK[y][c+i]='c';}c+=2;const top=f-h-up,bot=f+dn;for(let x=c;x<c+W2;x++)for(let y=top;y<bot;y++){set(x,y,' ');BK[y][x]='o';}
   for(const [x,y,w,hh] of o.r||[[7,-12,4,3],[12,2,5,3],[19,-6,3,5],[24,-15,5,3],[27,3,4,4],[33,-9,4,3],[37,1,4,3]])for(let i=0;i<w;i++)for(let j=0;j<hh;j++)set(c+x+i,f+y+j,'#');for(const [x,y] of o.m||[[10,-5],[16,-11],[17,5],[23,-2],[30,-13],[31,-4],[35,6],[40,-6]])things.push({k:'foe',f:'mine',x:(c+x+.5)*T,y:(f+y)*T});
   const f2=f-(o.up??2);c+=W2;const xh=c;things.push({k:'moment',m:'airlock',x:x0*T,y:f*T,F:f*T,F2:f2*T,c0,c1,h,top:top*T,bot:bot*T,x1:xh*T,xs:(c1+2)*T});f=f2;room(c,8,h);ground(c,8);c+=8;for(let y=f-h;y<f;y++)if(BK[y])for(let i=0;i<2;i++)set(xh+i,y,' ');},
  tanker(o={}){const n=16,w=o.n||44;P.flat(n,{bare:1});const x0=c-n,x0r=c;room(c,w,RH);for(let x=c;x<c+w;x++)for(let y=f;y<f+4;y++){set(x,y,'~');if(!out)BK[y][x]='y';}for(const [dx,q] of o.b||[[12,1],[21,2],[31,1]])for(let j=0;j<q;j++)set(c+dx,f-1-j,'#');c+=w;things.push({k:'moment',m:'tanker',x:x0*T,y:f*T,F:f*T,x0r:x0r*T,x1:c*T});P.flat(5,{bare:1});},
  hunter(o={}){const n=52,x0=c,H0=14;room(c,n+20,H0);ground(c,n+20);for(const [x,w] of o.r||[[10,4],[19,4],[28,3],[37,4],[45,3]]){for(let i=0;i<w;i++)set(x0+x+i,f-4,'#');}things.push({k:'moment',m:'hunter',x:x0*T,y:f*T,F:f*T,x1:(x0+n)*T,x2:(x0+n+20)*T});c+=n+20;void o;},
  // a street on two floors: whoever goes below meets the machines, whoever stays above needs to jump. L = [dx, w] of the upper floor
  decks(n,o={}){room(c,n,RH+4);ground(c,n);for(const [dx,w] of o.up||[])for(let i=0;i<w;i++)set(c+dx+i,f-4,'=');for(const dx of o.lad||[])for(let y=f-4;y<f;y++)set(c+dx,y,'H');foes(o.foes,c);for(const [dx,h,w=1] of o.blocks||[])for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(c+dx+i,f-1-j,'#');for(const [dx,w] of o.spikes||[])for(let i=0;i<w;i++)set(c+dx+i,f-1,'^');for(const [i,dx,u=0] of o.items||[])item(i,c+dx,f-u);c+=n;},
  // the doors shut until everybody in here is scrap. L = waves of [machine, tiles in, tiles up]
  rush(n,L){const x0=c;room(c,n,RH+1);ground(c,n);for(const [dx,up,w] of [[3,3,3],[n-6,3,3]])for(let i=0;i<w;i++)set(c+dx+i,f-up,'=');things.push({k:'rush',x:(x0+3)*T,y:f*T,F:f*T,L:x0*T,R:(x0+n)*T,waves:L.map(a=>a.map(([k,dx,up=0])=>[k,(x0+dx+.5)*T,(f-up)*T]))});c+=n;},
  when(k,a,b){for(const [n,...q] of won.includes(k)?a:b)P[n](...q);},
  shard(x,up){item('shard',c+x,f-up);},item(i,x,up=0){item(i,c+x,f-up);},
  flag(){P.flat(5);things.push({k:'flag',x:(c-2.5)*T,y:f*T});},
  zoneOn(z){zone={x0:c,...z};},zoneOff(){zones.push({...zone,x1:c});zone=null;},
  rh(v){RH=v;},
  boss(k,o={}){const n=o.n||21;P.flat(4,{bare:1,items:o.pre||[['en-big',1],['hp-small',2]]});const h=RH;room(c,1,3);ground(c,1);for(let y=out?0:f-h-2;y<f-3;y++)set(c,y,'#');const gx=c;c+=1;RH=o.h||10;room(c,n);ground(c,n);for(const [dx,up,w=3] of o.plats||[])for(let i=0;i<w;i++)set(c+dx+i,f-up,'=');for(let y=out?0:f-RH-3;y<=f;y++)for(let i=0;i<4;i++)set(c+n+i,y,'#');things.push({k:'gate',x:gx*T,y:(f-3)*T,w:T,h:3*T,boss:k,mid:o.mid,talk:o.talk,L:c*T,R:(c+n)*T,F:f*T});c+=n+4;}};
 P.flat(5);const start=[3,f-1];mark('start');// the garrison (R.gar = [machines on the ground, machines in the air]): a stage of the real thing has somebody on nearly every screen, so whatever stands empty in the list gets
 // one or two of the world's own machines, always with room to land and never while something hunts you. {bare:1} keeps a piece empty.
 let gi=0,ai=0,hunted=0,quietFor=0;const garrison=(n,a)=>{if(n==='huntOn')hunted=1;if(n==='huntOff')hunted=0;if(!R.gar||hunted||typeof a[0]!=='number'||a[1]?.bare)return a;const [m,o={}]=a,F=[...(o.foes||[])],[GR,AI]=R.gar,had=F.length;
  if(n==='flat'||n==='belt'){const busy=[...F.map(q=>q[1]),...(o.blocks||[]).flatMap(q=>[q[0],q[0]+(q[2]||1)-1]),...(o.brk||[]).map(q=>q[0]),...(o.spikes||[]).flatMap(q=>[q[0],q[0]+(q[1]||1)])],want=m>=9?2:m>=6?1:0;for(let x=m-2;x>=4&&F.length<want;x--)if(!busy.some(b=>Math.abs(b-x)<4)){F.push([GR[gi++%GR.length],x]);busy.push(x);}}
  else if('pit crumble vanish beams press'.split(' ').includes(n)&&m>=(n==='pit'?5:n==='crumble'?6:9)&&!F.length)F.push([AI[ai++%AI.length],Math.round(m*.7),n==='beams'||n==='press'?4:5]);
  quietFor=F.length?0:quietFor+1;return F.length===had?a:[m,{...o,foes:F},...a.slice(2)];};
 const SHOW='plunge wheel cycle breach convoy duel airlock tanker hunter'.split(' '),NEED=require('src/engines/mega/moments.js').NEEDS,LIST=R.p.flatMap(q=>q[0]==='moment'?(have&&NEED[q[1]]&&!have(NEED[q[1]])?q[3]||[]:[[q[1],...(q[1]==='plunge'?[q[2].d]:[]),q[2]]]):[q]);/* ['moment', which, {…}, [what stands there until its picture is painted]] */void SHOW;
 for(const [n,...a0] of LIST){const a=garrison(n,a0);P[n](...a);if(!'shard item zoneOn zoneOff rh car prop talk hint hintLow intro chaseOn chaseOff eatOn eatOff gloom huntOn huntOff hush finish'.split(' ').includes(n)&&n!=='boss')mark(n);}
 // trim to what is used
 let x1=c+1,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<x1;x++)if(BK[y][x]!==' '){y0=Math.min(y0,y);y1=Math.max(y1,y);}y0=Math.max(0,y0-(R.last?16:4));y1=Math.min(H,y1+(R.last?24:5));/* a pit is dark all the way down */for(let y=1;y<y1;y++)for(let x=0;x<x1;x++)if(BK[y][x]===' '&&G[y][x]===' '&&BK[y-1][x]==='y')BK[y][x]='y';const up=y0*T;for(const q of things){for(const k of ['bot','F2'])if(q[k]!=null)q[k]-=up;for(const b of q.b||[])if(b.y!=null)b.y-=up;for(const g of q.waves||[])for(const m of g)m[2]-=up;q.y-=up;if(q.F!=null)q.F-=up;if(q.y1!=null)q.y1-=up;if(q.top!=null)q.top-=up;}
 const fin=R.white?{F:(f-y0)*T,x0:2*T,x1:c*T}:{};/* one bare floor: engines/mega/white.js */
 return {...R,...fin,map:G.slice(y0,y1).map(r=>r.slice(0,x1).join('')),back:BK.slice(y0,y1).map(r=>r.slice(0,x1).join('')),things,zones,start:[start[0],start[1]-y0],way:way.map(([a,b,n])=>[a,b-y0,n])};}
Object.assign(exports,{build});
