import {browserLaunchOptions,appURL} from './lib.mjs';
// Music + title-screen checks: the recorded songs (src/realMusic.js) follow level and warp board, sit out title cards and pauses, the
// unlock fanfare plays, and the title screen's Exit button closes to the goodbye screen.
// Screenshots go to $OUT (default /tmp/claude-0/sc).
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import('./lib.mjs');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=process.env.OUT||'/tmp/claude-0/sc',file=(await appURL());
const browser=await chromium.launch({...browserLaunchOptions(),args:['--autoplay-policy=no-user-gesture-required']});
let fail=0;const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)fail++;};
async function page(vp){const p=await browser.newPage({viewport:vp});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource|CORS|viewBox/.test(m.text()))errors.push(m.text());});
 await p.addInitScript(()=>{window.__osc=0;window.__plays=[];{const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!window.__plays.includes(this))window.__plays.push(this);return P.call(this);};}window.__sounding=()=>window.__plays.filter(a=>!a.paused&&a.duration>20&&a.volume>.02).map(a=>({t:a.currentTime,v:+a.volume.toFixed(2),d:Math.round(a.duration)}));const C=window.AudioContext.prototype.createOscillator;window.AudioContext.prototype.createOscillator=function(){window.__osc++;return C.call(this);};});
 await p.goto(file);await p.waitForTimeout(900);return {p,errors};}
const dismiss=p=>p.evaluate(()=>{const d=document.getElementById('dialog');if(d.open){d.querySelector('button.primary,button')?.click();return true;}document.querySelector('.level-card,.gentlemen-card')?.click();return false;});
// 1) Title screen exit button, phone + desktop
for(const vp of [{width:390,height:780},{width:1100,height:700}]){
 const {p,errors}=await page(vp);
 const box=await p.locator('[data-action=quit-app]').boundingBox();
 check(box&&box.y+box.height<=vp.height&&box.x>=0&&box.x+box.width<=vp.width,`exit button visible in ${vp.width}x${vp.height}`);
 await p.screenshot({path:`${out}/music-home-${vp.width}.png`});
 await p.click('[data-action=quit-app]');await p.waitForTimeout(300);
 check(/Exit ShambConkins/.test(await p.textContent('#dialog')),'exit asks for confirmation');
 await p.click('#dialog button.primary');await p.waitForTimeout(500);
 check(await p.locator('.exit-screen').isVisible(),'goodbye screen shown when the tab cannot close');
 await p.screenshot({path:`${out}/music-exit-${vp.width}.png`});
 await p.click('.exit-screen [data-action=home]');await p.waitForTimeout(400);
 check(await p.locator('.title-screen').isVisible(),'back to the title screen');
 check(!errors.length,'no page errors '+JSON.stringify(errors));await p.close();
}
// 2) Board music follows level + nearest landmark; warp boards get their own style; fanfare plays
{const {p,errors}=await page({width:390,height:780});
 await p.click('text=NEW GAME');await p.click('[data-action=start-run]');
 for(let i=0;i<30;i++){await p.waitForTimeout(350);await dismiss(p);const ready=await p.evaluate(()=>!window.ShambConkins.store.busy&&!document.getElementById('dialog').open&&!document.querySelector('.level-card,.gentlemen-card'));if(ready&&i>6)break;}
 await p.waitForTimeout(1500);
 const a=await p.evaluate(()=>({np:window.ShambConkins.nowPlaying(),scene:window.ShambConkins.musicScene(),osc:window.__osc,chip:document.querySelector('.music-chip')?.textContent}));
 console.log('board',JSON.stringify(a));
 check(a.np&&a.np.zone==='mind'&&a.np.id==='mind'&&a.np.name,'Mind level plays a Mind song: '+a.np?.name+' · '+a.np?.by);
 const ear=()=>p.evaluate(()=>window.__sounding());let e1=[],e2=[];// the title cards hold the song: wait until it runs on
 for(let i=0;i<20;i++){e1=await ear();await p.waitForTimeout(1000);e2=await ear();if(e1.length&&e2.length&&e2[0].t>e1[0].t+.5)break;}
 check(e2.length>=1&&e2[0].t>(e1[0]?.t||0),'a recording is really playing '+JSON.stringify(e2));
 {const o0=await p.evaluate(()=>window.__osc);await p.waitForTimeout(3000);const o1=await p.evaluate(()=>window.__osc);check(o1-o0<8,'the old generated band stays silent ('+(o1-o0)+' oscillators in 3 s)');}
 // move the current player next to a different-biome landmark in another level
 const moved=await p.evaluate(async()=>{const S=window.ShambConkins,run=S.store.run;const n=Object.values(run.board.nodes).find(n=>n.realm==='body'&&n.type==='location');run.players[run.current].node=n.id;S.updateBoard(true);return n.id;});
 await p.evaluate(()=>window.ShambConkins.announceLevel?.(window.ShambConkins.store.run.players[window.ShambConkins.store.run.current]));
 for(let i=0;i<20;i++){await p.waitForTimeout(400);await dismiss(p);const np=await p.evaluate(()=>window.ShambConkins.nowPlaying());if(np?.zone==='body')break;}
 const b=await p.evaluate(()=>({np:window.ShambConkins.nowPlaying(),scene:window.ShambConkins.musicScene()}));
 console.log('body',JSON.stringify(b));
 check(b.np?.id==='body'&&b.np.name!==a.np.name,'Body level switches to a Body song: '+b.np?.name+' · '+b.np?.by);
 // every zone has a song of its own and starts it
 for(const z of ['spirit','horror','upside-down','warp-bond-lair','warp-hyrule','home']){await p.evaluate(z=>window.ShambConkins.mod('src/music.js').setSequencerZone(z),z);await p.waitForTimeout(1800);
  const c=await p.evaluate(()=>({np:window.ShambConkins.nowPlaying(),on:window.__sounding()}));check(c.np?.name&&c.on.length>=1,`${z}: ${c.np?.name} · ${c.np?.by} (${c.on.length} sounding)`);}
 const n0=await p.evaluate(()=>{const A=window.ShambConkins.mod('src/gameAudio.js').Audio,q=A.prototype.play;window.__clips=[];A.prototype.play=function(){window.__clips.push(this._url);return q.call(this);};return 0;});
 await p.evaluate(()=>{window.ShambConkins.unlockDialog(['ref-django'],'Sean');});await p.waitForTimeout(700);
 const cl=await p.evaluate(()=>window.__clips.length);check(cl>n0,`fanfare plays on unlock (${cl} clip)`);
 await p.screenshot({path:`${out}/music-unlock.png`});await dismiss(p);
 check(!errors.length,'no page errors '+JSON.stringify(errors));await p.close();}
await browser.close();
console.log(fail?`${fail} FAILED`:'music checks passed');process.exit(fail?1:0);
