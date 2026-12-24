// Talking, choosing and deciding, for the story-like games on act/kit.js (Shamb Manor, the pub campaign). makeTalk(G,{draw}):
//  step(o)                 a scene over the game's own picture draw(x,W,H) (o = {frame,tap,act,key,over(x,W,H),auto()})
//  say({name,face,text,…}) a caption box with a face, typed out; tap = whole text, tap again = on. T.talking = who is speaking
//  choose(title,opts,o)    buttons at the bottom -> the chosen id
//  decide(p,fn,{wait})     a decision by player p: solo/one phone = just fn(); online = made on p's phone and sent to the other
//  each(ps,fn)             the same for several players at once -> {p:value}
const {clamp}=require('src/engines/act/kit.js');
const GOLD='#ffd23f';
function makeTalk(G,{draw,box=null}={}){const {s,x,sfx,st:B,net}=G,T={talking:null,skip:false,gone:false,shown:0};let n=0;const inbox={};
 T.step=o=>G.play({pad:false,hz:60,...o,frame(d,r){o.frame?.call(this,d,r);if((B.auto||T.skip&&o.skippable)&&this.t>(B.fast||T.skip?.03:.5))o.auto?.call(this);},draw(x,W,H){o.draw?o.draw.call(this,x,W,H,this.t):draw(x,W,H,this.t);o.over?.call(this,x,W,H);}});
 T.box=(W,H,h)=>{if(box)return box(W,H,h);const w=Math.min(W-16,720);return {X:(W-w)/2,Y:H-h-10,w,h};};
 T.pause=(secs,over=null)=>T.step({skippable:true,frame(){if(this.t>(B.fast?.03:secs))this.end();},tap(){if(this.t>.25)this.end();},auto(){this.end();},over(x,W,H){over?.(x,W,H,this.t);}});
 T.say=async({name='',face=null,text,col=GOLD,line=null,mood='normal',pitch=.9,who=null,tilt=0,dark=false})=>{if(T.skip)return;T.talking=who??face??name;let shown=0,lb=0;
  await T.step({skippable:true,frame(d){shown+=d*(B.fast?900:48);if(shown<text.length&&G.T-lb>.075){lb=G.T;sfx.play('type',{v:.16,p:pitch});}if(shown>=text.length)T.talking=null;T.shown=shown;},
   tap(){if(shown<text.length)shown=1e4;else if(this.t>.12)this.end();},key(k){if(k===' '||k==='enter'){this.tap();return 1;}},auto(){if(shown>=text.length||B.fast)this.end();},
   over(x,W,H){if(dark)G.dim(.5);const fs=clamp(Math.min(W*.043,H*.034),13.5,21),q=T.box(W,H,60),w=q.w,head=face?fs*2.7:0,L=G.wrap(text,w-34-head,fs),h=Math.max(L.length*fs*1.3+fs*2.3,head*1.45),b=T.box(W,H,h+6);G.box(b.X,b.Y,b.w,b.h,{r:16,fill:'rgba(12,9,14,.93)',line:line||col,lw:2});if(face)G.face(face,b.X+head*.72,b.Y+b.h*.54,head*.62,{mood,tilt:tilt+(shown<text.length?Math.sin(G.T*13)*.03:0)});G.text(name,b.X+head*1.1+18,b.Y+fs*1.05,fs*1.05,{al:'left',col,max:b.w-60-head});let left=Math.floor(shown);L.forEach((l,i)=>{const t=l.slice(0,Math.max(0,left));left-=l.length+1;G.small(t,b.X+head*1.1+18,b.Y+fs*2.35+i*fs*1.3,fs,{al:'left',col:'#fff'});});if(shown>=text.length&&Math.sin(G.T*6)>-.3)G.small('▼',b.X+b.w-18,b.Y+b.h-13,12,{col:GOLD});}});T.talking=null;};
 // buttons along the bottom of `area` (default: the screen)
 T.choose=(title,opts,{sub='',auto=null,col=GOLD,area=null,cols=0,over=null,extra=null}={})=>T.step({enter:opts.find(o=>o.on!==false)?.id,act(id){sfx.play('select');this.end(id);},key(k){const q=+k;if(q>=1&&q<=opts.length&&opts[q-1].on!==false){this.act(opts[q-1].id);return 1;}},auto(){const L=opts.filter(o=>o.on!==false);this.end(auto!=null?auto:L[Math.floor(Math.random()*L.length)].id);},
  over(x,W,H){over?.(x,W,H,this.t);const a=area?area(W,H):{X:0,w:W,Y1:H,wide:W>H},tall=a.wide===undefined?H>W:!a.wide,m=opts.length,cl=cols||(tall?(m>4?2:1):Math.min(m,m>4?Math.ceil(m/2):4)),r=Math.ceil(m/cl),bh=a.bh||(tall?(m>4?50:48):46),gap=7,w=Math.min(a.w-16,860),bw=(w-gap*(cl-1))/cl,h=r*(bh+gap)+(sub?18:0)+30,y=a.Y1-h-6,cx=a.X+a.w/2;if(!area){x.fillStyle=(()=>{const g=x.createLinearGradient(0,y-24,0,H);g.addColorStop(0,'rgba(8,6,10,0)');g.addColorStop(.3,'rgba(8,6,10,.92)');g.addColorStop(1,'rgba(8,6,10,.98)');return g;})();x.fillRect(0,y-24,W,H);}
   G.text(title,cx,y+12,Math.min(26,a.w*.06),{col,edge:'#000',max:a.w-24});if(sub)G.small(sub,cx,y+33,Math.min(14,a.w*.036),{max:a.w-24,edge:'#000'});const y0=y+30+(sub?18:0);opts.forEach((o,i)=>{const q=Math.floor(i/cl),k=Math.min(cl,m-q*cl);G.btn({id:o.id,X:cx-(bw*k+gap*(k-1))/2+(i%cl)*(bw+gap),Y:y0+q*(bh+gap),w:bw,h:bh,label:o.label,sub:o.sub,tone:o.tone||'dark',on:o.on!==false});});extra?.(x,W,H);}});
 // ---- online: every decision is numbered the same way on both phones, so the messages find their place
 const send=(k,v)=>net.send({g:k,v:v===undefined?null:v});
 const wait=async(k,text)=>{if(k in inbox)return inbox[k];let done=false;(async()=>{while(!(k in inbox)){if(T.gone)break;const m=await net.next();if(!m){T.gone=true;break;}if(m.g)inbox[m.g]=m.v;}done=true;})();await T.step({frame(){if(done)this.end();},over(x,W,H){if(this.t<.4)return;const b=T.box(W,H,48);G.box(b.X,b.Y,b.w,48,{r:14});G.small(text+'.'.repeat(1+Math.floor(G.T*2)%3),b.X+b.w/2,b.Y+25,16,{max:b.w-20});}});return k in inbox?inbox[k]:null;};
 T.decide=async(p,fn,{text='',fallback=null}={})=>{const k='d'+(++n);if(!net)return fn();if(p===G.me){const v=await fn();send(k,v);return v;}const v=await wait(k,text||`${G.names[p]} is deciding`);return v==null&&T.gone&&fallback?fallback():v;};
 T.each=async(ps,fn)=>{const k='e'+(++n),out={};if(!net){for(const p of ps)out[p]=await fn(p);return out;}for(const p of ps)if(p===G.me)out[p]=await fn(p);send(k,out);const o=await wait(k,`Waiting for ${G.names[1-G.me]}`);if(o)for(const q of Object.keys(o))out[q]=o[q];return out;};
 return T;}
Object.assign(exports,{makeTalk});
