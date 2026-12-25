// Runs a two-player real-time sim (engines/act/rollback.js) inside a kit scene: virtual pads for whoever plays on this phone, the CPU's
// brain, the other phone online, test bots, and the same start on both phones. Resolves with the finished state.
//   await versus(G,{sim,opts,pad:{buttons,stick},bot(st,i,skill,mem),draw(x,W,H,st),onEvent(e),map(i,input,st),count})
const {createDriver}=require('src/engines/act/rollback.js');
async function versus(G,{sim,opts={},seed=null,pad=null,bot=null,draw,onEvent=()=>{},map=null,count=3,step=null,over=null,intro=true}){
 const {s,net,cpu}=G,bits={};(pad?.buttons||[]).forEach((b,i)=>{bits[b.id]=b.bit??(1<<i);});
 if(pad){G.vpad=G.vpad||G.pad(pad);G.vpad.buttons=pad.buttons;G.vpad.on(true);}
 const mem=[{s:11},{s:29}],latch=[0,0];let D=null;
 // the other side is a person only when two play here or online; alone (a ladder, vs the CPU) the brain has it
 const read=(i,st)=>{if(i===1&&bot&&!net&&(cpu||G.np<2))return bot(st,1,G.skill(),mem[1]);if(G.st.auto&&bot)return bot(st,i,G.st.botSkill??.7,mem[i]);
  const li=G.np>1?i:0,q=G.vpad?G.vpad.read(li):{x:0,y:0,held:{},pressed:{}};let b=0;for(const k in bits)if(q.held[k]||q.pressed[k])b|=bits[k];b|=latch[i];latch[i]=0;const o={x:q.x,y:q.y,b};return map?map(i,o,st):o;};
 const sd=seed??Math.floor((net?s.random():G.rand())*1e9);D=createDriver(s,{sim,seed:sd,opts,read,onEvent});G.driver=D;s.debug.driver=D;
 if(net){// both phones start this round at the same moment
  await new Promise((res,rej)=>{let ok=false;const fin=()=>{if(!ok){ok=true;res();}};D.onMessage=m=>{if(m.rdy)fin();};s.online.send({rdy:1});const t0=Date.now(),iv=setInterval(()=>{if(!s.alive){clearInterval(iv);rej(G.STOP);}if(ok||D.gone||Date.now()-t0>25000){clearInterval(iv);s.online.send({rdy:1});fin();}},60);});}
 const show=(x,W,H)=>draw(x,W,H,D.state,D);
 if(count)await G.count(show,count);
 const st=await G.play({hz:60,pad:true,start(){this.o=0;},frame(d){if(D.over){this.o+=G.real||.016;if(this.o>(over??.6))this.end(D.state);return;}D.advance(d);step?.(D.state,d);if(D.state.over&&!net)D.over=true;},draw:show});
 D.stop();G.vpad?.on(false);return st;}
Object.assign(exports,{versus});
