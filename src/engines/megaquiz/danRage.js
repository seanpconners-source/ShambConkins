// DAN VEGA LOSES IT (owner, Dec 23: "make the host more mad at chunky when he comes out because chunky doesn't know what he does"). Every time Chunky
// comes out on the Mega Money Quiz Dan lets him have it, madder on every visit, in the sketch's own words (dvLines.js r-*).
// createRage(K): K = chunkyTime's {say, st, snd, quip, nap, alive, act, hop}
//   yell(key,{pose,rage,ck})   Dan says a real line at Chunky: gets in his face, red and shaking; Chunky shrinks (ck = what he does)
//                              (pose 'yell' = the camera pushes in and his words hit the screen: shoutText)
//   entrance()                 the next rant in the list (one per visit)
//   mad(keys)                  one line out of these, the one that hasn't been used for longest
// Drawing: danFace(...) = the red face, sweat and steam over the picture (the pictures dan-mad / dan-yell win when they're in).
const TAU=Math.PI*2;
// where Dan's face is in each picture (px in the 640 x 1280 slot)
const FACE={talk:[231,142],card:[300,130],hype:[332,138],laugh:[318,115],point:[262,140],shrug:[330,113],wince:[362,140],mad:[320,130],yell:[320,130]};
const ALT={mad:'wince',yell:'hype'};// clenched teeth / mouth wide open: red they read as fury (own pictures win when they're in)
function createRage(K){const {say,st,snd,quip,nap,act}=K;let visits=0,last=[];
 const level=()=>Math.min(1,.45+visits*.08);
 async function yell(key,{pose='mad',rage=level(),ck='cower',x=.06,dx=.2,...more}={}){if(!K.alive())return;
  if(st.shot!=='chunky')K.cut('chunky');st.chunky=ck==='cower'?'sad':st.chunky;st.ck={...st.ck,anim:ck,x,dx,dan:pose,rage,shoutAt:pose==='yell'?K.now():st.ck.shoutAt,...more};if(pose==='yell')snd.sfx.thud();
  last=last.filter(k=>k!==key);last.push(key);
  st.ck.shout=pose==='yell'?K.words('r-'+key):null;await say('r-'+key);st.ck.shout=null;}
 const calm=(dan='wince',o={})=>{st.ck={...st.ck,rage:0,dan,dx:0,x:0,...o};};
 const mad=(keys,o)=>yell(keys.slice().sort((a,b)=>last.indexOf(a)-last.indexOf(b))[0],o);
 const RANTS=[
  async()=>{calm('shrug');st.chunky='stand';await say('r-plan');await nap(1100);await yell('hell');await yell('before',{pose:'yell'});},
  async()=>{st.chunky='wave';st.ck.x=-.12;await nap(500);await yell('over-by-me',{pose:'yell',x:.3,ck:'hop'});await yell('figure',{x:.3});await yell('summer',{pose:'yell',x:.3});},
  async()=>{st.chunky='wave';await quip(-1,'Hi, Dan.');await yell('fake',{pose:'yell'});await nap(500);calm('wince',{anim:'cower'});await say('r-suck');},
  async()=>{calm('wince');st.chunky='stand';await say('r-omg');await yell('plan',{ck:'lean'});await quip(-1,'...');await yell('figure');await yell('summer',{pose:'yell'});},
  async()=>{st.chunky='point';await quip(-1,'I was just trying to...');await yell('dont-talk',{pose:'yell'});await yell('over-by-me',{pose:'yell',x:.32,ck:'hop'});await nap(600);await yell('before');},
  // he sends him off, and he comes straight back
  async()=>{await yell('hell');await yell('go',{pose:'yell'});snd.crowd('ooh',.4);st.chunky='sad';st.ck={...st.ck,x:2.6,anim:'hop',rage:.3,dx:0};await K.hop(3);await nap(1500);st.chunky='wave';st.ck.x=0;await K.hop(2);snd.crowd('cheer',.4);await say('ck-back');await yell('omg',{pose:'wince',ck:'lean'});await yell('summer',{pose:'yell'});},
  async()=>{await yell('stop',{pose:'yell'});await quip(-1,'I have an id...');await yell('fake',{pose:'yell'});await yell('figure',{pose:'yell'});},
  // everything at once
  async()=>{await yell('hell',{pose:'yell'});await yell('figure',{pose:'yell'});await yell('dont-talk',{pose:'yell'});await yell('before',{pose:'yell'});await yell('summer',{pose:'yell',dx:.3});await nap(700);calm('wince',{anim:'cower'});await say('r-suck');}];
 return {yell,mad,calm,level,get visits(){return visits;},visit(){visits++;},rants:RANTS.length,async entrance(k=null){const r=RANTS[(k??createRage.next++)%RANTS.length];await r();if(K.alive())st.ck={...st.ck,rage:0,dan:null,dx:0,x:0,anim:null};}};}
createRage.next=0;
// ---- drawing: g is already at Dan's feet scale: (x, fy) feet, k = px per picture px, rage 0..1
let cv=null;
function danFace(g,pic,pose,x,fy,k,rage,t){if(!(rage>.05))return;const [fx,fyp]=FACE[pose]||FACE.talk,w=230,h=250,px=Math.max(0,fx-w/2),py=Math.max(0,fyp-h/2),kx=pic.width/640;
 if(typeof document!=='undefined'){cv=cv||document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.drawImage(pic,px*kx,py*kx,w*kx,h*kx,0,0,w,h);
  c.globalCompositeOperation='multiply';const q=c.createRadialGradient(fx-px,fyp-py,20,fx-px,fyp-py,105),a=Math.min(.95,rage*(1.05+.12*Math.sin(t*9)));q.addColorStop(0,`rgba(235,40,20,${a})`);q.addColorStop(.6,`rgba(225,40,25,${a*.75})`);q.addColorStop(1,'rgba(220,40,30,0)');c.fillStyle=q;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-in';c.drawImage(pic,px*kx,py*kx,w*kx,h*kx,0,0,w,h);c.globalCompositeOperation='source-over';
  g.drawImage(cv,x+(px-320)*k,fy+(py-1250)*k,w*k,h*k);}
 // steam out of both ears once he's really going
 if(rage>.55){const cx=x+(fx-320)*k,cy=fy+(fyp-1250)*k;g.save();for(const sd of [-1,1])for(let i=0;i<4;i++){const p=(t*1.5+i/4+(sd>0?.13:0))%1,r=(8+p*30)*k;g.globalAlpha=(1-p)*.75*Math.min(1,(rage-.55)*4);g.fillStyle='#fff';g.beginPath();g.arc(cx+sd*(62+p*95)*k,cy-(8+p*62+Math.sin(p*9+i)*8)*k,r,0,TAU);g.fill();}g.restore();}}
// what he's screaming, big on the screen: a jagged burst with shaking letters, fitted into the box x,y,w,h
function shoutText(g,text,x,y,w,h,t,age){const T=text.replace(/\.\.\./g,'').toUpperCase(),words=T.split(' ');let best=null;
 g.save();g.font='100px "SC Bangers","SC Nunito",sans-serif';const wd=words.map(a=>g.measureText(a).width),sp=g.measureText(' ').width;
 for(let n=1;n<=Math.min(4,words.length);n++){let lines=[[]],lw=[0];const tot=wd.reduce((a,b)=>a+b+sp,0),want=tot/n*1.06;words.forEach((a,i)=>{const k=lines.length-1;if(lw[k]&&lw[k]+wd[i]>want&&lines.length<n){lines.push([a]);lw.push(wd[i]+sp);}else{lines[k].push(a);lw[k]+=wd[i]+sp;}});
  const fs=Math.min(w*.8/Math.max(...lw)*100,h*.74/(lines.length*1.02));if(!best||fs>best.fs)best={fs,lines};}
 const {fs,lines}=best,tw=Math.min(w*.98,Math.max(...lines.map(l=>{g.font=`${fs}px "SC Bangers","SC Nunito",sans-serif`;return g.measureText(l.join(' ')).width;}))+fs*1.5),th=Math.min(h,lines.length*fs*1.02+fs*.95),pop=age<.12?.7+age/.12*.42:1+.12*Math.max(0,1-(age-.12)/.15);
 g.translate(x+w/2,y+h/2);g.scale(pop,pop);g.rotate(-.035+Math.sin(t*38)*.006);const N=26;
 for(const [k,col] of [[1.05,'#1a0000'],[1,'#ffd23a'],[.93,'#d3121a']]){g.fillStyle=col;g.beginPath();for(let i=0;i<N*2;i++){const a=i/(N*2)*TAU,o=i%2?.84:1+.05*Math.sin(i*7.7+Math.floor(t*14)),c=Math.cos(a),s2=Math.sin(a),q=Math.pow(Math.abs(c)**4+Math.abs(s2)**4,-.25);g.lineTo(c*q*tw/2*o*k,s2*q*th/2*o*k);}g.closePath();g.fill();}
 g.font=`${fs}px "SC Bangers","SC Nunito",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=fs*.16;g.strokeStyle='#1a0000';g.fillStyle='#fff';
 lines.forEach((l,i)=>{const ly=(i-(lines.length-1)/2)*fs*1.02+fs*.04+Math.sin(t*51+i*2)*fs*.02,lx=Math.sin(t*43+i)*fs*.025;g.strokeText(l.join(' '),lx,ly);g.fillText(l.join(' '),lx,ly);});g.restore();}
Object.assign(exports,{createRage,danFace,shoutText,ALT,FACE});
