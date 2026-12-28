// Mega Mylo: the small talks inside a stage. const TK=makeTalk(G,pad,head); TK.say(id) starts data/megaStory.js TALK[id] (the stage stands still while TK.on);
// head(who,mood,x,y,size) draws the talking head. A tap / FIRE / JUMP / Enter = whole line, then the next one; SKIP = all of it.
const {TALK}=require('src/data/megaStory.js');
const NAME={mylo:['MYLO','#7fd4ff',1.25],kc:['KC','#ff8a7a',.95],loki:['LOKI','#ffd23f',.55],suck:['LORD SUCKULON','#ff4a3a',.45],bowlzo:['BOWLZO','#7ae0b8',.75],sean:['SEAN','#8ac8ff',.8],amber:['AMBER','#ff9ad0',1.15],tell:['','#cfd6e6',1]};
function makeTalk(G,pad,head){let L=null,i=0,n=0,t=0,done=null;
 const TK={get on(){return !!L;},get line(){return L?.[i];},
  say(id,then){const q=Array.isArray(id)?id:TALK[id];if(!q)return then?.();L=q;i=n=t=0;done=then;pad?.on(false);},
  stop(){if(!L)return;L=null;pad?.on(true);const f=done;done=null;f?.();},
  next(){if(!L)return;if(t<.12)return;const s=L[i][2];if(n<s.length){n=s.length;t=0;return;}G.sfx.play('tick');if(++i>=L.length)return TK.stop();n=t=0;},
  step(dt){if(!L)return;t+=dt;const s=L[i][2],m=Math.min(s.length,n+dt*52);if(Math.floor(m/3)>Math.floor(n/3)&&/\w/.test(s[Math.floor(m)-1]||''))G.sfx.play('type',{v:.3,p:NAME[L[i][0]][2]});n=m;const g=pad?.read(0).pressed;if(g&&(g.fire||g.jump||g.dash))TK.next();},
  key(k){if(!L)return false;if(k==='escape')TK.stop();else TK.next();return true;},
  draw(x,W,H,clear){if(!L)return;const [who,mood,s]=L[i],[name,col]=NAME[who],side=W>H,w=Math.min(W-20,620),z=side?Math.min(104,H*.27):Math.min(96,W*.25),fs=side?Math.min(18,H*.044):Math.min(17,W*.043),h=Math.max(z+18,fs*1.3*4+40,who==='tell'?0:G.wrap(s,w-z-40,fs).length*fs*1.3+50),X=(W-w)/2,Y=H-h-(side?10:26),right=who==='suck'||who==='bowlzo';
   if(!clear){x.fillStyle='rgba(4,4,12,.35)';x.fillRect(0,0,W,H);}if(who==='tell'){const L2=G.wrap(s,w-50,fs*1.05),hh=L2.length*fs*1.4+26,Y2=H-hh-(side?14:44);G.box(X,Y2,w,hh,{r:12,fill:'rgba(6,6,16,.86)',line:'rgba(255,255,255,.35)'});L2.reduce((a,l,j)=>{G.small(l.slice(0,Math.max(0,Math.floor(n)-a)),W/2-0,Y2+20+j*fs*1.4,fs*1.05,{col:'#ffe9b0'});return a+l.length+1;},0);G.btn({id:'talkskip',X:X+w-84,Y:Y2-40,w:84,h:34,label:'SKIP ▸',tone:'dark'});return;}G.box(X,Y,w,h,{r:14,fill:'rgba(10,12,28,.94)',line:col,lw:2.5});const hx=right?X+w-z-9:X+9,hy=Y+(h-z)/2;x.save();G.rr(hx,hy,z,z,10);x.fillStyle='#1c2444';x.fill();x.clip();x.fillStyle='rgba(255,255,255,.05)';for(let q=0;q<z;q+=6)x.fillRect(hx,hy+q,z,2);head(who,mood,hx+z/2,hy+z/2,z,n<s.length&&Math.floor(G.T*9)%2);x.restore();G.rr(hx,hy,z,z,10);x.strokeStyle=col;x.lineWidth=2;x.stroke();
   const tx=right?X+16:X+z+22,tw=w-z-40;G.text(name,tx,Y+20,fs*1.05,{al:'left',col});G.wrap(s,tw,fs).reduce((a,l,j)=>{G.small(l.slice(0,Math.max(0,Math.floor(n)-a)),tx,Y+42+j*fs*1.3,fs,{al:'left',col:'#fff'});return a+l.length+1;},0);
   if(n>=s.length&&Math.floor(G.T*2.6)%2)G.small('▼',right?X+w-z-26:X+w-18,Y+h-14,13,{col});G.btn({id:'talkskip',X:X+w-84,Y:Y-40,w:84,h:34,label:'SKIP ▸',tone:'dark'});}};return TK;}
Object.assign(exports,{makeTalk});
