// A real gamepad for every game on the act kit (owner, Dec 30: "add windows gamepad support. Also when a gamepad is detected and being used make the onscreen controls
// disappear. If it disconnects they come back"). makeGamepad(s,G) -> G.gp:
//   .on = a gamepad is what is being used right now: the touch buttons are not drawn, the cursor is away, Pause / Exit are faint. A finger on the screen brings the buttons
//         back until the next press on the pad; pulling the pad out does too
//   .read(i) = {x,y,b:[17 booleans]} in the STANDARD layout (0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 BACK, 9 START, 12-15 cross), or null
//   .name(n) = what is printed on button n of this very pad (Xbox letters, PlayStation signs, Nintendo letters) · .rumble(ms,strong)
// In a scene without the pad (menus, cards, the story) the cross and the stick are the arrow keys, A is ENTER, B is ESCAPE, START is ENTER in menus (`start` hook first): what the
// scene does not know as a key moves a frame from button to button on the screen (G.hits). In a scene with the pad START pauses, scene.gp(name) hears lb rb back start first; a
// scene whose own menu is open says so with ui(). The Pause card and the dialogs of the page (Exit?) can be used with it too. The pad is polled by its own loop: a paused game stands still.
const STD=['a','b','x','y','lb','rb','lt','rt','back','start','l3','r3','up','down','left','right','home'];
const NAMES={xbox:['A','B','X','Y','LB','RB','LT','RT','VIEW','MENU'],ps:['✕','○','□','△','L1','R1','L2','R2','SHARE','OPTIONS'],nin:['B','A','Y','X','L','R','ZL','ZR','−','+']};
// what kind of pad: Windows browsers write the maker into its id ("Xbox 360 Controller (XInput STANDARD GAMEPAD)", "Wireless Controller (STANDARD GAMEPAD Vendor: 054c ...)")
const kindOf=id=>/054c|dualshock|dualsense|playstation|^wireless controller/i.test(id)?'ps':/057e|nintendo|pro controller|joy-?con/i.test(id)?'nin':'xbox';
// one pad as the standard layout. Pads the browser does not know (mapping ''): the cross sits on a hat axis (the 10th), the stick on the first two, buttons in the order of old
// DirectInput pads (1 X, 2 A, 3 B, 4 Y): those are put in their places
function norm(g){const b=Array(17).fill(false),v=i=>{const q=g.buttons[i];return !!q&&(typeof q==='object'?q.pressed||q.value>.5:q>.5);};let x=g.axes[0]||0,y=g.axes[1]||0;
 if(g.mapping==='standard'||g.buttons.length>=16&&g.axes.length<=4)for(let i=0;i<17;i++)b[i]=v(i);
 else{[2,0,1,3,4,5,6,7,8,9].forEach((to,i)=>{b[to]=v(i);});const h=g.axes[9];if(h!=null&&h<=1.01&&h>=-1.01){const a=Math.round((h+1)*3.5);/* 0 up, clockwise */if(a===7||a<=1)b[12]=true;if(a>=1&&a<=3)b[15]=true;if(a>=3&&a<=5)b[13]=true;if(a>=5&&a<=7)b[14]=true;}}
 if(Math.hypot(x,y)<.24)x=y=0;if(b[14])x=-1;if(b[15])x=1;if(b[12])y=-1;if(b[13])y=1;return {x,y,b};}
function makeGamepad(s,G){let on=false,last=null,raf=0,focus=null,prev=new Map(),hold=null,wait=0;const now=()=>performance.now();
 const list=()=>{try{return [...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected!==false&&g.buttons?.length>3);}catch{return [];}};
 const shell=()=>s.body?.closest?.('.game-shell');
 const set=v=>{if(on===v)return;on=v;focus=null;shell()?.classList.toggle('gp-on',v);G.scene?.gpChange?.(v);};
 const css=document.createElement('style');css.textContent='.gp-on .game-canvas{cursor:none}.gp-on>.game-header{opacity:.28}.gp-on .fb-fs{display:none}.gp-focus{outline:3px solid #ffd23f!important;outline-offset:3px}';document.head.appendChild(css);s.cleanup(()=>css.remove());
 const GP={get on(){return on;},get pad(){return last;},get kind(){return last?kindOf(last.id):'xbox';},name:n=>NAMES[GP.kind][n]||'',read(i=0){const L=list();const g=G.np>1?L[i]:L.find(q=>q.index===last?.index)||L[0];return g?norm(g):null;},
  rumble(ms=40,k=.5){if(!on||G.calm)return;try{const g=list().find(q=>q.index===last?.index);void g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:Math.min(400,ms),strongMagnitude:Math.min(1,k),weakMagnitude:Math.min(1,k*1.2)})?.catch?.(()=>{});}catch{}},
  touch(){set(false);},go(id){focus={id,X:0,Y:0,w:0,h:0};},get focus(){return on?focus:null;}};
 // the card or the dialog of the page that lies over the game, if any: its buttons
 const over=()=>{const d=document.querySelector('dialog[open]')||shell()?.querySelector('.pass-overlay');if(!d)return null;return {d,L:[...d.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent!==null)};};
 let dom=0;function page(o,n){const mark=()=>{o.d.querySelectorAll('.gp-focus').forEach(b=>b.classList.remove('gp-focus'));const b=o.L[dom];if(b){b.classList.add('gp-focus');b.scrollIntoView?.({block:'nearest'});}};if(o.d!==page.d){page.d=o.d;const p=o.L.findIndex(b=>b.matches('.primary,[data-ready]'));dom=p<0?0:p;mark();if(!n)return;}
  if(!n)return;if(n==='up'||n==='left')dom=(dom+o.L.length-1)%o.L.length;else if(n==='down'||n==='right')dom=(dom+1)%o.L.length;else if(n==='a'||n==='x'){o.L[dom]?.click();return;}else if(n==='start'||n==='b'){(o.L.find(b=>b.matches('[data-ready]'))||o.L.find(b=>/keep|resume|cancel|back|stay|no\b/i.test(b.textContent))||o.L[dom])?.click();return;}mark();}
 // from the button in the frame to the next one in that direction
 function step(n){const H=G.hits.filter(h=>h.on!==false);if(!H.length)return false;const c=h=>[h.X+h.w/2,h.Y+h.h/2],cur=focus&&H.find(h=>h.id===focus.id);if(!cur){focus=H.find(h=>h.id===G.scene?.enter)||H[0];return true;}
  const [cx,cy]=c(cur),D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[n];let best=null,bd=1e9;for(const h of H){if(h===cur)continue;const [hx,hy]=c(h),dx=hx-cx,dy=hy-cy,al=dx*D[0]+dy*D[1],ac=Math.abs(dx*D[1])+Math.abs(dy*D[0]);if(al<=4)continue;const d=al+ac*2.2;if(d<bd){bd=d;best=h;}}if(best)focus=best;else focus=cur;return true;}
 function press(n){const sc=G.scene;if(!sc)return;const play=sc.pad!==false&&!sc.ui?.();
  if(play){if(sc.gp?.(n))return;if(n==='start')s.manualPause?.();return;}
  if(sc.gp?.(n))return;const dir={up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright'}[n];
  if(dir){if(sc.ui?.()||sc.key?.(dir)===undefined){step(n);G.sfx?.play('tick');}return;}
  if(n==='a'||n==='x'||n==='start'){if(focus&&G.hits.some(h=>h.id===focus.id&&h.on!==false)){const id=focus.id;focus=null;G.pressId=id;G.pressT=G.T;sc.act?.(id);return;}if(sc.key?.('enter')!==undefined)return;if(sc.enter)sc.act?.(sc.enter);else if(G.hits.filter(h=>h.on!==false).length===1)sc.act?.(G.hits.find(h=>h.on!==false).id);else sc.tap?.({x:s.W/2,y:s.H/2,sx:s.W/2,sy:s.H/2,path:[]});return;}
  if(n==='b'){if(sc.key?.('escape')!==undefined)return;const b=G.hits.find(h=>h.on!==false&&/^(back|no|cancel|wheel|quit)$/.test(h.id));if(b)sc.act?.(b.id);else sc.key?.('enter');}}
 function poll(){raf=requestAnimationFrame(poll);if(!s.alive)return;const L=list();if(!L.length){if(last){last=null;prev.clear();set(false);}return;}
  let q=null;for(const g of L){const v=norm(g),any=v.b.some(Boolean)||Math.hypot(v.x,v.y)>.5;if(any&&(!q||g.index===last?.index)){q=v;last=g;}}if(!last||!L.some(g=>g.index===last.index)){if(!last)return;last=null;prev.clear();set(false);return;}
  if(q&&!on){set(true);prev=new Map(STD.map((n,i)=>[n,q.b[i]]));/* the press that wakes it is only that when a game is running; in a menu it counts */if(G.scene&&G.scene.pad===false)prev.clear();}
  if(!on)return;if(q)shell()?.classList.add('gp-on');const v=q||norm(L.find(g=>g.index===last.index)),st={};STD.forEach((n,i)=>{st[n]=v.b[i];});if(Math.abs(v.x)>.55&&Math.abs(v.x)>Math.abs(v.y)*1.1)st[v.x<0?'left':'right']=true;if(Math.abs(v.y)>.55&&Math.abs(v.y)>=Math.abs(v.x)*1.1)st[v.y<0?'up':'down']=true;
  const go=[];for(const n of STD){if(st[n]&&!prev.get(n)){go.push(n);if(/^(up|down|left|right)$/.test(n)){hold=n;wait=now()+380;}}prev.set(n,!!st[n]);}if(hold){if(!st[hold])hold=null;else if(now()>wait){wait=now()+125;go.push(hold);}}
  const o=over();if(!o)page.d=null;if(o){page(o,null);for(const n of go)page(o,n);return;}if(s.paused)return;for(const n of go)press(n);}
 raf=requestAnimationFrame(poll);s.cleanup(()=>cancelAnimationFrame(raf));s.on(window,'gamepaddisconnected',e=>{if(!last||e.gamepad?.index===last.index){last=null;prev.clear();set(false);}});
 s.on(window,'pointerdown',e=>{if(e.pointerType!=='mouse')GP.touch();});s.on(window,'pointermove',e=>{if(on&&e.pointerType==='mouse'&&Math.hypot(e.movementX||0,e.movementY||0)>2)shell()?.classList.remove('gp-on');});
 return GP;}
Object.assign(exports,{makeGamepad,norm,kindOf,STD});
