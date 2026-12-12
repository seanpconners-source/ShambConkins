// Pac-Man rules and simulation (src/engines/pacMan.js draws it). Pure and seeded: Node-testable (tests/pac-sim.mjs).
// Units = tiles (28 x 31 mazes), one tick = 1/60 s. The arcade's numbers (from the Pac-Man Dossier, the public write-up
// of how the 1980 game works): speeds as a fraction of full speed (75.76 px/s = 9.47 tiles/s) per level, the
// scatter/chase timer per level, fright times and flashes, dot pauses, the ghost house (Pinky at once, Inky / Clyde by
// dot counters, a release timer, a global counter after a death), Elroy (Blinky speeds up near the end), the four ghost
// personalities (Blinky = you, Pinky = 4 tiles ahead with the 'up' quirk, Inky = Blinky's mirror through the spot 2 ahead
// of you, Clyde = you when far, his corner when within 8), ghosts never reverse on their own but all reverse when the
// mode changes, tie order up/left/down/right, tunnel slowdown, 200/400/800/1600 per energizer, fruit at 70 and 170
// dots, a bonus life at 10,000. The mazes are our own (three of them, Ms. Pac-Man style: they change with the level).
// Two players race in one maze (each eats dots for themselves; the ghosts chase whoever is nearer).
const MAZES=[
 {id:'A',name:"Paddy's Pub",spawnRow:23,rows:[
  '############################',
  '#..........................#',
  '#.#######.########.#######.#',
  '#o#######.########.#######o#',
  '#.........########.........#',
  '#.##.##################.##.#',
  '#.##.##################.##.#',
  '#.##....................##.#',
  '#....#.###.######.###.#....#',
  '######.###.######.###.######',
  '######.### ###### ###.######',
  '######.###        ###.######',
  '######.### ##--## ###.######',
  '######.### #HHHH# ###.######',
  'TTTTTT.    #HHHH#    .TTTTTT',
  '######.### #HHHH# ###.######',
  '######.### ###### ###.######',
  '######.              .######',
  '######.### ###### ###.######',
  '######.### ###### ###.######',
  '#..........######..........#',
  '#.########.######.########.#',
  '#.########.######.########.#',
  '#o...##.... .  . ....##...o#',
  '####.##.############.##.####',
  '####.##.############.##.####',
  '#.......##........##.......#',
  '#.########.######.########.#',
  '#.########.######.########.#',
  '#..........................#',
  '############################',
 ]},
 {id:'B',name:'The Upside Down',spawnRow:26,rows:[
  '############################',
  '#......##..........##......#',
  '#o####.##.########.##.####o#',
  '#.####.##.########.##.####.#',
  '#..........................#',
  '#.########################.#',
  '#.########################.#',
  '#.########################.#',
  '#..........######..........#',
  '###.######.######.######.###',
  '###.###### ###### ######.###',
  'TTT....              ....TTT',
  '######.### ##--## ###.######',
  '######.### #HHHH# ###.######',
  'TTTTTT.    #HHHH#    .TTTTTT',
  '######.### #HHHH# ###.######',
  '######.### ###### ###.######',
  '######.              .######',
  '######.### ###### ###.######',
  '######.### ###### ###.######',
  '#............##............#',
  '#.####.#####.##.#####.####.#',
  '#.####.#####.##.#####.####.#',
  '#o#..........##..........#o#',
  '#.#.######.######.######.#.#',
  '#.#.######.######.######.#.#',
  '#......##.. .  . ..##......#',
  '#.####.##.########.##.####.#',
  '#.####.##.########.##.####.#',
  '#..........................#',
  '############################',
 ]},
 {id:'C',name:'Dunder Mifflin',spawnRow:20,rows:[
  '############################',
  '#............##............#',
  '#.##.####.##.##.##.####.##.#',
  '#o##.####.##.##.##.####.##o#',
  '#.##.####.##.##.##.####.##.#',
  '#..........................#',
  '#.####.##.########.##.####.#',
  '#.####.##.########.##.####.#',
  '#.####.##.########.##.####.#',
  '#......##..######..##......#',
  '######.### ###### ###.######',
  '######.              .######',
  '######.### ##--## ###.######',
  '######.### #HHHH# ###.######',
  'TTTTTT.    #HHHH#    .TTTTTT',
  '######.### #HHHH# ###.######',
  '######.### ###### ###.######',
  '######.              .######',
  '######.### ###### ###.######',
  '######.### ###### ###.######',
  '#.......... .  . ..........#',
  '#.##.##.####.##.####.##.##.#',
  '#.##.##.####.##.####.##.##.#',
  '#.##.##.####.##.####.##.##.#',
  '#o...##......##......##...o#',
  '#.##.#####.######.#####.##.#',
  '#.##.#####.######.#####.##.#',
  '#.##.......######.......##.#',
  '#.########.######.########.#',
  '#..........................#',
  '############################',
 ]},
];
const W=28,H=31,FULL=75.75757625/8/60;   // tiles per tick at 100%
const SPEED=lv=>lv<=1?{pac:.8,pacF:.9,ghost:.75,ghostF:.5,tun:.4,el1:.8,el2:.85}:lv<=4?{pac:.9,pacF:.95,ghost:.85,ghostF:.55,tun:.45,el1:.9,el2:.95}:lv<=20?{pac:1,pacF:1,ghost:.95,ghostF:.6,tun:.5,el1:1,el2:1.05}:{pac:.9,pacF:.9,ghost:.95,ghostF:.6,tun:.5,el1:1,el2:1.05};
const FRIGHT=[6,5,4,3,2,5,2,2,1,5,2,1,1,3,1,1,0,1,0];
const frightOf=lv=>lv<=FRIGHT.length?FRIGHT[lv-1]:0;
const flashesOf=lv=>[9,12,13,15,16,18].includes(lv)?3:5;
const MODES=lv=>lv<=1?[7,20,7,20,5,20,5,1e9]:lv<=4?[7,20,7,20,5,1033,1/60,1e9]:[5,20,5,20,5,1037,1/60,1e9];   // scatter, chase, ...
const ELROY=lv=>lv<=1?20:lv<=2?30:lv<=5?40:lv<=8?50:lv<=11?60:lv<=14?80:lv<=18?100:120;
const FRUIT=[['cherry',100],['strawberry',300],['orange',500],['orange',500],['apple',700],['apple',700],['melon',1000],['melon',1000],['rocket',2000],['rocket',2000],['bell',3000],['bell',3000]];
const fruitOf=lv=>FRUIT[lv-1]||['key',5000];
const RELEASE=lv=>lv<=1?[0,0,30,60]:lv<=2?[0,0,0,50]:[0,0,0,0];   // personal dot limits (Blinky, Pinky, Inky, Clyde)
const mazeOf=lv=>MAZES[[0,0,1,1,1,2,2,2,2][(lv-1)%13]??((lv-1)%13<11?0:1)];
const INTERMISSION=lv=>({2:1,5:2,9:3,13:3,17:3})[lv]||0;
const DIRS={u:[0,-1],l:[-1,0],d:[0,1],r:[1,0]},ORDER=['u','l','d','r'],OPP={u:'d',d:'u',l:'r',r:'l'};
const HOUSE={door:[13.5,11.5],home:[[13.5,11.5],[13.5,14.5],[11.5,14.5],[15.5,14.5]],corner:[[W-3,-4],[2,-4],[W-1,H+1],[0,H+1]]};
function parse(m){const g=m.rows.map(r=>r.split(''));
 const at=(c,r)=>{if(r<0||r>=H)return '#';if(c<0||c>=W)return g[r][0]==='T'?'T':'#';return g[r][c];};
 const dots=new Set(),power=new Set();g.forEach((row,r)=>row.forEach((ch,c)=>{if(ch==='.'||ch==='o')dots.add(r*W+c);if(ch==='o')power.add(r*W+c);}));
 return {id:m.id,name:m.name,g,at,dots,power,total:dots.size,spawnRow:m.spawnRow};}
const PARSED=new Map();const maze=lv=>{const m=mazeOf(lv);if(!PARSED.has(m.id))PARSED.set(m.id,parse(m));return PARSED.get(m.id);};
// can pac / a ghost stand on (c,r)? ghosts also use the door when leaving or going home
const pacOpen=(M,c,r)=>{const ch=M.at(c,r);return ch==='.'||ch==='o'||ch===' '||ch==='T';};
const ghostOpen=(M,c,r,door)=>{const ch=M.at(c,r);return ch==='.'||ch==='o'||ch===' '||ch==='T'||door&&(ch==='-'||ch==='H');};
const wrapX=x=>x<-1?x+W+1:x>=W+1?x-W-1:x;   // the tunnel: a tile beyond each edge, then the other side
const tileOf=v=>Math.floor(v),center=v=>Math.floor(v)+.5;
function rng(seed){let s=0;for(const ch of String(seed))s=(s*31+ch.charCodeAt(0))>>>0;s=s||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}

// ---------------------------------------------------------------- the game
function makeGame({seed='pac',players=1,level=1,lives=3}={}){
 const g={seed,rand:rng(seed+':ghosts'),level,players,t:0,tick:0,phase:'ready',phaseT:2.2,pacs:[],ghosts:[],events:[],freeze:0,
  scores:Array(players).fill(0),lives:Array(players).fill(lives),bonus:Array(players).fill(false)};
 startLevel(g,level,true);return g;}
function startLevel(g,level,first=false){
 g.level=level;g.M=maze(level);g.dots=new Set(g.M.dots);g.power=new Set(g.M.power);g.eaten=0;g.fruit=null;g.fruitDone=[false,false];
 g.globalCounter=-1;g.idleT=0;resetActors(g);g.phase='ready';g.phaseT=first?4.2:2.2;g.levelT=0;}
function resetActors(g){
 const sp=g.M.spawnRow+.5,xs=g.players===1?[14]:[11.5,16.5];
 g.pacs=xs.map((x,i)=>({i,x,y:sp,dir:'l',want:'l',stall:0,alive:g.lives[i]>0,dying:0,invuln:0,respawn:0,mouth:0,moved:0,combo:0,frightBy:-1}));
 if(g.players===2){g.pacs[0].dir=g.pacs[0].want='l';g.pacs[1].dir=g.pacs[1].want='r';}
 const lim=RELEASE(g.level);
 g.ghosts=[0,1,2,3].map(k=>({k,x:HOUSE.home[k][0],y:HOUSE.home[k][1],dir:k===0?'l':k===1?'d':'u',state:k===0?'active':'house',fright:false,flash:false,eaten:0,
  dots:0,limit:lim[k],lastTile:-1,bob:k===1?0:k===2?.3:.6}));
 g.mode=0;g.modeT=0;g.frightT=0;g.frightLeft=0;}
const dist2=(ax,ay,bx,by)=>(ax-bx)**2+(ay-by)**2;
function livePacs(g){return g.pacs.filter(p=>p.alive&&!p.dying);}
function nearestPac(g,x,y){let best=null,bd=1e9;for(const p of livePacs(g)){const d=dist2(p.x,p.y,x,y);if(d<bd){bd=d;best=p;}}return best;}
function ghostTarget(g,gh){
 const mode=g.mode%2===0?'scatter':'chase',el=gh.k===0&&elroy(g)>0;
 if(mode==='scatter'&&!el)return HOUSE.corner[gh.k];
 const p=nearestPac(g,gh.x,gh.y);if(!p)return HOUSE.corner[gh.k];
 const pt=[tileOf(p.x),tileOf(p.y)],d=DIRS[p.dir];
 if(gh.k===0)return pt;
 if(gh.k===1)return [pt[0]+d[0]*4-(p.dir==='u'?4:0),pt[1]+d[1]*4];            // the arcade's 'up' quirk: 4 up AND 4 left
 if(gh.k===2){const b=g.ghosts[0],q=[pt[0]+d[0]*2-(p.dir==='u'?2:0),pt[1]+d[1]*2];return [q[0]*2-tileOf(b.x),q[1]*2-tileOf(b.y)];}
 return dist2(pt[0],pt[1],tileOf(gh.x),tileOf(gh.y))>64?pt:HOUSE.corner[3];
}
function elroy(g){if(g.elroyHold&&g.ghosts[3].state==='house')return 0;g.elroyHold=false;const left=g.dots.size,e=ELROY(g.level);return left<=e/2?2:left<=e?1:0;}
function ghostSpeed(g,gh){const S=SPEED(g.level),row=tileOf(gh.y),col=tileOf(gh.x);
 if(gh.state==='eyes'||gh.state==='entering')return 1.7*FULL;
 if(gh.state==='house'||gh.state==='leaving')return .45*FULL;
 if(g.M.at(col,row)==='T'||col<0||col>=W)return S.tun*FULL;
 if(gh.fright)return S.ghostF*FULL;
 if(gh.k===0){const e=elroy(g);if(e)return S['el'+e]*FULL;}
 return S.ghost*FULL;}
function reverseAll(g){for(const gh of g.ghosts)if(gh.state==='active'){gh.dir=OPP[gh.dir];gh.lastTile=-1;}}
function pickDir(g,gh){
 const c=tileOf(gh.x),r=tileOf(gh.y),opts=ORDER.filter(d=>d!==OPP[gh.dir]&&ghostOpen(g.M,c+DIRS[d][0],r+DIRS[d][1],false));
 if(!opts.length)return OPP[gh.dir];
 if(gh.fright){const k=Math.floor(g.rand()*4);for(let i=0;i<4;i++){const d=ORDER[(k+i)%4];if(opts.includes(d))return d;}}
 const t=gh.state==='eyes'?[13,11]:ghostTarget(g,gh);let best=opts[0],bd=1e18;
 for(const d of opts){const dd=dist2(c+DIRS[d][0],r+DIRS[d][1],t[0],t[1]);if(dd<bd){bd=dd;best=d;}}return best;}
// move along the grid: decide at each tile centre, carry the leftover distance into the new direction
function moveGhost(g,gh,step){
 let left=step;for(let n=0;n<4&&left>1e-9;n++){
  const d=DIRS[gh.dir],cx=center(gh.x),cy=center(gh.y),along=d[0]?(cx-gh.x)*d[0]:(cy-gh.y)*d[1],tile=tileOf(gh.y)*W+tileOf(gh.x);
  if(along>=-1e-9&&along<=left&&gh.lastTile!==tile){gh.x=d[0]?cx:gh.x;gh.y=d[1]?cy:gh.y;left-=Math.max(0,along);gh.lastTile=tile;
   if(gh.state==='eyes'&&tileOf(gh.x)===13&&tileOf(gh.y)===11){gh.state='entering';gh.x=13.5;gh.y=11.5;return;}
   gh.dir=pickDir(g,gh);continue;}
  gh.x+=d[0]*left;gh.y+=d[1]*left;left=0;}
 if(gh.x<-1)gh.x+=W+1;else if(gh.x>=W+1)gh.x-=W+1;}
function stepGhost(g,gh){
 const v=ghostSpeed(g,gh);
 if(gh.state==='house'){gh.bob+=v;gh.y=14.5+Math.sin(gh.bob*6)*.35;return;}
 if(gh.state==='leaving'){const [dx,dy]=HOUSE.door;if(Math.abs(gh.x-dx)>.01){gh.x+=Math.sign(dx-gh.x)*Math.min(v,Math.abs(dx-gh.x));return;}
  gh.y-=v;if(gh.y<=dy){gh.y=dy;gh.state='active';gh.dir='l';gh.lastTile=tileOf(gh.y)*W+tileOf(gh.x);}return;}
 if(gh.state==='entering'){const home=HOUSE.home[gh.k===0?1:gh.k];if(gh.y<home[1]){gh.y=Math.min(home[1],gh.y+v);return;}
  if(Math.abs(gh.x-home[0])>.01){gh.x+=Math.sign(home[0]-gh.x)*Math.min(v,Math.abs(home[0]-gh.x));return;}
  gh.fright=false;gh.state='leaving';return;}
 moveGhost(g,gh,v);}
// release from the house: personal dot counters for the first ghost waiting, a timer when nobody eats, the global counter
// after a death (1 player)
function houseRules(g,dt){
 const waiting=g.ghosts.filter(q=>q.state==='house');if(!waiting.length)return;const first=waiting[0];
 if(g.globalCounter>=0){const need=[0,7,17,32][first.k];if(g.globalCounter>=need){first.state='leaving';if(first.k===3)g.globalCounter=-1;}return;}
 if(first.dots>=first.limit){first.state='leaving';return;}
 g.idleT+=dt;if(g.idleT>=(g.level<5?4:3)){g.idleT=0;first.state='leaving';}}
function dotEaten(g){g.idleT=0;const w=g.ghosts.find(q=>q.state==='house');if(g.globalCounter>=0)g.globalCounter++;else if(w)w.dots++;}
// ---------------------------------------------------------------- pac movement (the arcade lets you cut corners)
function pacSpeed(g,p){const S=SPEED(g.level);return (g.frightT>0?S.pacF:S.pac)*FULL;}
function stepPac(g,p){
 if(p.stall>0){p.stall--;return;}
 const v=pacSpeed(g,p),c=tileOf(p.x),r=tileOf(p.y);
 if(p.want!==p.dir){const w=DIRS[p.want];
  if(p.want===OPP[p.dir])p.dir=p.want;
  else if(pacOpen(g.M,c+w[0],r+w[1])){const d=DIRS[p.dir],off=d[0]?Math.abs(center(p.x)-p.x):Math.abs(center(p.y)-p.y);if(off<=.5)p.dir=p.want;}}
 const d=DIRS[p.dir],open=pacOpen(g.M,c+d[0],r+d[1]);let moved=0;
 if(d[0]){const cy=center(p.y);if(Math.abs(p.y-cy)>1e-6){const k=Math.min(v,Math.abs(cy-p.y));p.y+=Math.sign(cy-p.y)*k;}   // cornering: pull to the lane
  const cx=center(p.x);if(open||(cx-p.x)*d[0]>1e-6){const nx=open?p.x+d[0]*v:p.x+d[0]*Math.min(v,(cx-p.x)*d[0]);moved=Math.abs(nx-p.x);p.x=nx;}}
 else{const cx=center(p.x);if(Math.abs(p.x-cx)>1e-6){const k=Math.min(v,Math.abs(cx-p.x));p.x+=Math.sign(cx-p.x)*k;}
  const cy=center(p.y);if(open||(cy-p.y)*d[1]>1e-6){const ny=open?p.y+d[1]*v:p.y+d[1]*Math.min(v,(cy-p.y)*d[1]);moved=Math.abs(ny-p.y);p.y=ny;}}
 p.x=wrapX(p.x);p.moved=moved;if(moved)p.mouth+=moved;
 const tc=tileOf(p.x),tr=tileOf(p.y),k=tr*W+tc;
 if(tc>=0&&tc<W&&g.dots.has(k)){g.dots.delete(k);const big=g.power.delete(k);g.eaten++;dotEaten(g);p.stall=big?3:1;award(g,p.i,big?50:10);
  g.events.push({type:big?'power':'dot',p:p.i,k});if(big)energize(g,p.i);
  if(g.eaten===70||g.eaten===170){const [kind,pts]=fruitOf(g.level);g.fruit={kind,pts,t:9+g.rand()};g.events.push({type:'fruitShow'});}}
 if(g.fruit&&!g.fruit.taken&&Math.abs(p.x-14)<.8&&Math.abs(p.y-17.5)<.6){award(g,p.i,g.fruit.pts);g.events.push({type:'fruit',p:p.i,pts:g.fruit.pts,kind:g.fruit.kind});g.fruit={...g.fruit,taken:true,t:2};}
}
function award(g,i,pts){const was=g.scores[i];g.scores[i]+=pts;if(!g.bonus[i]&&was<10000&&g.scores[i]>=10000){g.bonus[i]=true;g.lives[i]++;g.events.push({type:'extra',p:i});}}
function energize(g,i){const ft=frightOf(g.level);reverseAll(g);g.combo=0;if(ft<=0)return;g.frightT=ft;g.frightBy=i;for(const gh of g.ghosts)if(gh.state==='active'||gh.state==='house'||gh.state==='leaving')gh.fright=true;}
// ---------------------------------------------------------------- one tick
// opts.only = the pac this phone judges (online), opts.noGhosts = this phone mirrors the ghosts (online guest)
function step(g,opts={}){
 g.events.length=0;const dt=1/60;g.t+=dt;g.tick++;
 if(g.phase==='ready'){g.phaseT-=dt;if(g.phaseT<=0)g.phase='play';return g.events;}
 if(g.phase==='clear'){g.phaseT-=dt;if(g.phaseT<=0){const was=g.level;g.events.push({type:'nextLevel',from:was,inter:INTERMISSION(was)});startLevel(g,was+1);}return g.events;}
 if(g.phase==='dying'){g.phaseT-=dt;if(g.phaseT<=0)afterDeath(g);return g.events;}
 if(g.phase==='over')return g.events;
 if(g.freeze>0){g.freeze-=dt;return g.events;}
 g.levelT+=dt;
 for(const p of g.pacs){if(opts.remote===p.i+1)continue;if(p.dying>0){p.dying-=dt;if(p.dying<=0)respawn(g,p);continue;}if(p.invuln>0)p.invuln-=dt;if(p.alive)stepPac(g,p);}
 if(!opts.noGhosts){
  // the scatter/chase clock stops while the ghosts are blue
  if(g.frightT>0){g.frightT-=dt;const fl=flashesOf(g.level)*.45;for(const gh of g.ghosts)gh.flash=gh.fright&&g.frightT<fl;
   if(g.frightT<=0){g.frightT=0;for(const gh of g.ghosts){gh.fright=false;gh.flash=false;}}}
  else{g.modeT+=dt;const sched=MODES(g.level);if(g.modeT>=sched[g.mode]&&g.mode<sched.length-1){g.modeT=0;g.mode++;reverseAll(g);}}
  houseRules(g,dt);for(const gh of g.ghosts)stepGhost(g,gh);
  if(g.fruit){g.fruit.t-=dt;if(g.fruit.t<=0)g.fruit=null;}}
 collide(g,opts);
 if(!g.dots.size&&g.phase==='play'&&!opts.noClear){g.phase='clear';g.phaseT=2.4;g.events.push({type:'clear'});}
 return g.events;}
function collide(g,opts){
 for(const p of livePacs(g)){if(opts.only!=null&&p.i!==opts.only)continue;
  for(const gh of g.ghosts){if(gh.state!=='active'||Math.abs(gh.x-p.x)>.55||Math.abs(gh.y-p.y)>.55)continue;
   if(gh.fright){gh.fright=false;gh.flash=false;gh.state='eyes';g.combo=(g.combo||0)+1;const pts=200*2**Math.min(3,g.combo-1);award(g,p.i,pts);gh.eaten=pts;
    g.events.push({type:'ghost',p:p.i,k:gh.k,pts,x:gh.x,y:gh.y});if(!opts.noFreeze)g.freeze=.9;gh.lastTile=-1;}
   else if(p.invuln<=0){kill(g,p,gh);break;}}}}
function kill(g,p,gh){g.events.push({type:'death',p:p.i,k:gh?.k});
 if(g.players===1){g.phase='dying';g.phaseT=2.6;p.dying=2.6;g.fruit=null;}
 else{p.dying=1.6;}}
function respawn(g,p){g.lives[p.i]--;if(g.lives[p.i]<=0){p.alive=false;p.dying=0;g.events.push({type:'out',p:p.i});if(g.pacs.every(q=>!q.alive)){g.phase='over';g.events.push({type:'over'});}return;}
 const sp=g.M.spawnRow+.5;p.x=g.players===1?14:p.i?16.5:11.5;p.y=sp;p.dir=p.want=p.i?'r':'l';p.invuln=2;p.dying=0;}
function afterDeath(g){const p=g.pacs[0];g.lives[0]--;if(g.lives[0]<=0){p.alive=false;p.dying=0;g.phase='over';g.events.push({type:'over'});return;}
 resetActors(g);g.globalCounter=0;g.elroyHold=true;g.phase='ready';g.phaseT=2.2;}
// ---------------------------------------------------------------- autopilot (CPU opponent, tests, online bot)
// breadth-first to the nearest dot (or blue ghost / fruit), never through a tile a dangerous ghost is on or next to
function autopilot(g,i,skill=1){
 const p=g.pacs[i];if(!p||!p.alive||p.dying)return;const c=tileOf(p.x),r=tileOf(p.y),M=g.M;
 const danger=new Set(),reach=skill>.6?2:1;for(const gh of g.ghosts)if(gh.state==='active'&&!gh.fright){const gc=tileOf(gh.x),gr=tileOf(gh.y);for(let a=-reach;a<=reach;a++)for(let b=-reach;b<=reach;b++)if(Math.abs(a)+Math.abs(b)<=reach)danger.add((gr+b)*W+gc+a);}
 const blue=new Set(g.ghosts.filter(q=>q.fright&&q.state==='active').map(q=>tileOf(q.y)*W+tileOf(q.x)));
 const goal=k=>g.dots.has(k)||blue.has(k)||g.fruit&&!g.fruit.taken&&k===17*W+14;
 const start=r*W+c,prev=new Map([[start,null]]),q=[start];let hit=null;
 while(q.length){const k=q.shift();if(k!==start&&goal(k)){hit=k;break;}const kc=k%W,kr=Math.floor(k/W);
  for(const d of ORDER){let nc=kc+DIRS[d][0];const nr=kr+DIRS[d][1];if(nc<0)nc=W-1;else if(nc>=W)nc=0;const n=nr*W+nc;if(prev.has(n)||!pacOpen(M,nc,nr)||danger.has(n)&&n!==start)continue;prev.set(n,[k,d]);q.push(n);}}
 if(hit===null){// boxed in: go anywhere open, away from the nearest ghost
  const opts=ORDER.filter(d=>pacOpen(M,c+DIRS[d][0],r+DIRS[d][1]));if(opts.length)p.want=opts[Math.floor(g.rand()*opts.length)];return;}
 let k=hit,d=null;while(prev.get(k)&&prev.get(k)[0]!==start)k=prev.get(k)[0];d=prev.get(k)?.[1];if(d)p.want=d;}
Object.assign(exports,{MAZES,W,H,FULL,SPEED,MODES,frightOf,fruitOf,INTERMISSION,DIRS,OPP,HOUSE,maze,makeGame,startLevel,step,autopilot,elroy,tileOf,livePacs,award,energize,kill,respawn,dotEaten});
