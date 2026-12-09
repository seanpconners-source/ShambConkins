// The Price Is Right, the next pricing games (ROADMAP R68): Hi-Lo, Hole in One, Three Strikes, Shell Game, Squeeze Play, Lucky Seven,
// Grocery Game, Pathfinder, Ten Chances, Bonkers, Switch?. Picture slots (assets/gameshow/<slot> -> show:<slot>) and where things go on
// each picture, in that picture's own pixels. showSprites.js merges SLOTS into its own; tools/gameshow-templates.mjs makes the GPT
// templates from them; src/engines/tpir/kit2Art.js draws every slot as a stand-in (template reference + the games' drawn fallback).
// Rects are [x,y,w,h]; circles [cx,cy,r]. Pure data: no requires.
const row=(n,x0,step,y,w,h)=>Array.from({length:n},(_,i)=>[x0+i*step,y,w,h]);
// one board's windows centred in a span
const centred=(n,cx,y,w,h,gap)=>{const tot=n*w+(n-1)*gap;return row(n,Math.round(cx-tot/2),w+gap,y,w,h);};
const GAMES={
 hilo:{title:'HI-LO',name:'Hi-Lo'},hole:{title:'HOLE IN ONE',name:'Hole in One (or Two)'},strikes:{title:'THREE STRIKES',name:'Three Strikes'},
 shell:{title:'SHELL GAME',name:'Shell Game'},squeeze:{title:'SQUEEZE PLAY',name:'Squeeze Play'},lucky:{title:'LUCKY SEVEN',name:'Lucky Seven'},
 grocery:{title:'GROCERY GAME',name:'Grocery Game'},path:{title:'PATHFINDER',name:'Pathfinder'},ten:{title:'TEN CHANCES',name:'Ten Chances'},
 bonkers:{title:'BONKERS',name:'Bonkers'},switch:{title:'SWITCH?',name:'Switch?'}};
// HI-LO: six groceries on the lower shelf; the contestant moves the three dearest up to the HI shelf
const HILO_GEOM={w:1800,h:1200,label:{hi:[40,130,220,330],lo:[40,650,220,330]},
 hi:centred(3,1020,120,340,300,60).map(r=>({item:r,price:[r[0]+20,r[1]+r[3]+14,r[2]-40,70]})),
 lo:centred(6,1020,640,215,300,22).map(r=>({item:r,price:[r[0]+8,r[1]+r[3]+14,r[2]-16,70]}))};
// HOLE IN ONE: six groceries in a row, the contestant puts them in order cheapest to dearest
const HOLE_GEOM={w:2200,h:700,spots:row(6,70,350,70,320,380).map(r=>({item:r,price:[r[0]+20,r[1]+r[3]+30,r[2]-40,100]}))};
// THREE STRIKES: the car's five digits behind dark windows, three strike lamps
const STRIKES_GEOM={w:1800,h:1000,name:[200,50,1400,170],windows:centred(5,900,300,240,330,30),strikes:[[600,830,90],[900,830,90],[1200,830,90]]};
const CHIP_GEOM={w:300,h:300,disc:[150,150,132],digit:[80,70,140,160]};
const BAG_GEOM={w:700,h:800,mouth:[170,40,360,130]};
// SHELL GAME: four big shells on a table; the ball hides under one
const SHELL_GEOM={w:2000,h:900,spots:[340,773,1227,1660].map(x=>({base:[x,560],box:[x-180,240,360,320]}))};
const SHELL_ONE={w:600,h:520,base:[300,488],box:[40,40,520,448]};
// SQUEEZE PLAY: five number tiles, the contestant pulls one middle tile and the board squeezes shut
const SQUEEZE_GEOM={w:2000,h:900,name:[400,50,1200,160],tiles:centred(5,1000,290,260,350,20)};
const TILE_GEOM={w:300,h:380,digit:[50,60,200,260]};
// LUCKY SEVEN: the car's price, first digit shown; seven play-money dollars
const LUCKY_GEOM={w:1800,h:900,name:[200,50,1400,170],windows:centred(5,900,290,240,330,30)};
const BILL_GEOM={w:800,h:340};
// GROCERY GAME: groceries ride the checkout belt, the register adds them up ($20-$22 wins)
const GROCERY_GEOM={w:2000,h:900,belt:[180,300,1420,260]};
const REGISTER_GEOM={w:700,h:800,display:[170,80,360,140]};
// PATHFINDER: a 5x5 lit floor of digits seen from the front (the four corners of the grid), and the car's price board
const PATH_GEOM={w:1800,h:1400,corners:[[460,240],[1340,240],[1720,1300],[80,1300]],n:5};
const PATH_BOARD={w:1800,h:620,name:[200,30,1400,130],windows:centred(5,900,200,240,330,30)};
// TEN CHANCES: three prizes (2, 3 and 5 digit prices) with their digits under them, ten chances
const tenPanel=(x,w,n,b)=>({panel:[x,110,w,1150],item:[x+30,140,w-60,400],windows:centred(n,x+w/2,600,Math.min(150,(w-60-(n-1)*14)/n),180,14),digits:centred(b,x+w/2,880,Math.min(130,(w-60-(b-1)*14)/b),150,14)});
const TEN_GEOM={w:2000,h:1300,chances:[760,10,480,90],panels:[tenPanel(40,520,2,3),tenPanel(600,580,3,4),tenPanel(1220,740,5,5)]};
// BONKERS: four wrong digits; a paddle goes above (higher) or below (lower) each one
const BONKERS_GEOM={w:1800,h:1100,windows:centred(4,900,390,260,320,60),up:centred(4,900,150,260,210,60),down:centred(4,900,740,260,210,60)};
const PADDLE_GEOM={w:300,h:220};
// SWITCH?: two prizes, two prices: switch them or keep them
const SWITCH_GEOM={w:2000,h:800,windows:[[230,300,640,260],[1130,300,640,260]],arrow:[1000,430,110]};
// the slots: three studio shapes + a logo per game, then each game's own props
const SLOTS={};
for(const [k,g] of Object.entries(GAMES)){
 SLOTS['stage-'+k]={w:1920,h:1080,kind:k,what:`the ${g.name} studio, wide, EMPTY: just the set (walls, lights, floor) with NO board, props or prize: the game draws those in the dashed box`};
 SLOTS[`stage-${k}-tall`]={w:1080,h:1920,kind:k,what:`the ${g.name} studio, upright (phone), EMPTY`};
 SLOTS[`stage-${k}-fold`]={w:1504,h:1670,kind:k,what:`the ${g.name} studio, near-square (open Fold), EMPTY`};
 SLOTS[k+'-logo']={w:1400,h:500,title:g.title,what:`${g.title} in big lit-up game-show letters`};}
const M='src/engines/tpir/kit2Art.js',win=(r,t)=>({r,t}),dot=(c,t)=>({c,t});
Object.assign(SLOTS,{
 'hilo-board':{w:1800,h:1200,mod:M,guides:[win(HILO_GEOM.label.hi,'HI sign'),win(HILO_GEOM.label.lo,'LO sign'),...HILO_GEOM.hi.flatMap((s,i)=>[win(s.item,i?'':'HI SHELF: 3 spots'),win(s.price,'')]),...HILO_GEOM.lo.flatMap((s,i)=>[win(s.item,i?'':'LO SHELF: 6 spots'),win(s.price,'')])],what:'the Hi-Lo board: a two-shelf display'},
 'hole-shelf':{w:2200,h:700,mod:M,guides:HOLE_GEOM.spots.flatMap((s,i)=>[win(s.item,i?'':'6 SPOTS: the game stands a grocery in each'),win(s.price,i?'':'price window')]),what:'the Hole in One grocery shelf'},
 'strikes-board':{w:1800,h:1000,mod:M,guides:[win(STRIKES_GEOM.name,'NAME PLATE: the game prints the car'),...STRIKES_GEOM.windows.map((r,i)=>win(r,i?'':'5 WINDOWS')),...STRIKES_GEOM.strikes.map((c,i)=>dot(c,i?'':'STRIKE LAMPS (unlit)'))],what:'the Three Strikes board'},
 'strikes-chip':{w:300,h:300,mod:M,guides:[dot(CHIP_GEOM.disc,''),win(CHIP_GEOM.digit,'digit')],what:'a number chip'},
 'strikes-strike':{w:300,h:300,mod:M,guides:[dot(CHIP_GEOM.disc,'')],what:'a STRIKE chip'},
 'strikes-bag':{w:700,h:800,mod:M,guides:[win(BAG_GEOM.mouth,'OPEN MOUTH')],what:'the bag the chips are drawn from'},
 'shell-table':{w:2000,h:900,mod:M,guides:SHELL_GEOM.spots.flatMap((s,i)=>[win(s.box,i?'':'a shell sits here'),dot([...s.base,10],'')]),what:'the Shell Game table'},
 'shell-shell':{w:600,h:520,mod:M,guides:[win(SHELL_ONE.box,'the shell'),dot([...SHELL_ONE.base,10],'rim on the table')],what:'one big shell'},
 'shell-ball':{w:200,h:200,mod:M,guides:[dot([100,100,88],'')],what:'the ball'},
 'shell-chip':{w:260,h:260,mod:M,guides:[dot([130,130,115],'')],what:'a chip'},
 'squeeze-board':{w:2000,h:900,mod:M,guides:[win(SQUEEZE_GEOM.name,'NAME PLATE: the game prints the prize'),...SQUEEZE_GEOM.tiles.map((r,i)=>win(r,i?'':'5 TILE SLOTS'))],what:'the Squeeze Play board'},
 'squeeze-tile':{w:300,h:380,mod:M,guides:[win(TILE_GEOM.digit,'blank: the game prints the digit')],what:'a number tile'},
 'lucky-board':{w:1800,h:900,mod:M,guides:[win(LUCKY_GEOM.name,'NAME PLATE: the game prints the car'),...LUCKY_GEOM.windows.map((r,i)=>win(r,i?'':'5 WINDOWS'))],what:'the Lucky Seven board'},
 'lucky-bill':{w:800,h:340,mod:M,guides:[],what:'a play-money dollar'},
 'grocery-counter':{w:2000,h:900,mod:M,guides:[win(GROCERY_GEOM.belt,'BELT: the groceries sit here')],what:'the checkout counter'},
 'grocery-register':{w:700,h:800,mod:M,guides:[win(REGISTER_GEOM.display,'DISPLAY: the game prints the total')],what:'the cash register'},
 'path-floor':{w:1800,h:1400,mod:M,guides:PATH_GEOM.corners.map((c,i)=>dot([...c,14],['TOP-LEFT','TOP-RIGHT','BOTTOM-RIGHT','BOTTOM-LEFT'][i]+' corner of the grid')),what:'the Pathfinder floor'},
 'path-board':{w:1800,h:620,mod:M,guides:[win(PATH_BOARD.name,'NAME PLATE'),...PATH_BOARD.windows.map((r,i)=>win(r,i?'':'5 WINDOWS'))],what:'the Pathfinder price board'},
 'ten-board':{w:2000,h:1300,mod:M,guides:[win(TEN_GEOM.chances,'CHANCES LEFT'),...TEN_GEOM.panels.flatMap((p,i)=>[win(p.item,['SMALL PRIZE','MEDIUM PRIZE','THE CAR'][i]),...p.windows.map((r,j)=>win(r,j?'':'price windows')),...p.digits.map((r,j)=>win(r,j?'':'its digits'))])],what:'the Ten Chances board'},
 'bonkers-board':{w:1800,h:1100,mod:M,guides:[...BONKERS_GEOM.windows.map((r,i)=>win(r,i?'':'4 DIGIT WINDOWS')),...BONKERS_GEOM.up.map((r,i)=>win(r,i?'':'paddle slot (higher)')),...BONKERS_GEOM.down.map((r,i)=>win(r,i?'':'paddle slot (lower)'))],what:'the Bonkers board'},
 'bonkers-paddle':{w:300,h:220,mod:M,guides:[],what:'a paddle'},
 'bonkers-button':{w:400,h:400,mod:M,guides:[dot([200,200,170],'')],what:'the big button'},
 'switch-board':{w:2000,h:800,mod:M,guides:[...SWITCH_GEOM.windows.map((r,i)=>win(r,['LEFT PRICE','RIGHT PRICE'][i])),dot(SWITCH_GEOM.arrow,'the game draws the swap arrows here')],what:'the Switch? board'}});
Object.assign(exports,{GAMES,SLOTS,HILO_GEOM,HOLE_GEOM,STRIKES_GEOM,CHIP_GEOM,BAG_GEOM,SHELL_GEOM,SHELL_ONE,SQUEEZE_GEOM,TILE_GEOM,LUCKY_GEOM,BILL_GEOM,GROCERY_GEOM,REGISTER_GEOM,PATH_GEOM,PATH_BOARD,TEN_GEOM,BONKERS_GEOM,PADDLE_GEOM,SWITCH_GEOM});
