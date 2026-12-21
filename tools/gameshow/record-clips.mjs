// Records the gameplay clips the game shows' movie trailers cut to (owner, Dec 20: "show cuts of cpus playing the game for
// real"): opens each trailer's game in a served build, lets the game's own autopilot/CPU play it, films the screen with
// Playwright and keeps a few seconds as assets/clips/<spot>-<n>.webm (640x360 VP9, no sound).
//   SHAMB_URL=http://localhost:8123/ node tools/gameshow/record-clips.mjs [--only=<regex on spot id>] [--shots]
// --shots also saves a picture of each cut in local-test-reports/clips/ to check them by eye.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {launchBrowser,appURL} from '../../tests/lib.mjs';import {req} from '../../tests/load.mjs';
const {CM_TRAILERS}=req('src/data/commercials.js');
const arg=n=>{const a=process.argv.find(x=>x.startsWith('--'+n));return a?(a.split('=')[1]??true):null;};
const only=arg('only')?new RegExp(arg('only')):null,OUT='assets/clips',TMP='local-test-reports/clips';
fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(TMP,{recursive:true});
// per game: warm-up seconds before filming, then the cuts [start, length] in seconds after warm-up; extra page code per tick
// taps = [[x,y (fractions of the screen), seconds after launch]], keys = [[key, seconds]]: for the games' own canvas menus
const PLAN={default:{warm:8,cuts:[[0,3.2],[6,3.2]]},
 'doom':{warm:10,js:`if(!D.__st&&D.start){D.__st=1;D.start(1,1,2);}`},
 'warriors-brawl':{warm:16,keys:[['Enter',3],['Enter',5],['Escape',7],['Escape',9],['Enter',11],['Escape',12]],js:`if(D.bot!==true&&typeof D.bot!=='function')D.bot=true;`},
 'flappy-disaster':{warm:3,cuts:[[0,3],[3.4,3]]},
 'kingpin-bowling':{warm:12,cuts:[[0,4],[9,4]],js:`if(!D.__sh&&D.shop?.go){D.__sh=1;D.shop.go();}D.bot=true;`},
 'paddys-beer-pong':{warm:8,cuts:[[0,4],[8,4]]},
 'black-sabbath-pinball':{warm:10},'angry-heads':{warm:2,cuts:[[0,3],[3,3]]},
 'crappy-crush':{warm:9,taps:[[.5,.68,2.5],[.5,.68,3.5]]},
 'fight-night':{warm:10,js:`D.auto=true;`,taps:[[.5,.76,2.5],[.5,.76,3.5]]},
 'paddys-hole':{warm:7,taps:[[.5,.73,2.5],[.5,.73,3.5],[.5,.73,4.5]],drag:[5,20]},
 'living-dead-horde':{warm:9,taps:[[.5,.56,2.5],[.5,.56,3.5]]},
 't800-scan-long':{warm:24,taps:[[.5,.63,2.5],[.5,.63,3.5],[.5,.5,5]],js:`D.bot=true;`},
 'rainbow-road-kart':{warm:14,taps:[[.24,.58,2.5],[.24,.58,3.5]],js:`if(D.auto){D.auto[0]=D.auto[1]=true;}`},
 'smb-world-1':{warm:10,keys:[['Enter',2],['Enter',3],['Enter',4]],js:`if(typeof D.bot==='function')D.bot();`},
 'sonic3-zone1':{warm:9,js:`if(!D.__sk&&D.skipIntro){D.__sk=1;D.skipIntro(0);}if(!D.__ap2&&D.autopilot){D.__ap2=1;D.autopilot();}if(D.skipCard&&D.state?.phase==='card')D.skipCard();`},
 'sundown-showdown':{warm:9,taps:[[.5,.5,2.5],[.5,.5,3.5]],js:`D.bot=true;D.immortal=true;if(!D.__st&&D.start){D.__st=1;D.start();}`}};
// press whatever start/ready/vs-CPU button is up, then switch every autopilot the game has on
const DRIVE=js=>`(()=>{for(const b of document.querySelectorAll('button')){const t=(b.textContent||'').trim();if(/^(Pause|Exit|⤢|❚❚|✕)$/.test(t)||b.classList.contains('fb-fs'))b.style.visibility='hidden';}const dl=document.getElementById('sc-dl');if(dl)dl.style.display='none';
 const x=document.querySelector('[data-sct-close]');if(x&&x.offsetParent){x.click();return 'close';}
 const btns=[...document.querySelectorAll('#dialog[open] button, .pass-overlay button, [data-ready]')].filter(b=>b.offsetParent&&!b.disabled&&![...b.attributes].some(a=>a.name.startsWith('data-sct')));
 const btn=btns.find(b=>/^\\s*vs cpu/i.test(b.textContent))||btns.find(b=>/^\\s*(start game|play alone|ready|let.?s play|tap to start|start|continue)\\b/i.test(b.textContent))||btns.find(b=>b.matches('[data-ready]'));if(btn){btn.click();return 'btn';}
 const s=window.ShambConkins.store.session,D=s&&s.debug;if(!D)return 'none';
 try{${js||''}}catch{}
 try{if(typeof D.autopilot==='function'){if(!D.__ap){D.__ap=1;D.autopilot();}}else if('autopilot' in D&&D.autopilot!==true)D.autopilot=true;}catch{}
 try{const d=Object.getOwnPropertyDescriptor(D,'bot');if(d&&d.set&&!D.__bs&&typeof D.autopilot!=='function'){D.__bs=1;D.bot=true;}const b=D.bot;if(typeof b==='function')b();}catch{}
 try{if(typeof D.autobot==='function'&&!D.__ab){D.__ab=1;D.autobot();}}catch{}
 try{if(typeof D.skipIntro==='function'&&!D.__si){D.__si=1;D.skipIntro();}}catch{}
 return 'bot';})()`;
const browser=await launchBrowser(),url=await appURL();
for(const sp of CM_TRAILERS){if(only&&!only.test(sp.id))continue;const P={...PLAN.default,...(PLAN[sp.game]||{})};
 const ctx=await browser.newContext({viewport:{width:960,height:540},recordVideo:{dir:TMP,size:{width:960,height:540}}}),page=await ctx.newPage(),t0=Date.now();
 let err=null,tl=0;page.on('pageerror',e=>{err=err||e.message;});
 try{await page.goto(url,{timeout:180000});await page.waitForSelector('.title-screen',{timeout:90000});await page.waitForFunction(()=>!document.getElementById('boot'));
  await page.evaluate(id=>{const S=window.ShambConkins;S.store.profile.settings.solo={on:true,who:0,level:'normal'};S.store.profile.settings.sound=false;S.store.profile.settings.music=false;S.requestGame({id,origin:'arcade',solo:true,quick:true});},sp.game);tl=(Date.now()-t0)/1000;
  const end=Date.now()+(P.warm+Math.max(...P.cuts.map(([a,l])=>a+l))+1)*1000;
  const acts=[...(P.taps||[]).map(([x,y,t])=>({t,x,y})),...(P.keys||[]).map(([k,t])=>({t,k}))].sort((a,b)=>a.t-b.t);
  while(Date.now()<end){const el=(Date.now()-t0)/1000-tl;
   if(P.drag&&el>=P.drag[0]&&el<P.drag[1]){const a=el*1.3;if(!P.__down){P.__down=1;await page.mouse.move(480,300);await page.mouse.down();}await page.mouse.move(480+Math.cos(a)*120,300+Math.sin(a)*90,{steps:3}).catch(()=>{});}
   while(acts.length&&acts[0].t<=el){const a=acts.shift();if(a.k)await page.keyboard.press(a.k).catch(()=>{});else await page.mouse.click(a.x*960,a.y*540).catch(()=>{});}
   await page.evaluate(DRIVE(P.js)).catch(()=>{});await page.waitForTimeout(250);}
  }
 catch(e){err=err||e.message;}
 const vid=page.video();await ctx.close();const file=await vid.path();
 if(err)console.log(sp.id,'page error:',err.slice(0,120));
 P.cuts.forEach(([a,l],k)=>{const out=path.join(OUT,`${sp.id}-${k+1}.webm`);
  execFileSync('ffmpeg',['-v','error','-y','-ss',String(tl+P.warm+a),'-i',file,'-t',String(l),'-an','-vf','scale=640:360,fps=24','-c:v','libvpx-vp9','-crf','40','-b:v','0','-row-mt','1','-deadline','good','-cpu-used','4',out]);
  if(arg('shots'))execFileSync('ffmpeg',['-v','error','-y','-ss','1','-i',out,'-frames:v','1',path.join(TMP,`${sp.id}-${k+1}.png`)]);
  console.log(sp.id,k+1,(fs.statSync(out).size/1024|0)+' KB');});
 console.log(sp.id,'video',execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file]).toString().trim(),'s, wall',((Date.now()-t0)/1000).toFixed(1),'launch at',tl.toFixed(1));if(!process.env.KEEP)fs.rmSync(file,{force:true});}
await browser.close();
