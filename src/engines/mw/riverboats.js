"use strict";
// City game: riverboats on the Ohio at Cincinnati (Dec 25, owner: "Add riverboats in cincy... accurate locations. Make them
// perfect"). Real ones where they really are:
//  BB Riverboats at Newport Landing (Newport, KY, on Riverside Dr by the Newport riverfront): a floating wharf barge with
//   a covered terminal, a ramp down from the street, and their sternwheelers: the BELLE OF CINCINNATI (the flagship, three
//   passenger decks + an open top deck, a working stern paddlewheel) and the RIVER QUEEN (smaller, two decks). They take
//   turns: tie up bow upstream at the landing, board for a while, then the sightseeing loop upriver (Newport on the Levee,
//   Sawyer Point across the water, Bellevue and Dayton, KY, the East End ahead), turn, come back past the skyline and the
//   bridges, swing round below the landing and tie up again. Walk down the ramp onto the landing, step aboard while one is
//   boarding ($25), walk round the promenade while she cruises (the deck carries you, the rails keep you on), the captain
//   points things out; step off at the landing. Real people ride on deck (street people from people.js, carried along).
//  A visiting overnight cruise paddlewheeler tied up at Cincinnati's Public Landing (some days), lit at night.
//  Towboats pushing six barges (open coal hoppers, covered grain barges) up and down the river all day in the channel,
//   between the bridge piers; their pilot houses telescope down to pass under the Roebling and the Purple People Bridge,
//   like the real ones on the Ohio.
// Your own boat bumps off their hulls; the small NPC boats steer round them. Names as plain text only.
const W=require("src/engines/mw/world.js");const K=require("src/engines/mw/cars.js");const P=require("src/engines/mw/people.js");
const WY=-3.8;// the Ohio's surface (boats.js waterY)
const BRIDGE_X=[72,384];// the Roebling (Walnut St) and the Purple People Bridge
// ---------------------------------------------------------------- geometry helpers (boat frame: +x left, +y up, +z forward)
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
function qd(g,a,b,c,d,col,ins){let n=nrm(crs(sub(b,a),sub(d,a)));const m=[(a[0]+c[0])/2-ins[0],(a[1]+c[1])/2-ins[1],(a[2]+c[2])/2-ins[2]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=[-n[0],-n[1],-n[2]];W.quad(g,a,b,c,d,n,undefined,col);}
function bx(g,x0,y0,z0,x1,y1,z1,col){const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],Q=(i,j,k)=>[i?x1:x0,j?y1:y0,k?z1:z0];
 for(const f of [[Q(0,0,0),Q(1,0,0),Q(1,1,0),Q(0,1,0)],[Q(0,0,1),Q(1,0,1),Q(1,1,1),Q(0,1,1)],[Q(0,0,0),Q(0,0,1),Q(0,1,1),Q(0,1,0)],[Q(1,0,0),Q(1,0,1),Q(1,1,1),Q(1,1,0)],[Q(0,1,0),Q(1,1,0),Q(1,1,1),Q(0,1,1)],[Q(0,0,0),Q(1,0,0),Q(1,0,1),Q(0,0,1)]])qd(g,f[0],f[1],f[2],f[3],col,c);}
// a hull: flat sides, a raked (or blunt) bow, a square stern, y0 below the water to y1 at the deck
function hull(g,hw,hl,y0,y1,bow,col,top){const pts=[[hw,-hl],[hw,hl-bow],[hw*.2,hl],[-hw*.2,hl],[-hw,hl-bow],[-hw,-hl]],c=[0,(y0+y1)/2,0];
 for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];qd(g,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],col,c);}
 for(let i=1;i+1<pts.length;i++){const a=pts[0],b=pts[i],d=pts[i+1];W.tri(g,[a[0],y1,a[1]],[d[0],y1,d[1]],[b[0],y1,b[1]],top||col);}}
const WH=[245,244,238,255],BLK=[30,30,32,255],GOLD=[210,170,60,255],NAVY=[26,40,74,255],LIT=[255,214,140,255],WOOD=[150,110,70,255],RAIL=[236,236,230,255];
function label(dec,at,key,x,y,zc,len,s){const nm=at&&at(key);if(!nm)return;const [u0,v0,u1,v1]=nm,h=len*.12;// text reads left to right from outside (s = which side, +1 left)
 W.quad(dec,[x,y,zc+s*len/2],[x,y,zc-s*len/2],[x,y+h,zc-s*len/2],[x,y+h,zc+s*len/2],[s,0,0],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);}
// a passenger sternwheeler: decks [halfWidth, halfLength, height, centreZ] stacked, an open top deck, pilot house, stacks, wheel
function riverboat(R,S,at){const g=W.geo(),lit=W.geo(),wheel=W.geo(),dec=W.geo();const hw=S.B/2,hl=S.L/2;
 hull(g,hw,hl,-1.6,1.3,S.bow,S.hullCol,WOOD);bx(g,-hw-.06,.55,-hl,hw+.06,1.3,hl-S.bow,S.trim);
 let y=1.3;const floors=[];S.decks.forEach(([dw,dl,dh,dz])=>{const z0=dz-dl,z1=dz+dl;floors.push(y);
  bx(g,-dw+1.3,y,z0+1.2,dw-1.3,y+dh-.35,z1-1.2,WH);// the cabin; a promenade runs round it
  for(let z=z0+2;z<z1-2.4;z+=2.3)for(const s of [-1,1])bx(lit,s*(dw-1.32)-.03,y+.95,z,s*(dw-1.32)+.03,y+dh-1.05,z+1.5,LIT);
  bx(g,-dw,y+dh-.35,z0,dw,y+dh,z1,WH);bx(g,-dw-.05,y+dh-.34,z0-.05,dw+.05,y+dh-.12,z1+.05,S.trim);// the deck above + its trim band
  for(const s of [-1,1]){bx(g,s*dw-.05,y+1.02,z0,s*dw+.05,y+1.1,z1,RAIL);for(let z=z0;z<=z1+.01;z+=1.5)bx(g,s*dw-.05,y,z-.04,s*dw+.05,y+1.05,z+.04,RAIL);
   for(let z=z0+1;z<z1-1;z+=3)bx(lit,s*(dw-.15)-.06,y+dh-.5,z-.06,s*(dw-.15)+.06,y+dh-.42,z+.06,[255,240,200,255]);}
  y+=dh;});
 floors.push(y);const td=S.decks[S.decks.length-1];// the open top deck: rails, benches, an awning over half of it
 for(const s of [-1,1]){bx(g,s*td[0]-.05,y+1.02,td[3]-td[1],s*td[0]+.05,y+1.1,td[3]+td[1],RAIL);for(let z=td[3]-td[1];z<=td[3]+td[1];z+=1.5)bx(g,s*td[0]-.05,y,z-.04,s*td[0]+.05,y+1.05,z+.04,RAIL);}
 for(const z of [td[3]-td[1]+1,td[3]+td[1]-1])bx(g,-td[0],y+1.02,z-.05,td[0],y+1.1,z+.05,RAIL);
 for(const b of S.benches)bx(g,b[0]-.8,y,b[1]-.25,b[0]+.8,y+.45,b[1]+.25,WOOD);
 bx(g,-td[0]+.3,y+2.6,td[3]-td[1]*.9,td[0]-.3,y+2.75,td[3],S.trim);for(const s of [-1,1])for(const z of [td[3]-td[1]*.9,td[3]])bx(g,s*(td[0]-.4)-.06,y,z-.06,s*(td[0]-.4)+.06,y+2.6,z+.06,RAIL);
 const ph=S.pilot;bx(g,-ph[0],y,ph[2]-ph[1],ph[0],y+2.5,ph[2]+ph[1],WH);bx(lit,-ph[0]-.02,y+1.15,ph[2]-ph[1]+.3,ph[0]+.02,y+2.15,ph[2]+ph[1]-.3,[200,220,240,255]);bx(g,-ph[0]-.4,y+2.5,ph[2]-ph[1]-.4,ph[0]+.4,y+2.8,ph[2]+ph[1]+.4,S.trim);
 if(S.stacks)for(const s of [-1,1]){const sx=s*S.stacks[0],sz=S.stacks[1];bx(g,sx-.5,y,sz-.5,sx+.5,y+S.stacks[2],sz+.5,BLK);bx(g,sx-.8,y+S.stacks[2]-.45,sz-.8,sx+.8,y+S.stacks[2],sz+.8,GOLD);}
 bx(g,-.05,y+2.8,ph[2]-.05,.05,y+6.4,ph[2]+.05,RAIL);bx(g,.05,y+5.6,ph[2]-.05,.07,y+6.3,ph[2]+1.1,[176,34,30,255]);// the flag
 // the stern wheel: its own mesh round the axle (it turns); the housing frames it
 const wr=S.wheel[0],ww=S.wheel[1],wz=-hl-wr*.8,wy=wr*.32;for(const s of [-1,1]){bx(g,s*(ww/2+.25)-.18,wy-.2,-hl-wr*1.9,s*(ww/2+.25)+.18,wy+.25,-hl+1,S.trim);bx(g,s*(ww/2+.25)-.15,1.3,-hl-.2,s*(ww/2+.25)+.15,wy+wr+.4,-hl+.4,S.trim);}
 bx(g,-ww/2-.4,wy+wr+.2,-hl-wr*1.9,ww/2+.4,wy+wr+.45,-hl+.4,S.trim);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2,c=Math.cos(a),s2=Math.sin(a),r0=wr*.42;qd(wheel,[-ww/2,c*r0,s2*r0],[ww/2,c*r0,s2*r0],[ww/2,c*wr,s2*wr],[-ww/2,c*wr,s2*wr],S.wheelCol,[0,0,0]);}
 for(const s of [-1,1])for(let i=0;i<16;i++){const a=i/16*Math.PI*2;bx(wheel,s*ww/2-.12,Math.cos(a)*wr-.11,Math.sin(a)*wr-.11,s*ww/2+.12,Math.cos(a)*wr+.11,Math.sin(a)*wr+.11,S.wheelCol);}
 bx(wheel,-ww/2-.3,-.18,-.18,ww/2+.3,.18,.18,BLK);
 if(S.label){const tl=Math.min(td[1]*1.1,S.name.length*.62),bl=Math.min(S.bow*1.3,6.2);for(const s of [-1,1]){bx(g,s*td[0]-.04,y+.02,td[3]-tl/2-.2,s*td[0]+.04,y+tl*.12+.16,td[3]+tl/2+.2,WH);label(dec,at,S.label,s*(td[0]+.06),y+.08,td[3],tl,s);/* on the top deck's rail panel */
  label(dec,at,S.label,s*(hw+.08),.56,hl-S.bow-bl/2-1,bl,s);}}/* and on the bow */
 return {g:W.bake(R,g),lit:W.bake(R,lit),wheel:W.bake(R,wheel),dec:W.bake(R,dec),wz,wy,floors,S};}
// a towboat: square bow with push knees, a two-deck house, a telescoping pilot house (own mesh), folding stacks
function towboat(R){const g=W.geo(),lit=W.geo(),ph=W.geo(),phl=W.geo();const hw=6,hl=19;hull(g,hw,hl,-2,1.2,1.2,[40,40,44,255],[90,90,96,255]);bx(g,-hw-.05,.45,-hl,hw+.05,1.2,hl,[170,30,26,255]);
 for(const s of [-1,1])bx(g,s*3.4-.45,1.2,hl-.8,s*3.4+.45,5.6,hl+.1,BLK);
 bx(g,-5,1.2,-hl+2,5,3.9,5,WH);bx(g,-4.4,3.9,-hl+3,4.4,6.2,1,WH);bx(g,-.6,6.2,-9.6,.6,9,-8.4,[170,170,176,255]);/* the column the pilot house rides on */
 for(const s of [-1,1]){bx(g,s*2.4-.45,3.9,-hl+1.6,s*2.4+.45,7.6,-hl+2.5,BLK);for(let z=-hl+3;z<4;z+=2.4)bx(lit,s*5.02-.03,1.9,z,s*5.02+.03,3.1,z+1.2,LIT);}
 bx(ph,-3.6,0,-12.5,3.6,2.1,-5.5,WH);bx(phl,-3.62,.75,-12.3,3.62,1.75,-5.7,[190,214,236,255]);bx(ph,-4,2.1,-12.9,4,2.4,-5.1,[170,30,26,255]);bx(phl,-.3,2.4,-6.2,.3,2.9,-5.6,[255,255,230,255]);
 return {g:W.bake(R,g),lit:W.bake(R,lit),ph:W.bake(R,ph),phl:W.bake(R,phl)};}
// barges: an open hopper with coal heaped in it, or a covered one with lids
function barge(R,covered){const g=W.geo();const hw=5.35,hl=29.75;hull(g,hw,hl,-2.6,1.4,covered?2:3,covered?[70,74,80,255]:[58,48,40,255],[60,60,64,255]);
 if(covered){for(let z=-hl+2;z<hl-3;z+=6.6){bx(g,-hw+.4,1.4,z,hw-.4,2.6,z+6.2,[150,156,164,255]);bx(g,-hw+1.4,2.6,z+.2,hw-1.4,3.1,z+6,[164,170,178,255]);}}
 else{bx(g,-hw+.6,1.4,-hl+2,hw-.6,2.1,hl-3,[26,24,24,255]);for(let z=-hl+4;z<hl-6;z+=7)bx(g,-hw+1.4,2.1,z,hw-1.4,3.2,z+5,[30,28,28,255]);}
 return {g:W.bake(R,g)};}
// ---------------------------------------------------------------- the BB Riverboats landing (world coordinates)
const LAND={x0:486,x1:546,z0:597.8,z1:609.4,y:WY+1.25,term:[500,600.6,534,608.9],ramp:[488,492],door:496,street:[490,612.6],foot:[490,603.6]};
function landing(R,at){const g=W.geo(),dec=W.geo(),lit=W.geo();const L=LAND,y=L.y;
 bx(g,L.x0,WY-1.2,L.z0,L.x1,y,L.z1,[96,100,106,255]);bx(g,L.x0-.05,y-.6,L.z0-.05,L.x1+.05,y-.25,L.z1+.05,[30,60,110,255]);
 for(let x=L.x0;x<=L.x1;x+=3)bx(g,x-.05,y,L.z0+.05,x+.05,y+1.05,L.z0+.15,RAIL);bx(g,L.x0,y+1.02,L.z0+.05,L.x1,y+1.1,L.z0+.15,RAIL);
 for(const x of [L.x0+.05,L.x1-.05])bx(g,x-.05,y+1.02,L.z0,x+.05,y+1.1,L.z1,RAIL);
 const [tx0,tz0,tx1,tz1]=L.term;bx(g,tx0,y,tz0,tx1,y+3.4,tz1,WH);bx(g,tx0-.8,y+3.4,tz0-.8,tx1+.8,y+3.8,tz1+.4,[30,60,110,255]);
 for(let x=tx0+1.2;x<tx1-1;x+=2.6){bx(lit,x,y+1.1,tz0-.03,x+1.6,y+2.7,tz0,LIT);bx(lit,x,y+1.1,tz1,x+1.6,y+2.7,tz1+.03,LIT);}
 for(const x of [tx0-.6,tx1+.6])bx(g,x-.08,y,tz0-.68,x+.08,y+3.4,tz0-.52,RAIL);
 const nm=at&&at('rb:bb');if(nm){const [u0,v0,u1,v1]=nm,xm=(tx0+tx1)/2,ys=y+3.85,h=2.1,w=16;
  W.quad(dec,[xm+w/2,ys,tz0-.82],[xm-w/2,ys,tz0-.82],[xm-w/2,ys+h,tz0-.82],[xm+w/2,ys+h,tz0-.82],[0,0,-1],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);
  W.quad(dec,[xm-w/2,ys,tz1+.42],[xm+w/2,ys,tz1+.42],[xm+w/2,ys+h,tz1+.42],[xm-w/2,ys+h,tz1+.42],[0,0,1],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);
  bx(g,xm-w/2-.2,ys-.05,tz0-.78,xm+w/2+.2,ys+h+.1,tz0-.7,[30,60,110,255]);bx(g,xm-w/2-.2,ys-.05,tz1+.3,xm+w/2+.2,ys+h+.1,tz1+.38,[30,60,110,255]);}
 // the ramp down from Riverside Dr, with hand rails; a canopy over the gangway spot
 const [r0,r1]=L.ramp;const A=[0,0.05,611.2],B=[0,y+.02,L.foot[1]+1];for(const s of [r0,r1])bx(g,s-.05,y,L.foot[1]+.5,s+.05,.2,611.2,RAIL);
 qd(g,[r0,A[1],A[2]],[r1,A[1],A[2]],[r1,B[1],B[2]],[r0,B[1],B[2]],[120,122,126,255],[(r0+r1)/2,-5,607]);
 for(let k=0;k<8;k++){const z=A[2]+(B[2]-A[2])*(k+.5)/8,yy=A[1]+(B[1]-A[1])*(k+.5)/8;for(const s of [r0,r1])bx(g,s-.05,yy+1.0,z-.45,s+.05,yy+1.08,z+.45,RAIL);}
 bx(g,L.door-2,y+2.7,L.z0,L.door+2,y+2.9,L.z0+4,[30,60,110,255]);for(const x of [L.door-1.9,L.door+1.9])bx(g,x-.06,y,L.z0+3.8,x+.06,y+2.7,L.z0+3.92,RAIL);
 return {g:W.bake(R,g),dec:W.bake(R,dec),lit:W.bake(R,lit)};}
// ---------------------------------------------------------------- the boats
const BELLE={name:'BELLE OF CINCINNATI',short:'Belle of Cincinnati',label:'rb:belle',L:64,B:16,bow:7,hullCol:[40,40,44,255],trim:[150,30,30,255],wheelCol:[176,34,30,255],
 decks:[[8,26,3.2,1],[7.4,23,3,-.5],[6.6,18,2.8,-2]],pilot:[2.8,2.4,10],stacks:[2.6,13,6.5],wheel:[3.4,10],benches:[[-4.6,-12],[4.6,-12],[-4.6,-7],[4.6,-7],[-4.6,-2],[4.6,-2]]};
const QUEEN={name:'RIVER QUEEN',short:'River Queen',label:'rb:queen',L:46,B:12.5,bow:5.5,hullCol:[30,40,62,255],trim:[30,60,110,255],wheelCol:[200,40,36,255],
 decks:[[6.25,18.5,3,1],[5.6,15,2.8,0]],pilot:[2.4,2,7],stacks:[2,10,5],wheel:[2.6,7.5],benches:[[-3.6,-9],[3.6,-9],[-3.6,-4],[3.6,-4]]};
const CRUISER={name:'',L:100,B:18,bow:9,hullCol:[245,244,238,255],trim:NAVY,wheelCol:[176,34,30,255],
 decks:[[9,44,3.2,2],[9,42,3,1],[8.6,38,3,0],[8,30,2.8,-2]],pilot:[3.2,2.8,22],stacks:[3,30,5],wheel:[4.2,12],benches:[]};
const LABELS=[['rb:belle','BELLE OF CINCINNATI','#f5f4ee','#7a1414'],['rb:queen','RIVER QUEEN','#f5f4ee','#1e3c6e'],['rb:bb','BB RIVERBOATS','#1e3c6e','#ffffff']];
const DOOR=-8;// where the boats' boarding door is (metres aft of the middle, on the landing side)
const dockOf=S=>({x:LAND.door-DOOR,z:LAND.z0-.3-S.B/2,yaw:Math.PI/2});
// the sightseeing loop: out along the Kentucky side, round at the East End, back past the skyline, round below the landing
const LOOP=[[560,580],[700,573],[1000,571],[1062,565],[1092,550],[1072,534],[1000,530],[700,532],[520,536],[462,545],[434,562],[442,580],[470,588]];
const TALK=[{x:9e9,t:'Welcome aboard! This is the Ohio River: 981 miles from Pittsburgh to Cairo, Illinois, where it meets the Mississippi.'},
 {x:560,d:1,t:'Behind us, Newport on the Levee and the Newport Aquarium.'},{x:660,d:1,t:'Across the river: Sawyer Point and Yeatman\'s Cove, Cincinnati\'s riverfront parks.'},
 {x:820,d:1,t:'On the right, Bellevue, Kentucky. Dayton, Kentucky is just ahead.'},{x:1040,d:1,t:'Upriver: the East End and Columbia-Tusculum, settled in 1788, the oldest neighborhood in Cincinnati.'},
 {x:950,d:-1,t:'There\'s the skyline: Carew Tower, Art Deco from 1930, and the Great American Tower with its tiara on top.'},
 {x:640,d:-1,t:'The Purple People Bridge: a railroad bridge from 1872, for people on foot since 2003.'},
 {x:520,d:-1,t:'Beyond it, the John A. Roebling Suspension Bridge, opened in 1866: the model for his Brooklyn Bridge.'},
 {x:470,d:-1,t:'And Great American Ball Park, home of the Reds: baseball\'s first professional team, 1869.'},{end:1,t:'Coming back in to Newport Landing. Watch your step, and thanks for sailing with us!'}];
const SPEED=3.4,BOARD=90;// m/s on the loop (about 6.6 knots), seconds tied up boarding
function chaikin(p,n){for(let k=0;k<n;k++){const q=[p[0]];for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}q.push(p[p.length-1]);p=q;}return p;}
function makeRiver(env){let {R,glow,ST,say,cash,SFX,player,spawnPed,peds,rand}=env;const at=env.atlasAt;const out={};const rnd=rand||Math.random;
 const M={belle:riverboat(R,BELLE,at),queen:riverboat(R,QUEEN,at),cruiser:riverboat(R,CRUISER,at),tow:towboat(R),hop:barge(R,false),cov:barge(R,true),landing:landing(R,at)};
 const local=(b,x,z)=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw),dx=x-b.x,dz=z-b.z;return [dx*c-dz*s,dx*s+dz*c];};// [left, forward]
 const world=(b,lx,lz)=>{const c=Math.cos(b.yaw),s=Math.sin(b.yaw);return [b.x+lx*c+lz*s,b.z-lx*s+lz*c];};
 const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
 const mkPath=S=>{const d=dockOf(S),pts=chaikin([[d.x,d.z],...LOOP,[d.x,d.z]],3),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const len=cum[cum.length-1],pos=s=>{s=Math.max(0,Math.min(len,s));let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<s)lo=m;else hi=m;}const a=pts[lo],b=pts[hi],k=(s-cum[lo])/((cum[hi]-cum[lo])||1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
  return {pos,len,dock:d,yawAt:s=>{const a=pos(s-9),b=pos(s+9);return Math.atan2(b[0]-a[0],b[1]-a[1]);}};};
 const boats=[{id:'belle',m:M.belle,S:BELLE,ph:0,price:25},{id:'queen',m:M.queen,S:QUEEN,ph:.5,price:25}];
 for(const b of boats){b.path=mkPath(b.S);b.cyc=BOARD+b.path.len/SPEED;Object.assign(b,b.path.dock);b.state='dock';b.left=0;b.wa=0;b.bob=0;b.pax=[];}
 const cruiser=rnd()<.7?{id:'cruiser',m:M.cruiser,S:CRUISER,x:190,z:356.5,yaw:Math.PI/2,wa:0,bob:0}:null;// a visiting overnight cruise boat at Public Landing
 // towboats: six barges (three long, two wide) pushed ahead; westbound (downriver) at z 445, eastbound (upriver) at z 505
 const tows=[];const newTow=(dir,x)=>{const list=[];for(let i=0;i<3;i++)for(let j=0;j<2;j++)list.push({m:(i*2+j+tows.length)%3?M.hop:M.cov,u:i*59.5+29.75+19.3,v:(j-.5)*10.75});
  tows.push({dir,x:x??(dir>0?-480:3380),z:dir>0?505:445,yaw:dir>0?Math.PI/2:-Math.PI/2,list,speed:2.3+rnd()*.5,ph:1,bob:0});};
 newTow(1,180);newTow(-1,1700);let towCd=200;
 const rects=()=>{const r=[];for(const b of cruiser?[...boats,cruiser]:boats){const ext=b.S.wheel[0]*1.6;r.push([...world(b,0,-ext/2),b.yaw,b.S.L/2+ext/2,b.S.B/2]);}
  for(const T of tows){r.push([T.x,T.z,T.yaw,19,6]);for(const q of T.list)r.push([...world(T,-q.v,q.u),T.yaw,29.75,5.35]);}return r;};
 out.rects=rects;
 // the people riding: spots on the promenades and the top deck, filled with street people while you're near
 const spots=b=>{const S=b.S,d0=S.decks[0],L=[];const top=b.m.floors[b.m.floors.length-1];
  for(let k=0;k<6;k++){const s=k%2?1:-1;L.push({lx:s*(d0[0]-.55),lz:d0[3]-d0[1]+4+k*((2*d0[1]-8)/6),ly:1.3,lyaw:s*Math.PI/2,anim:['idle','phone','foldArms','talk'][k%4]});}
  for(const [x,z] of S.benches)L.push({lx:x,lz:z+.05,ly:top+.02,lyaw:x>0?Math.PI/2:-Math.PI/2,anim:rnd()<.5?'sit':'sitTalk',seat:1});
  const td=S.decks[S.decks.length-1];for(let k=0;k<3;k++)L.push({lx:(k-1)*2.2,lz:td[3]+td[1]-1.6,ly:top,lyaw:0,anim:k===1?'phone':'idle'});return L;};
 const LANDB={x:0,z:0,yaw:0,bob:0},waitSpots=[{lx:508,lz:599.4,lyaw:0,anim:'phone'},{lx:512,lz:599.6,lyaw:Math.PI,anim:'talk'},{lx:513.2,lz:599.4,lyaw:-Math.PI/2,anim:'idle'},{lx:524,lz:599.3,lyaw:0,anim:'foldArms'}];
 const fill=(who,list,near)=>{let pax=who.pax||[];const live=peds?peds():[];pax=pax.filter(q=>live.includes(q)&&!q.dead&&q.ride);if(!near){who.filled=false;return pax;}
  if(!who.filled&&spawnPed){who.filled=true;for(const sp of list){if(pax.length>=list.length)break;const [x,z]=who===LANDB?[sp.lx,sp.lz]:world(who,sp.lx,sp.lz);const q=spawnPed(x,z);if(!q)continue;q.role='rider';q.ride={b:who,...sp};q.y=who===LANDB?LAND.y:WY+sp.ly;P.play(q,sp.anim);pax.push(q);}}
  return pax;};
 out.ridePed=function(q,dt){const r=q.ride;if(!r||q.dead||q.hostile||q.ragdoll>0||q.down>0||q.hitT>0||q.fear>0){q.ride=null;return false;}
  const b=r.b;let x,z,yaw;if(b===LANDB){x=r.lx;z=r.lz;yaw=r.lyaw;q.y=LAND.y;}else{[x,z]=world(b,r.lx,r.lz);yaw=b.yaw+r.lyaw;q.y=WY+b.bob+r.ly;}
  q.x=x;q.z=z;q.yaw=yaw;q.speed=0;q.vx=q.vz=0;if(q.anim!==r.anim)P.play(q,r.anim);
  r.t=(r.t||0)-dt;if(r.t<=0&&!r.seat){r.t=6+rnd()*10;r.anim=['idle','phone','foldArms','talk','idle'][Math.floor(rnd()*5)];}return true;};
 // where you stand: null (ashore), the landing, or a boat
 out.deck=null;out.t=0;
 const nextBoard=()=>{let best=null;for(const b of boats){const tc=((out.t/b.cyc+b.ph)%1)*b.cyc,w=tc<BOARD?0:b.cyc-tc;if(!best||w<best.w)best={b,w};}return best;};
 out.tOff=0;/* tests move the schedule on */
 out.step=function(dt,t){t+=out.tOff;out.t=t;const p=player();
  for(const b of boats){const tc=((t/b.cyc+b.ph)%1)*b.cyc,ox=b.x,oz=b.z,oy=b.yaw;const d=b.path.dock;
   if(tc<BOARD){b.state='dock';b.left=BOARD-tc;b.x=d.x;b.z=d.z;b.yaw+=wrap(d.yaw-b.yaw)*Math.min(1,dt*.8);b.s=0;}
   else{b.state='cruise';b.s=(tc-BOARD)*SPEED;const [x,z]=b.path.pos(b.s);b.x=x;b.z=z;b.yaw+=wrap(b.path.yawAt(b.s)-b.yaw)*Math.min(1,dt*1.5);}
   b.dir=Math.sin(b.yaw)>.3?1:Math.sin(b.yaw)<-.3?-1:0;b.wa+=dt*(b.state==='cruise'?1.5:.12);b.bob=Math.sin(t*.7+b.id.length)*.06;b.dx=b.x-ox;b.dz=b.z-oz;b.dyaw=wrap(b.yaw-oy);
   b.pax=fill(b,b.spots||(b.spots=spots(b)),p&&Math.hypot(p.x-b.x,p.z-b.z)<100);}
  LANDB.pax=fill(LANDB,waitSpots,p&&Math.hypot(p.x-516,p.z-604)<100);
  for(let i=tows.length-1;i>=0;i--){const T=tows[i];T.x+=T.dir*T.speed*dt;if(T.x>3460||T.x<-560){tows.splice(i,1);continue;}
   const nb=Math.min(...BRIDGE_X.map(x=>Math.abs(T.x-x)));T.ph+=Math.max(-.35*dt,Math.min(.35*dt,(nb<240?0:1)-T.ph));}
  towCd-=dt;if(towCd<=0){towCd=260+rnd()*260;if(tows.length<4)newTow(rnd()<.5?1:-1);}
  // you, on a deck: carried with the boat; the captain talks
  let D=out.deck;if(D&&(!p||ST.mode!=='foot'))out.deck=D=null;
  if(D&&D.b!==LANDB){const b=D.b,[lx,lz]=local({x:b.x-b.dx,z:b.z-b.dz,yaw:b.yaw-b.dyaw},p.x,p.z);if(Math.abs(lx)>b.S.B||Math.abs(lz)>b.S.L){out.deck=D=null;}/* teleported off (a cab, WASTED) */else{const [nx,nz]=world(b,lx,lz);p.x=nx;p.z=nz;p.yaw+=b.dyaw;D.y=WY+b.bob+1.3+.02;
   if(b.state==='cruise'){D.sailed=true;D.talkT-=dt;if(D.talkT<=0){D.talkT=4;const k=TALK.findIndex((q,k)=>!D.said.has(k)&&(q.x===9e9||(q.end?b.s>b.path.len-70:(q.d===b.dir&&(q.d>0?b.x>q.x:b.x<q.x)))));if(k>=0){D.said.add(k);say('Captain: '+TALK[k].t,5.5);D.talkT=7;}}}}}
  else if(D)D.y=LAND.y;
  // stepping onto the ramp from Riverside Dr
  if(!out.deck&&p&&ST.mode==='foot'&&!env.inside()){const sx=LAND.street[0],sz=LAND.street[1],dd=Math.hypot(p.x-sx,p.z-sz);
   if(dd<1.6&&Math.cos(p.yaw)<-.3&&(p.speed||0)>.4){out.deck={b:LANDB,y:LAND.y};p.x=LAND.foot[0];p.z=LAND.foot[1];p.y=LAND.y;const nb=nextBoard();say(nb.w<1?`The ${nb.b.S.short} is boarding: $${nb.b.price} at the gangway.`:`BB Riverboats: the ${nb.b.S.short} boards in ${Math.max(1,Math.ceil(nb.w/60))} min.`,3);}
   else if(dd<9&&!(out.hintT>0)){out.hintT=30;say('BB Riverboats: walk down the ramp to the landing for a river cruise.',2.6);}}
  if(out.hintT>0)out.hintT-=dt;if(out.offT>0)out.offT-=dt;
  // your own boat bumps off the big hulls; the small NPC boats steer round them
  const rs=rects();const push=(c,bump)=>{for(const [rx,rz,ry,hl,hw] of rs){if(Math.abs(c.x-rx)>hl+30||Math.abs(c.z-rz)>hl+30)continue;const o={x:rx,z:rz,yaw:ry},[lx,lz]=local(o,c.x,c.z),m=c.M.Wd/2+.6;
    if(Math.abs(lx)<hw+m&&Math.abs(lz)<hl+m){const px=hw+m-Math.abs(lx),pz=hl+m-Math.abs(lz);const [wx,wz]=px<pz?world(o,Math.sign(lx||1)*(hw+m),lz):world(o,lx,Math.sign(lz||1)*(hl+m));
     if(bump){const sp=Math.hypot(c.vx,c.vz);c.vx*=-.3;c.vz*=-.3;c.bump=Math.max(c.bump||0,Math.min(9,sp*.8));if(sp>3&&SFX.crash)SFX.crash(Math.min(1,sp/12));}c.x=wx;c.z=wz;}}};
  const mine=ST.mode==='car'&&ST.car&&ST.car.M.boat?ST.car:null;if(mine)push(mine,true);
  const tc=env.traffic&&env.traffic();if(tc)for(const c of tc.cars||[])if(c.npcBoat)push(c,false);};
 // walking on a deck: the rails keep you on; doors between the street, the landing and a boat
 out.clamp=function(x,z){const D=out.deck;if(!D)return [x,z];const p=player();
  if(D.b===LANDB){const L=LAND;
   if(x>L.ramp[0]-.4&&x<L.ramp[1]+.4&&z>L.foot[1]+2.2){out.deck=null;p.y=0;p.yaw=0;return [L.street[0],L.street[1]+.6];}// up the ramp to the street
   if(z<L.z0+.4&&Math.abs(x-L.door)<1.6){const b=boats.find(q=>q.state==='dock'&&q.left>4);
    if(b){if(D.paid!==b){if(ST.money<b.price){if(!(out.offT>0)){say(`A cruise on the ${b.S.short} is $${b.price}.`,2.4);out.offT=3;}return [x,L.z0+.6];}cash(-b.price,'BB Riverboats');D.paid=b;SFX.door&&SFX.door();}
     out.deck={b,y:WY+1.32,said:new Set(),talkT:3,sailed:false};p.yaw=b.yaw;say(`Welcome aboard the ${b.S.short}! She casts off in ${Math.ceil(b.left)} s. Walk the promenade; step off here at the landing.`,5);return world(b,-b.S.B/2+1.1,DOOR);}
    if(!(out.offT>0)){const nb=nextBoard();say(`No boat at the landing. The ${nb.b.S.short} is back in ${Math.max(1,Math.ceil(nb.w/60))} min.`,2.6);out.offT=4;}}
   x=Math.max(L.x0+.5,Math.min(L.x1-.5,x));z=Math.max(L.z0+.5,Math.min(L.z1-.4,z));
   const [a,b2,c,d]=L.term;if(x>a-.4&&x<c+.4&&z>b2-.4&&z<d+.4){const e=[x-(a-.4),(c+.4)-x,z-(b2-.4),(d+.4)-z],m=Math.min(...e);if(m===e[0])x=a-.4;else if(m===e[1])x=c+.4;else if(m===e[2])z=b2-.4;else z=d+.4;}
   return [x,z];}
  const b=D.b,S=b.S,d0=S.decks[0];let [lx,lz]=local(b,x,z);const hw=d0[0]-.35,zA=d0[3]-d0[1]+.4,zB=Math.min(d0[3]+d0[1]+3,S.L/2-S.bow-.5);
  if(b.state==='dock'&&lx<-hw+.15&&Math.abs(lz-DOOR)<1.6){out.deck={b:LANDB,y:LAND.y,paid:D.sailed?null:b};if(D.sailed)say('Thanks for sailing with BB Riverboats!',2.4);return [LAND.door,LAND.z0+.9];}
  lx=Math.max(-hw,Math.min(hw,lx));lz=Math.max(zA,Math.min(zB,lz));const cw=d0[0]-1.3+.35,c0=d0[3]-d0[1]+1.2-.35,c1=d0[3]+d0[1]-1.2+.35;
  if(Math.abs(lx)<cw&&lz>c0&&lz<c1){const e=[cw-Math.abs(lx),lz-c0,c1-lz],m=Math.min(...e);if(m===e[0])lx=Math.sign(lx||1)*cw;else if(m===e[1])lz=c0;else lz=c1;}
  return world(b,lx,lz);};
 const mat=(x,y,z,yaw)=>K.carMatrix({x,y,z,yaw,pitch:0,roll:0});
 const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;};
 const rotX=a=>new Float32Array([1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1]);
 const tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
 const R0=R;R={draw:(m,M2,o)=>{if(m)R0.draw(m,M2,o);}};/* an empty mesh (no name board) is simply skipped */
 out.draw=function(eye,t,day,atlasTex){const nt=day?day.lamps:0,litT=[.72+nt*.9,.66+nt*.75,.55+nt*.45,1],u=nt>.1?1:.35;const near=(x,z,r)=>Math.abs(x-eye[0])<r&&Math.abs(z-eye[2])<r;
  const drawBoat=b=>{if(!near(b.x,b.z,1300))return;const Mt=mat(b.x,WY+b.bob,b.z,b.yaw);R.draw(b.m.g,Mt,{gloss:.15});R.draw(b.m.lit,Mt,{tint:litT,unlit:u});if(atlasTex)R.draw(b.m.dec,Mt,{tex:atlasTex});
   R.draw(b.m.wheel,mul(Mt,mul(tr(0,b.m.wy,b.m.wz),rotX(-b.wa))),{});
   if(nt>.1&&glow){const top=b.m.floors[b.m.floors.length-1],d0=b.S.decks[0];for(let z=d0[3]-d0[1]+2;z<d0[3]+d0[1];z+=7)for(const s of [-1,1])glow(Mt,s*d0[0],b.m.floors[1]-.4,z,.55*nt,[1,.82,.52]);
    glow(Mt,d0[0]*.9,top+.4,b.S.L*.3,.8*nt,[.15,1,.3]);glow(Mt,-d0[0]*.9,top+.4,b.S.L*.3,.8*nt,[1,.15,.1]);glow(Mt,0,top+6.6,b.S.pilot[2],.9*nt,[1,1,.9]);}};
  for(const b of boats)drawBoat(b);if(cruiser)drawBoat(cruiser);
  if(near(516,604,1000)){const Ml=tr(0,0,0);R.draw(M.landing.g,Ml,{});R.draw(M.landing.lit,Ml,{tint:litT,unlit:u});if(atlasTex)R.draw(M.landing.dec,Ml,{tex:atlasTex});if(nt>.1&&glow){for(const x of [492,506,520,540])glow(Ml,x,LAND.y+3.3,LAND.z0+.4,.8*nt,[1,.85,.6]);}}
  for(const T of tows){if(!near(T.x,T.z,1400))continue;const Mt=mat(T.x,WY+T.bob,T.z,T.yaw);R.draw(M.tow.g,Mt,{gloss:.2});R.draw(M.tow.lit,Mt,{tint:litT,unlit:u});
   const Mp=mul(Mt,tr(0,6.2+T.ph*3.9,0));R.draw(M.tow.ph,Mp,{gloss:.2});R.draw(M.tow.phl,Mp,{tint:[.8+nt*.5,.85+nt*.4,.9+nt*.2,1],unlit:u});
   for(const q of T.list){const [x,z]=world(T,-q.v,q.u);const Mb=mat(x,WY,z,T.yaw);R.draw(q.m.g,Mb,{});if(nt>.1&&glow&&q.u>140)glow(Mb,q.v>0?-5.2:5.2,1.6,29.3,.8*nt,q.v>0?[.15,1,.3]:[1,.15,.1]);}
   if(nt>.1&&glow)glow(Mp,0,2.7,-5.9,1.5*nt,[1,1,.85]);}};
 out.state=()=>({boats:boats.map(b=>({id:b.id,state:b.state,left:+b.left.toFixed(1),x:+b.x.toFixed(1),z:+b.z.toFixed(1),s:b.s|0,len:b.path.len|0,pax:b.pax.length})),tows:tows.map(T=>[T.dir,T.x|0,+T.ph.toFixed(2)]),deck:out.deck&&(out.deck.b===LANDB?'landing':out.deck.b.id),landPax:(LANDB.pax||[]).length,cruiser:!!cruiser});
 out.deckName=()=>{const D=out.deck;if(!D)return '';return D.b===LANDB?'BB Riverboats · Newport Landing':D.b.S.short+(D.b.state==='dock'?' · Newport Landing':' · Ohio River');};
 // the camera stays out of the cabins, the decks above and the terminal (a point inside any of them = solid)
 out.solidAt=(x,y,z)=>{const L=LAND,[a,b2,c,d]=L.term;if(x>a-.2&&x<c+.2&&z>b2-.2&&z<d+.2&&y<L.y+4)return true;if(x>L.x0&&x<L.x1&&z>L.z0&&z<L.z1&&y<L.y)return true;
  for(const b of boats){if(Math.abs(x-b.x)>60||Math.abs(z-b.z)>60)continue;const [lx,lz]=local(b,x,z),ly=y-(WY+b.bob),S=b.S;if(Math.abs(lx)<S.B/2&&Math.abs(lz)<S.L/2&&ly<1.3)return true;
   let fy=1.3;for(const [dw,dl,dh,dz] of S.decks){if(ly>fy&&ly<fy+dh&&Math.abs(lz-dz)<dl&&Math.abs(lx)<dw){if(ly>fy+dh-.45)return true;if(Math.abs(lx)<dw-1.1&&Math.abs(lz-dz)<dl-1)return true;}fy+=dh;}}return false;};
 out.boat=id=>boats.find(q=>q.id===id);out.LAND=LAND;out.M=M;out.nextBoard=nextBoard;
 return out;}
Object.assign(exports,{makeRiver,LABELS,LAND,BRIDGE_X});
