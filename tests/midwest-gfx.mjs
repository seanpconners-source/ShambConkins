// The city game and the phone's 3D memory (Dec 28: "just launches into a black screen"): it must start with few GPU buffers,
// let far-away parts of the map leave again, and when the phone drops the 3D graphics it says so and starts over by itself
// (LIGHT GRAPHICS), never a silent black screen. SHAMB_URL=... node tests/midwest-gfx.mjs [WxH]
import fs from 'node:fs';import {launchBrowser,appURL} from './lib.mjs';
const [W,H]=(process.argv[2]||'500x450').split('x').map(Number),OUT=process.env.OUT||'local-test-reports/mw';fs.mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)bad++;};
const url=await appURL(),b=await launchBrowser(),c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
await c.addInitScript(()=>{const P=WebGL2RenderingContext.prototype,mk=P.createBuffer,del=P.deleteBuffer,g=HTMLCanvasElement.prototype.getContext;globalThis.__buf=0;
 P.createBuffer=function(){globalThis.__buf++;return mk.call(this);};P.deleteBuffer=function(x){globalThis.__buf--;return del.call(this,x);};
 HTMLCanvasElement.prototype.getContext=function(t,...a){const x=g.call(this,t,...a);if(t==='webgl2'&&x)globalThis.__gl=x;return x;};});
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ShambConkins);
await p.evaluate(()=>{const r=ShambConkins.mod('src/engines/trun/render.js'),o=r.createRenderer;r.createRenderer=(...a)=>globalThis.__R=o(...a);ShambConkins.requestGame({id:'midwest',origin:'arcade',solo:true,alone:true,quick:true});});
const D=f=>p.evaluate(`(()=>{const s=ShambConkins.mod('src/state.js').store.session,d=s&&s.debug;return d?(${f})(d,s):null;})()`),until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await D(f))return true;await p.waitForTimeout(250);}return false;};
const lose=()=>p.evaluate(()=>{globalThis.__old=__R;__gl.getExtension('WEBGL_lose_context').loseContext();}),light=()=>p.evaluate(()=>!!JSON.parse(localStorage['sc-mw-v1']||'{}').set?.light);
// 1. lost while it loads: starts over by itself with light graphics
await until('d=>d.phase==="load"',20000);await p.waitForTimeout(1500);await lose();
ok(await until('d=>d.gone&&d.gone.again&&d.gone.light',8000),'lost while loading: says so');await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/gfx-lost.png`});
ok(await until('d=>!d.gone&&d.phase==="pick"',60000),'started over by itself and reached the menu');ok(await light(),'LIGHT GRAPHICS is on now');
// 2. lost again in light mode: the message stays, a tap tries again
await lose();ok(await until('d=>d.gone&&!d.gone.again',5000),'lost again: the message stays');await p.waitForTimeout(1700);await p.screenshot({path:`${OUT}/gfx-lost2.png`});
await p.evaluate(()=>{const o=JSON.parse(localStorage['sc-mw-v1']);o.set.light=false;localStorage['sc-mw-v1']=JSON.stringify(o);globalThis.__buf=0;});
await p.touchscreen.tap(W/2,H*.7);ok(await until('d=>!d.gone&&d.phase==="pick"',60000),'a tap tries again');
// 3. full graphics: few buffers, and the map comes and goes with you
const n=await p.evaluate(()=>__buf),st=()=>p.evaluate(()=>{const s=__R.poolStats();return {all:s.all,pages:s.pages,mb:Math.round(s.bytes/1e6)};});
ok(n<6000,`${n} GPU buffers at the menu (were 75,000)`);
await p.keyboard.press('Enter');await until('d=>d.phase==="play"',8000);const a=await st();
for(const [x,z] of [[-4142,-2166],[-7822,-10314],[-3037,-8881],[850,-2150]]){await D(`d=>d.walkTo?d.walkTo(${x},${z}):0`);await p.waitForTimeout(1500);}
const e=await st();ok(a.pages>0&&e.pages<=e.all&&e.mb<260,`map pages on the chip ${a.pages} (${a.mb} MB) -> ${e.pages} of ${e.all} (${e.mb} MB) after Indy, Chicago, Gary, Kings Island`);
await p.screenshot({path:`${OUT}/gfx-end.png`});ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));
await b.close();console.log(bad?bad+' problem(s)':'midwest-gfx OK');process.exit(bad?1:0);
