// Vanderpump Rules: Last Call at SUR rules (pure). Guests sit down, order, and lose patience. The mat holds one drink at a time:
// pick(w,seat) puts down the glass, pour(w,bottle)/stop(w) fill it to the lines, shake(w,k) if it's a shaken one, garnish(w,k) finishes and sends it over.
// Drama walks in now and then (choose(w,i)); it costs seconds and fills the ratings bar: a full bar = ten seconds of double tips.
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const D=(id,name,glass,parts,shake,garn,price)=>({id,name,glass,parts,shake,garn,price});
const DRINKS=[
 D('rose','The Rosé Coloured Glass','flute',[['rose',.9]],0,'rose',9),
 D('cape','Cape Crusader','highball',[['vodka',.35],['cranberry',.55]],0,'lime',10),
 D('cosmo','Cosmopolitics','martini',[['vodka',.45],['cranberry',.27],['lime',.18]],1,'lime',13),
 D('dirty','Dirty Laundry','martini',[['gin',.62],['vermouth',.26]],1,'olive',13),
 D('gimlet','Gimme a Gimlet','coupe',[['gin',.55],['lime',.33]],1,'lime',12),
 D('swan','Swan Dive','goblet',[['gin',.28],['soda',.6]],0,'rose',12),
 D('marg','Margarita Time-Out','rocks',[['tequila',.42],['lime',.26],['syrup',.18]],1,'lime',14),
 D('mojito','Mo’ Jito, Mo’ Problems','highball',[['rum',.32],['lime',.18],['syrup',.12],['soda',.28]],0,'mint',15),
 D('villa','Villa Rosy','flute',[['syrup',.16],['rose',.72]],0,'cherry',12),
 D('spritz','Spritz Happens','goblet',[['rose',.42],['vermouth',.2],['soda',.28]],0,'mint',14),
 D('goat','The Goat Cheese Martini','martini',[['vodka',.64],['vermouth',.24]],1,'ball',16),
 D('lav','Lavender Menace','coupe',[['gin',.46],['syrup',.18],['lime',.24]],1,'cherry',15),
 D('old','Good As Old','rocks',[['rum',.62],['syrup',.2]],0,'cherry',13),
 D('paloma','Pass the Paloma','highball',[['tequila',.3],['lime',.22],['soda',.38]],0,'olive',14),
 D('reunion','The Reunion Special','goblet',[['vodka',.17],['gin',.17],['rum',.17],['tequila',.17],['cranberry',.2]],1,'ball',26)];
const BY=Object.fromEntries(DRINKS.map(d=>[d.id,d]));
// nights: guests, seconds between them, seconds of patience, seats, what they drink, what goes wrong
const NIGHTS=[
 {bar:'sur',name:'First Shift',say:'Hold a bottle to pour, let go at the line. Nobody told you that. Nobody tells you anything here.',n:7,gap:7.5,pat:34,seats:2,d:['rose','cape'],tw:''},
 {bar:'sur',name:'Shaken',say:'When the shaker comes out, shake it. Look good while you do.',n:9,gap:7,pat:32,seats:3,d:['rose','cape','cosmo','dirty'],tw:''},
 {bar:'sur',name:'The Boss Is In',say:'The owner sits at the bar tonight. She pays double and forgets nothing.',n:10,gap:6.6,pat:30,seats:3,d:['cosmo','dirty','gimlet','cape'],tw:'vip'},
 {bar:'sur',name:'Two For One',say:'Happy hour. Happy for them.',n:14,gap:4.8,pat:32,seats:4,d:['rose','cape','gimlet','goat','cosmo'],tw:'rush'},
 {bar:'garden',name:'Swans on the Terrace',say:'The garden is open. Pink everything. Mind the swan.',n:12,gap:5.8,pat:30,seats:3,d:['swan','spritz','villa','mojito'],tw:''},
 {bar:'garden',name:'Somebody Tidied Up',say:'A well-meaning person has reorganised your bottles. They will do it again.',n:13,gap:5.6,pat:30,seats:4,d:['mojito','marg','swan','rose','lav'],tw:'swap'},
 {bar:'garden',name:'Candlelight',say:'The fairy lights are out. It is romantic until you need the lime.',n:13,gap:5.4,pat:29,seats:4,d:['spritz','lav','marg','villa'],tw:'dark'},
 {bar:'garden',name:'White Party',say:'Three hundred guests in white. You have cranberry juice.',n:17,gap:4.2,pat:29,seats:4,d:['cape','mojito','spritz','swan','marg'],tw:'rush'},
 {bar:'tom',name:'Opening Night',say:'New lounge, four hundred light bulbs, no storage.',n:14,gap:5.2,pat:28,seats:4,d:['old','paloma','dirty','marg'],tw:'vip'},
 {bar:'tom',name:'The Extras',say:'Every drink comes with a performance now.',n:15,gap:5,pat:27,seats:4,d:['old','goat','lav','paloma','mojito'],tw:'swap'},
 {bar:'tom',name:'See You Next Tuesday',say:'A tribute band, a broken lamp and a birthday cake with legs.',n:17,gap:4.5,pat:27,seats:4,d:['old','paloma','cosmo','marg','swan'],tw:'dark'},
 {bar:'sur',name:'The Reunion',say:'Everybody is here. Nobody is speaking. All of them are thirsty.',n:20,gap:4,pat:28,seats:4,d:['reunion','goat','lav','mojito','cosmo','old'],tw:'all'}];
const UPS={jigger:0,shaker:0,candles:0,door:0};
// what the staff walks up with: [who says it, line, [answer, seconds lost, ratings, tip], [answer, ...]]
const GOSSIP=[['Somebody wore my sweater. MY sweater. To MY birthday.','Tell me everything',5,.4,0,'I have four cocktails open',0,.08,4],['The DJ played his own song again. Twice.','Was it good though?',4,.34,0,'Shocking. Table nine.',0,.08,4],['Who ate the staff goat cheese balls? I counted them.','It was me',3,.45,-6,'It was the swan',1,.2,0],['I am NOT talking to them. Can you tell them that?','Deliver the message',6,.5,0,'Tell them yourself',0,.1,4],['There is a group chat. You are not in it.','Read it to me',5,.42,0,'Good',0,.06,6],['I am thinking of starting a podcast.','What about?',5,.36,0,'No',0,.14,6],['Somebody threw a drink. It was yours. It was very good.','Take a bow',2,.36,0,'That’s fourteen dollars',0,.1,14],['My photo on the wall is smaller than theirs. I measured.','Measure it again together',6,.48,0,'Use the big photo',1,.2,0],['We are having a meeting about the meeting in the alley.','I’ll be right there',7,.6,0,'I’m on the clock',0,.08,6],['Do you think I overreacted? Be honest. But also be nice.','Honestly? Yes.',2,.5,-4,'You were perfect',1,.22,4]].map(([say,a,as,ar,at,b,bs,br,bt])=>({say,o:[[a,as,ar,at],[b,bs,br,bt]]}));
const ev=(w,...e)=>{w.ev.push(e);},has=(w,t)=>w.N.tw===t||w.N.tw==='all';
function make(n,{seed=1,up=UPS,big=false}={}){const N=NIGHTS[n%NIGHTS.length],R=rng(seed*733+n*17),bottles=[...new Set(N.d.flatMap(d=>BY[d].parts.map(p=>p[0])))],garn=[...new Set(N.d.map(d=>BY[d].garn))];for(const x of ['vodka','lime','soda','rum'])if(bottles.length<5&&!bottles.includes(x))bottles.push(x);for(const x of ['lime','cherry','mint'])if(garn.length<3&&!garn.includes(x))garn.push(x);
 return {n,N,up:{...UPS,...up},rand:R,t:0,ev:[],left:N.n,next:.6,seats:Array.from({length:N.seats},()=>null),sel:-1,mat:null,on:null,tips:0,served:0,walked:0,perfect:0,combo:0,best:0,rate:0,hot:0,bottles,garn,drama:null,dramaT:12+R()*8,busy:0,swapT:14,dark:0,darkT:9,id:1,vip:has({N},'vip')?Math.floor(N.n*.4):-1,over:null,q:[],big};}
const goal=n=>{const N=NIGHTS[n%NIGHTS.length],avg=N.d.reduce((a,d)=>a+BY[d].price,0)/N.d.length;return Math.round(N.n*avg*GOALK[n%NIGHTS.length]*1.22/5)*5;};
const GOALK=[.8,.85,.95,.9,.95,.95,.9,.9,.95,.95,.9,.85];
const stars=(w)=>{const g=goal(w.n);return w.tips>=g*1.5?3:w.tips>=g*1.25?2:w.tips>=g?1:0;};
function sit(w){const free=w.seats.map((g,i)=>g?-1:i).filter(i=>i>=0);if(!free.length)return false;const i=free[Math.floor(w.rand()*free.length)],no=w.N.n-w.left,vip=no===w.vip,d=w.N.d[Math.floor(w.rand()*w.N.d.length)];w.seats[i]={id:w.id++,no,look:Math.floor(w.rand()*10),d,pat:1,max:w.N.pat*(1+.12*w.up.door)*(vip?1.25:1),st:'in',t:0,vip,mood:'normal'};w.left--;ev(w,'sit',i,vip);if(w.sel<0||!w.seats[w.sel])pick(w,i);return true;}
function pick(w,i){const g=w.seats[i];if(!g||g.st==='out'||g.st==='got')return false;if(w.mat&&w.mat.seat!==i&&(w.mat.lv>0))return false;if(w.sel===i&&w.mat)return true;w.sel=i;w.mat={seat:i,d:g.d,parts:{},order:[],lv:0,st:'pour',shake:0,q:1,last:null,wrong:0};ev(w,'pick',i);return true;}
const R0=w=>BY[w.mat.d],need=(w,b)=>R0(w).parts.find(p=>p[0]===b)?.[1]||0,nextPart=w=>w.mat&&R0(w).parts.find(([b,v])=>(w.mat.parts[b]||0)<v*.86)?.[0];
function pour(w,b){if(!w.mat||w.mat.st!=='pour'||w.busy>0||w.over||w.on)return false;w.on=b;ev(w,'open',b);return true;}
function stop(w){const b=w.on,m=w.mat;w.on=null;if(!b||!m||m.st!=='pour')return;const v=need(w,b),got=m.parts[b]||0;if(!got)return;ev(w,'close',b);if(!v){m.q-=.34;m.wrong++;ev(w,'wrong',b);if(m.wrong>2||m.lv>=1)dump(w);return;}const e=got-v,tol=.03+.012*w.up.jigger;if(got<v*.86){return;}const p=Math.abs(e)<=tol;m.last={b,e,p,t:w.t};if(p){ev(w,'line',b,e);}else{m.q-=clamp((Math.abs(e)-tol)*2.6,.04,.4);ev(w,e>0?'over':'under',b,e);}if(!nextPart(w)){m.st=R0(w).shake?'shake':'garnish';ev(w,m.st);}}
function shake(w,k){const m=w.mat;if(!m||m.st!=='shake'||w.busy>0)return;m.shake+=k*(1+.35*w.up.shaker);if(m.shake>=1){m.st='garnish';ev(w,'garnish');}}
function garnish(w,k){const m=w.mat;if(!m||m.st!=='garnish'||w.busy>0)return false;if(k!==R0(w).garn){m.q-=.2;ev(w,'odd',k);}m.g=k;serve(w);return true;}
function serve(w){const m=w.mat,g=w.seats[m.seat],r=R0(w);if(!g){dump(w);return;}const q=clamp(m.q,0,1),flaw=q>=.97;w.served++;if(flaw){w.perfect++;w.combo++;}else if(q<.7)w.combo=0;w.best=Math.max(w.best,w.combo);const k=(.35+.65*q)*(.55+.45*g.pat)*(1+.1*Math.min(5,w.combo))*(1+.12*w.up.candles)*(g.vip?2:1)*(w.hot>0?2:1),tip=Math.max(1,Math.round(r.price*k*1.15));w.tips+=tip;g.st='got';g.t=0;g.q=q;g.mood=q>=.97?'win':q>.7?'silly':'sad';w.rate=Math.min(1,w.rate+(flaw?.05:0));ev(w,'serve',m.seat,tip,q,flaw,m.d);w.mat=null;w.sel=-1;auto(w);}
const auto=w=>{let b=-1;w.seats.forEach((g,i)=>{if(g&&g.st==='wait'&&(b<0||g.pat<w.seats[b].pat))b=i;});if(b>=0)pick(w,b);};
function dump(w){if(!w.mat||w.over)return;const i=w.mat.seat;w.on=null;ev(w,'dump');w.mat=null;w.sel=-1;if(w.seats[i]&&w.seats[i].st!=='got')pick(w,i);}
function choose(w,i){const d=w.drama;if(!d||d.done)return;const [,secs,r,t]=d.g.o[i];d.done=i+1;d.t=0;w.busy=secs*.55;w.on=null;w.rate=Math.min(1,w.rate+r);w.tips=Math.max(0,w.tips+t);ev(w,'told',i,t,secs);}
function step(w,dt){w.ev.length=0;if(w.over)return;w.t+=dt;if(w.hot>0){w.hot-=dt;if(w.hot<=0)ev(w,'cool');}else if(w.rate>=1){w.rate=0;w.hot=10;ev(w,'moment');}
 if(w.busy>0){w.busy-=dt;if(w.busy<=0)ev(w,'back');}
 const rush=(has(w,'rush'))&&w.left<w.N.n*.4;if(rush&&!w.rushed){w.rushed=1;ev(w,'rush');}w.next-=dt;if(w.left>0&&w.next<=0){if(sit(w))w.next=w.N.gap*(rush?.55:1)*(.8+w.rand()*.4);else w.next=.5;}
 w.seats.forEach((g,i)=>{if(!g)return;g.t+=dt;if(g.st==='in'){if(g.t>.7){g.st='wait';g.t=0;}}else if(g.st==='wait'){if(!w.god)g.pat-=dt/g.max*(w.mat?.seat===i&&w.mat.lv>0?.6:1);g.mood=g.pat>.5?'normal':g.pat>.22?'think':'angry';if(g.pat<=0){g.st='out';g.t=0;w.walked++;w.combo=0;w.tips=Math.max(0,w.tips-3);ev(w,'walk',i,g.vip);if(w.mat?.seat===i){w.mat=null;w.on=null;w.sel=-1;auto(w);}}}else if(g.t>(g.st==='got'?2.2:.9)){w.seats[i]=null;}});
 if(w.on&&w.mat){const m=w.mat,v=dt*.4;if(m.order[m.order.length-1]?.[0]!==w.on)m.order.push([w.on,0]);m.order[m.order.length-1][1]+=v;m.parts[w.on]=(m.parts[w.on]||0)+v;m.lv+=v;if(m.lv>=1.03){ev(w,'spill');m.q-=.25;stop(w);if(w.mat&&w.mat.st==='pour')dump(w);}}
 if(w.drama){w.drama.t+=dt;if(!w.drama.done&&w.drama.t>9){choose(w,1);}else if(w.drama.done&&w.drama.t>1.3)w.drama=null;}else if((w.dramaT-=dt)<=0&&w.left>0&&w.n>0){w.dramaT=16+w.rand()*9;w.drama={g:GOSSIP[Math.floor(w.rand()*GOSSIP.length)],t:0,who:Math.floor(w.rand()*1e6)};ev(w,'drama');}
 if(has(w,'swap')&&(w.swapT-=dt)<=0&&!w.on){w.swapT=15+w.rand()*6;for(let i=w.bottles.length-1;i>0;i--){const j=Math.floor(w.rand()*(i+1));[w.bottles[i],w.bottles[j]]=[w.bottles[j],w.bottles[i]];}ev(w,'swap');}
 if(has(w,'dark')&&(w.darkT-=dt)<=0){w.dark=w.dark?0:1;w.darkT=w.dark?4.5:9+w.rand()*6;ev(w,w.dark?'dark':'light');}
 if(!w.mat&&w.seats.some(g=>g?.st==='wait'))auto(w);
 if(!w.left&&w.seats.every(g=>!g)){w.over={won:w.tips>=goal(w.n)};ev(w,'closed');}}
// somebody else behind the bar (sk 0..1); mem = {}
function bot(w,sk,mem,dt){mem.t=(mem.t||0)-dt;if(w.drama&&!w.drama.done&&w.drama.t>1.4+(1-sk)){choose(w,w.rand()<.4?0:1);return;}const m=w.mat;if(!m||w.busy>0)return;if(w.on){const v=need(w,w.on),got=m.parts[w.on]||0;if(got>=v+mem.err){stop(w);mem.t=.16+.3*(1-sk);}return;}if(mem.t>0)return;if(m.st==='pour'){const b=nextPart(w);if(!b)return;mem.err=(w.rand()-.45)*.17*(1-sk)+.004;pour(w,b);}else if(m.st==='shake'){shake(w,.12+.06*sk);mem.t=.11;}else{const right=R0(w).garn;garnish(w,w.rand()<.06*(1-sk)?w.garn[0]:right);mem.t=.25+.4*(1-sk);}}
Object.assign(exports,{DRINKS,BY,NIGHTS,GOSSIP,UPS,make,step,pick,pour,stop,shake,garnish,dump,choose,bot,goal,stars,need,nextPart});
