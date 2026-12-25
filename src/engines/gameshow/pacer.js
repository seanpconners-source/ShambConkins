// A SHOW'S PACING: waits a tap can end. One place for all the shows (owner, Dec 25: "it hangs so long on certain shots... you can't
// tap to progress"): each show had its own polling loops, and a loop left behind by a line that had ended by itself swallowed the
// next tap. Here a tap ends every wait there is right now and nothing is left over: no tap is lost, none is saved up for later.
//   const pace=createPacer(s,{snd,fast:()=>1});  await pace.nap(ms) -> true (time or tap) | false (the game is gone)
//   await pace.hear(promise)  = until the line is over; a tap cuts it (snd.skip())      pace.tap() -> true if something was waiting
// The Pause card stops the clocks and holds the sound (snd.hold).
function createPacer(s,{snd=null,fast=()=>1}={}){
 const waits=new Set();let held=false,ended=0,last=performance.now();
 const end=(w,how)=>{if(!waits.delete(w))return;ended++;w.res(how);};
 const timer=setInterval(()=>{const now=performance.now(),dt=Math.min(now-last,400);last=now;
  if(!s.alive){for(const w of [...waits])end(w,'gone');clearInterval(timer);return;}
  if(!!s.paused!==held){held=!!s.paused;snd?.hold?.(held);}if(held)return;
  for(const w of [...waits])if(w.left!=null&&(w.left-=dt*fast())<=0)end(w,'time');},30);
 s.cleanup?.(()=>{clearInterval(timer);for(const w of [...waits])end(w,'gone');});
 const add=left=>new Promise(res=>{if(!s.alive)return res('gone');waits.add({left,res});});
 return {
  nap:ms=>add(Math.max(0,ms)).then(how=>how!=='gone'),
  async hear(p,max=null){let w=null;const how=await new Promise(res=>{if(!s.alive)return res('gone');w={left:max,res};waits.add(w);Promise.resolve(p).then(()=>end(w,'over'),()=>end(w,'over'));});
   if(how==='tap'||how==='gone'||how==='time')snd?.skip?.();return how;},
  tap(){if(s.paused||!waits.size)return false;for(const w of [...waits])end(w,'tap');return true;},
  get waiting(){return waits.size;},get ended(){return ended;}};}
// a tap anywhere on the game that isn't a button or a box to type in. fn(ev); returns nothing
function onShowTap(s,fn){s.on(s.body,'pointerdown',ev=>{if(s.paused||ev.target?.closest?.('button,input,textarea,select,a'))return;fn(ev);});}
Object.assign(exports,{createPacer,onShowTap});
