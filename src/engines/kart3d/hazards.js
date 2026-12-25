// What gets in the way on the kart courses. Every hazard is a pure function of race time, so all racers, both phones and the time-trial
// ghost see the same thing. state(c,hz,t) gives track-space parts {s,d,h,r} (centre along / across / up and hit radius) plus pose facts
// for the pictures (models: world.js). hz.mid = the middle of the road it stands on (the left or right road of a fork).
const {sdiff,wrapS,idx}=require("src/engines/kart3d/track.js");
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);
// kind -> how it moves, period, size, what touching it does (spin, squash, tumble, bump = bounced aside, lift = thrown up), the pop-up word
const KIND={
 cow:{by:'cross',per:10,r:15,hit:'spin',msg:'MOO!',col:'#fff3c8'},mole:{by:'pop',per:3.6,r:10,hit:'spin',msg:'WHACKED!',col:'#d9a066'},
 crab:{by:'cross',per:5.2,r:11,hit:'spin',msg:'PINCHED!',col:'#ff6a5a'},flyfish:{by:'leap',per:3.4,r:11,peak:22,hit:'spin',msg:'FISH SLAP!',col:'#ff7a6a'},
 weight:{by:'slam',per:4.2,r:19,hit:'squash',msg:'16 TONS!',col:'#c8d0e0'},firebar:{by:'bar',per:4.5,hit:'spin',msg:'BURNT!',col:'#ffb040'},
 scooter:{by:'cross',per:4.6,r:10,hit:'spin',msg:'WATCH IT, PAL!',col:'#ff8ad0'},raptor:{by:'cross',per:4.8,r:13,hit:'spin',msg:'CHOMP!',col:'#b8d070'},
 ghost:{by:'cross',per:6.4,r:14,lift:4,hit:'spin',msg:'BOO!',col:'#8aff6a'},bird:{by:'cross',per:6,r:13,hit:'spin',msg:'FLAMINGOED!',col:'#5ad0ff'},
 shark:{by:'leap',per:4.8,r:19,peak:34,hit:'tumble',msg:'FIN!',col:'#9ab8d0'},
 foot:{by:'slam',per:5,r:23,hit:'squash',msg:'STOMPED!',col:'#a8c080'},duck:{by:'slam',per:5.6,r:27,hit:'squash',msg:'QUACKED!',col:'#ffffff'},piston:{by:'slam',per:3.6,r:20,hit:'squash',msg:'FLATTENED!',col:'#c8d0e0'},
 barrel:{by:'roll',per:4.4,r:10,len:420,hit:'spin',msg:'ROLLED!',col:'#e0a060'},rock:{by:'roll',per:6.4,r:24,len:620,hit:'tumble',msg:'BOULDER!',col:'#d8b080'},dice:{by:'roll',per:5.4,r:19,len:560,hit:'tumble',msg:'SNAKE EYES!',col:'#ff6a6a'},snowcat:{by:'roll',per:8.5,r:24,len:520,hit:'tumble',msg:'PLOWED!',col:'#ffb86a'},
 train:{by:'train',per:7.6,r:20,cars:5,gap:34,hit:'tumble',msg:'ALL ABOARD!',col:'#ffd23f'},cycle:{by:'train',per:4.4,r:11,cars:9,gap:15,hit:'spin',msg:'DELETED!',col:'#5ae8ff'},
 jet:{by:'jet',per:3.2,r:15,hit:'spin',msg:'TOASTED!',col:'#ff9a3a'},blast:{by:'blast',per:4,r:40,hit:'tumble',msg:'KABOOM!',col:'#ffb040'},
 axe:{by:'swing',per:3.4,r:12,hit:'spin',msg:'CHOPPED!',col:'#e8eef8'},gum:{by:'post',per:1,r:13,hit:'bump',msg:'BOING!',col:'#ff8ad0'},
 twister:{by:'twist',per:9,r:26,hit:'lift',msg:'UP, UP AND AWAY!',col:'#d8e8d0'},roulette:{by:'spin',per:5,hit:'spin',msg:'HOUSE WINS!',col:'#ff5a6a'}};
const PER={};for(const k in KIND)PER[k]=KIND[k].per;
function state(c,hz,t){
 const K=KIND[hz.kind],per=hz.per||K.per,ph=hz.ph||0,q=(t+ph)/per,n=Math.floor(q),u=q-n,mid=hz.mid||0,rh=c.roadHalf[idx(c,hz.s)],A0=mid?hz.span??26:hz.span??rh*.78,R=hz.r||K.r;
 switch(K.by){
  case 'cross':{// goes across and back, resting at each side
   const w=u<.5?u*2:2-u*2,e=sm(clamp((w-.09)/.82,0,1)),moving=w>.09&&w<.91;return {parts:[{s:hz.s,d:mid-A0+2*A0*e,h:K.lift||0,r:R}],dir:u<.5?1:-1,moving,step:t*7+ph,live:true};}
  case 'pop':{const up=u<.12?sm(u/.12):u<.55?1:u<.66?1-sm((u-.55)/.11):0,hop=u>.25&&u<.45?Math.sin((u-.25)/.2*Math.PI)*14:0;return {parts:[{s:hz.s,d:hz.d,h:-13+13*up+hop,r:R}],hole:true,live:up>.6,up};}
  case 'leap':{// out of the water in an arc over the road, alternate sides
   const side=n%2?-1:1,A=(mid?A0+30:rh+46),leap=u<.5,v=u/.5,pk=hz.peak||K.peak,d=leap?mid+side*(-A+2*A*v):mid+side*A,h=leap?pk*4*v*(1-v):-30;
   return {parts:[{s:hz.s,d,h,r:R}],dir:side,leap,pitch:leap?Math.atan2(pk*4*(1-2*v),2*A):0,live:leap&&Math.abs(d-mid)<A-20,warn:u>.8};}
  case 'slam':{const H=74,h=u<.55?H:u<.6?H*(1-sm((u-.55)/.05)):u<.8?0:H*sm((u-.8)/.2);return {parts:[{s:hz.s,d:hz.d,h,r:R}],shake:u>.42&&u<.55,landed:u>=.6&&u<.62,live:h<16,warn:u>.3&&u<.6};}
  case 'bar':{const a=q*TAU*(hz.rev?-1:1),L=hz.len||42,parts=[];for(let r=0;r<=L;r+=L/5)parts.push({s:hz.s+Math.cos(a)*r,d:hz.d+Math.sin(a)*r,h:9,r:7});return {parts,angle:a,live:true};}
  case 'spin':{// a turning wheel in the floor with two arms
   const a=q*TAU*(hz.rev?-1:1),L=mid?36:58,parts=[{s:hz.s,d:mid,h:0,r:6}];for(const b of [0,Math.PI])for(const r of [L*.45,L*.8])parts.push({s:hz.s+Math.cos(a+b)*r,d:mid+Math.sin(a+b)*r,h:4,r:8});return {parts,angle:a,live:true,L};}
  case 'roll':{// comes down the road at you, drifting from side to side, then drops out of the way
   const L=K.len,x=L*(1-u/.86),on=u<.86,w=A0*.8*Math.sin(n*2.4+ph*3+u*3),fall=on?0:(u-.86)/.14;return {parts:[{s:wrapS(c,hz.s+x-L*.4),d:mid+w,h:on?0:-60*fall*fall,r:R}],roll:u*per*(hz.kind==='rock'?4:8),live:on,yaw:Math.cos(n*2.4+ph*3+u*3)*.5};}
  case 'train':{// a row of cars straight across the road, bells first
   const run=u>.62,v=(u-.62)/.38,side=n%2?-1:1,A=(mid?A0+70:c.half[idx(c,hz.s)]+90),len=K.cars*K.gap,x=-A-len+(2*A+2*len)*v,parts=[];if(run)for(let i=0;i<K.cars;i++)parts.push({s:hz.s,d:mid+side*(x+len-i*K.gap),h:0,r:R});else parts.push({s:hz.s,d:mid-side*(A+500),h:0,r:0});
   return {parts,dir:side,run,live:run,warn:u>.4,bell:u>.4&&!run};}
  case 'jet':{const on=u>.55&&u<.92,k=on?Math.min(1,(u-.55)/.06,(.92-u)/.06):0;return {parts:[{s:hz.s,d:hz.d,h:0,r:R}],k,live:k>.5,warn:u>.38&&u<=.55};}
  case 'blast':{const on=u>.72&&u<.86;return {parts:[{s:hz.s,d:hz.d??mid,h:0,r:mid?30:R}],k:on?(u-.72)/.14:0,live:u>.72&&u<.79,warn:u>.25&&u<=.72,fuse:clamp((u-.25)/.47,0,1)};}
  case 'swing':{const a=Math.sin(q*TAU)*1.05,L=110,h=L-Math.cos(a)*L;return {parts:[{s:hz.s,d:mid+Math.sin(a)*(A0+34)/.87,h:h*.7,r:R}],angle:a,live:h<26};}
  case 'post':return {parts:[{s:hz.s,d:hz.d,h:0,r:R}],live:true,step:t};
  case 'twist':{const a=q*TAU;return {parts:[{s:hz.s+Math.sin(a*2)*70,d:mid+Math.sin(a)*A0*.8,h:0,r:R}],live:true,step:t*7};}
 }
 return {parts:[],live:false};
}
// does kart k (track space s,d,h) touch the hazard right now?
function touches(c,st,k){if(!st.live)return false;for(const p of st.parts){const ds=sdiff(c,p.s,k.s),dd=k.d-p.d,dh=k.h-p.h;if(Math.abs(dh)>22||p.d*k.d<0&&c.med[idx(c,k.s)]>.5)continue;if(ds*ds+dd*dd<(p.r+8)*(p.r+8))return p;}return false;}
Object.assign(exports,{state,touches,KIND,PER,wrapS});
