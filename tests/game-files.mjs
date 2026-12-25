// Every game's files are on the device before it starts (owner, Dec 25): the loading card the first time, straight in the second time,
// and with the connection gone it says so and offers to play anyway. Also: every game's list splits without errors.
process.env.SHAMB_GATE='1';const {chromium,browserLaunchOptions,appURL}=await import('./lib.mjs');
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
const b=await chromium.launch(browserLaunchOptions()),ctx=await b.newContext({viewport:{width:390,height:780}}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(await appURL());await p.waitForSelector('.title-screen',{timeout:90000});await p.waitForFunction(()=>navigator.serviceWorker?.controller,null,{timeout:30000}).catch(()=>{});
const start=id=>p.evaluate(id=>{void ShambConkins.requestGame({id,origin:'arcade',quick:true});},id);
const mod='ShambConkins.mod("src/gameFiles.js")';
const lack=id=>p.evaluate(async([m,id])=>{const G=eval(m),PW=ShambConkins.mod('src/pwa.js'),U=ShambConkins.mod('src/data/userPortraits.js').USER_PORTRAITS,c=await caches.open('sc-assets');let n=0;for(const k of G.filesOf(id).must)if(!await c.match('a/'+PW.nameOf(U[k])))n++;return n;},[mod,id]);
{const id='sundown-showdown';ok(await lack(id)>0,'Sundown Showdown isn’t on the device yet');await start(id);
 ok(await p.waitForSelector('#sc-gate',{timeout:8000}).then(()=>true,()=>false),'the loading card shows');ok(!await p.evaluate(()=>!!ShambConkins.store.session),'the game waits behind it');
 await p.waitForFunction(()=>ShambConkins.store.session,null,{timeout:60000});ok(await lack(id)===0,'every file it needs is there when it starts');
 await p.evaluate(()=>{ShambConkins.store.session.finish([0,0],'test');});await p.waitForTimeout(900);await p.reload();await p.waitForSelector('.title-screen',{timeout:60000});
 let shown=false;await p.exposeFunction('__saw',()=>{shown=true;});await p.evaluate(()=>new MutationObserver(()=>{if(document.getElementById('sc-gate'))__saw();}).observe(document.body,{childList:true}));
 const t=Date.now();await start(id);await p.waitForFunction(()=>ShambConkins.store.session,null,{timeout:20000});ok(!shown&&Date.now()-t<4000,`the second time it starts right away (${((Date.now()-t)/1000).toFixed(1)} s)`);
 await p.reload();await p.waitForSelector('.title-screen',{timeout:60000});}
{await ctx.setOffline(true);await start('cv-symphony');
 ok(await p.waitForFunction(()=>/Play anyway/.test(document.getElementById('sc-gate')?.innerText||''),null,{timeout:45000}).then(()=>true,()=>false),'no connection: it says so and offers to play anyway');
 await p.click('#sc-gate [data-v="early"]').catch(()=>{});ok(await p.waitForFunction(()=>ShambConkins.store.session,null,{timeout:10000}).then(()=>true,()=>false),'and it plays');await ctx.setOffline(false);}
{const r=await p.evaluate(m=>{const G=eval(m),U=ShambConkins.mod('src/data/userPortraits.js').USER_PORTRAITS,out=[];for(const g of ShambConkins.gameRegistry){const f=G.filesOf(g.id);if(f.must.some(k=>!U[k])||f.must.length>1200)out.push(g.id);}return out;},mod);ok(!r.length,'every game has a sound list '+r.join(' '));}
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));await b.close();console.log(bad?`${bad} problem(s)`:'GAME FILES OK');process.exit(bad?1:0);
