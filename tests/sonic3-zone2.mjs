// ZONE 2 (the neon casino city) in the browser: opens an act, screenshots its set pieces (SHAMB_SHOTS_DIR, c<act>-<size>-*.png), then on the phone
// size lets the autopilot run the end (Act 2's mini-boss, Act 3's THE HOUSE + capsule) to the tally. The whole acts are bot-tested by
// tests/s3-zone2.mjs. Run: SHAMB_URL=... node tests/sonic3-zone2.mjs [act] [phone|fold|land]
import {open} from './lib.mjs';
const SHOTS=process.env.SHAMB_SHOTS_DIR||'/tmp',act=+process.argv[2]||1,only=process.argv[3];let bad=0;const check=(ok,msg)=>{console.log((ok?'ok   ':'FAIL ')+msg);if(!ok)bad++;};
const ready=page=>page.evaluate(()=>{const d=window.ShambConkins.store.session?.debug;if(d?.intro&&/title|select/.test(d.intro().phase))d.skipIntro(0);for(const b of document.querySelectorAll('#dialog[open] button, .pass-overlay button, .pass-card button'))if(/start|ready|play alone/i.test(b.textContent)){b.click();return;}});
const SP={1:[['start',400,1481],['signs',1050,1390],['loop1',2150,1661],['slots',3420,1440],['shaft',3690,1481],['cards',4560,1040],['tube',6100,1240],['tubeout',6950,1640],['flippers',8500,1600],['alley',9500,1760],['end',12250,1881]],
 2:[['start',400,1481],['cork',1700,1430],['table',3000,1420],['table2',3500,1380],['roof',3700,890],['sling',4330,1450],['wheels',6000,1360],['tube',7000,1560],['loops',8300,1881],['arena',9620,1881]],
 3:[['start',400,1481],['low',1600,1751],['cork',3400,1430],['wheels',4900,1380],['tube',6200,1560],['arena',7900,1971]]}[act];
for(const [w,h,tag] of [[390,780,'phone'],[752,835,'fold'],[844,390,'land']]){if(only&&only!==tag)continue;
 const {browser,page,errors}=await open({viewport:{width:w,height:h}});await page.evaluate(()=>{const st=window.ShambConkins.store.profile.settings;st.music=true;st.sound=true;});
 await page.evaluate(a=>{void window.ShambConkins.requestGame({id:'sonic3-zone2'+(a>1?'-act'+a:''),origin:'arcade',solo:true,quick:true});},act);
 let up=false;for(let k=0;k<50&&!up;k++){await page.waitForTimeout(300);if(k===12)await page.screenshot({path:`${SHOTS}/c${act}-${tag}-title.png`});if(k>=12||tag!=='phone')await ready(page);up=await page.evaluate(()=>window.ShambConkins.store.session?.debug?.state?.phase==='card');}
 check(up,`${tag}: the act opens`);await page.waitForTimeout(500);await page.screenshot({path:`${SHOTS}/c${act}-${tag}-card.png`});await page.evaluate(()=>window.ShambConkins.store.session.debug.skipCard());
 for(const [name,x,y] of SP){await page.evaluate(([x,y])=>{const d=window.ShambConkins.store.session.debug;d.rings(12);d.teleport(x,y);},[x,y]);await page.waitForTimeout(600);await page.screenshot({path:`${SHOTS}/c${act}-${tag}-${name}.png`});}
 if(tag==='phone'&&act>1&&!process.argv[4]){await page.evaluate(([x,y])=>{const d=window.ShambConkins.store.session.debug;d.rings(40);d.teleport(x,y);d.autopilot();},act===2?[9440,1881]:[7650,1971]);
  let b=null;const shots=new Set();for(let k=0;k<260;k++){await page.waitForTimeout(400);b=await page.evaluate(()=>window.ShambConkins.store.session.debug.boss);if(b&&!shots.has(b.state)){shots.add(b.state);await page.waitForTimeout(350);await page.screenshot({path:`${SHOTS}/c${act}-${tag}-boss-${b.state}.png`});}if(b?.done)break;}
  check(b?.done,`phone: the autopilot beats the boss (${JSON.stringify(b)})`);let got=false;for(let k=0;k<50&&!got;k++){await page.waitForTimeout(500);got=await page.evaluate(()=>!!window.ShambConkins.store.session?.debug.state.tally);}check(got,'phone: the act is cleared (tally)');}
 check(!errors.length,`${tag}: no page errors${errors.length?': '+errors[0]:''}`);await browser.close();}
console.log(bad?bad+' PROBLEMS':'ZONE 2 BROWSER OK');process.exit(bad?1:0);
