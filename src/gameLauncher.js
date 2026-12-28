const {store, newPlayer, logRun}=require("src/state.js");
const {gameById, selectGame, selectBoardGame, PHONE_TASK}=require("src/gameRegistry.js");
const {levelFit,levelInfo,humiliation}=require("src/levels.js");
const {bossById,BOSS_TIERS}=require("src/data/bosses.js");
const {ENGINES}=require("src/engines/index.js");
const {filesReady,filesSoon}=require("src/gameFiles.js");
const {GameSession}=require("src/engines/session.js");
const {animateRoulette}=require("src/roulette.js");
const {showDialog, closeDialog, unlockDialog, updateBoard, toast}=require("src/ui.js");
const {submitScore}=require("src/scores.js");
const {gameArtHTML, gameLogo, portraitHTML, warmFaces}=require("src/assets.js");
const {recordGame, recruitReward, availableCharacters, canRecruit, saveProfile, validatedBroforceClaims, noteRecent}=require("src/profile.js");
const {PROFILE_KEY,RUN_KEY,readDurableJSON,writeDurableJSON,validRun,BROFORCE_IDS,validBroforceAttempt,validBroforceTerminal,validBroforceEvidence,validBroforceIntent}=require('src/persistence.js');
const {pickLairVillain}=require("src/data/bondLair.js");
const {pickSouthPark}=require("src/data/southPark.js");
const {CHARACTERS, perkType}=require("src/characters.js");
const {escapeHTML, pick, runRandom, seededRandom}=require("src/utils.js");
const {sound}=require("src/audio.js");
const {pointChange}=require("src/items.js");
const {gameRecruitPool, gameHasGuaranteedRecruit, recruitmentChance, foodGame}=require("src/rewards.js");
const {pairForRun}=require("src/pairs.js");
const {isCut}=require("src/data/cutGames.js");
const {warpTheme,warpGameId,warpAllowsGame}=require("src/warpThemes.js");
const {updateProgression}=require("src/progression.js");
const {drawTriviaDifficulty,chooseTriviaDifficulty,TRIVIA_LEVELS}=require("src/engines/trivia.js");
const {boardCpuKind, soloKind, soloAloneOK, soloCoop, soloSettings, recordSolo, soloBest, soloBestText, SOLO_SKILL, SOLO_LEVEL_NAMES, netNative}=require("src/solo.js");
const {openChannel}=require("src/netPlay.js");
const {titleScreen,ownTitle}=require("src/titleScreen.js");
const {modesOf,lastMode,rememberMode}=require("src/data/gameModes.js");
const {lengthsOf,pickedLength,lengthChips}=require("src/data/gameLength.js");
const {soloHidden}=require("src/solo.js");
// R81: can this mode of a game be played from here (1P: it needs a solo version)
const modeOK=solo=>id=>{const m=gameById(id);return !!m&&!isCut(m)&&(!solo||!!soloKind(m)&&!soloHidden(m));};
const hooks={save(){},endTurn(){},beforeRoll(){},arcade(){},bossDone:null,onlineGames:()=>false,onlineAllowed:()=>true,onlineGame:null,onlineSeat:()=>0};
let launching=false,launchSerial=0;
function cancelGameLaunch(){launchSerial++;launching=false;}
function configureLauncher(options){Object.assign(hooks,options);}
const bfClone=value=>JSON.parse(JSON.stringify(value));
const bfSame=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Broforce is a normal turn-based score game now. The old co-op devil/extraction flow only survives so a save made
// in the middle of it can still show its result; no new launch enters it.
const bfGame=()=>false;
const bfResultDialogs=new WeakMap();
function showBroforceResultOnce(result,players){
 if(bfResultDialogs.has(result))return bfResultDialogs.get(result);
 const pending=presentBroforceResult(result,players).finally(()=>bfResultDialogs.delete(result));
 bfResultDialogs.set(result,pending);return pending;
}
function registeredBroforce(game){const registered=gameById(game?.id);return BROFORCE_IDS.includes(game?.id)&&game.engine==='broforce'&&game.stageId===game.id&&registered?.engine==='broforce'&&registered.stageId===game.id;}
function saveBroforceRun(run){return validRun(run)&&writeDurableJSON(RUN_KEY,run);}
function prepareBroforceAttempt(game,run,resume){
 if(!registeredBroforce(game))throw new Error('Unregistered Broforce stage');
 if(resume&&run.pending?.bfAttempt){
  const a=run.pending.bfAttempt;
  if(!validBroforceAttempt(a)||a.gameId!==game.id||!run.players.every((p,i)=>p.owner===a.owners[i]&&p.character===a.fighterIds[i]))throw new Error('Invalid saved Broforce attempt');
  return bfClone(a);
 }
 const bytes=new Uint32Array(5);globalThis.crypto.getRandomValues(bytes);
 const attemptId='bf37:'+Array.from(bytes,n=>n.toString(16).padStart(8,'0')).join('');
 const seed=bytes[0],{chooseDevil,devilHasArt}=require('src/engines/broforce/roster.js');
 return {schema:1,attemptId,gameId:game.id,stageId:game.id,seed,origin:'board',owners:['Sean','Amber'],
  fighterIds:run.players.map(p=>p.character),devilId:chooseDevil(store.profile,['Sean','Amber'],seededRandom(seed),devilHasArt)};
}
// BF-34 adapter bridge: use this saved attempt to create the mission, then call
// confirmExtraction with BF-21's completed state BEFORE s.finish. teamResult is
// only a display envelope. This closure is an accident/spoof guard, not a secret
// or a security boundary against someone editing JavaScript/localStorage.
function bindBroforceSession(session,attempt,valid){
 let evidence=null;
 const frozen=bfClone(attempt);Object.freeze(frozen.owners);Object.freeze(frozen.fighterIds);Object.freeze(frozen);
 Object.defineProperty(session,'broforceReward',{value:Object.freeze({attempt:frozen,
  confirmExtraction({devilId,devilDefeated,extraction}={}){
   if(evidence||!valid()||!session.alive||session.paused||devilId!==attempt.devilId||devilDefeated!==true||
      extraction?.active!==true||extraction.phase!=='completed'||extraction.outcome!=='extracted'||extraction.reason!=='departure')return false;
   const bf={schema:1,attemptId:attempt.attemptId,stageId:attempt.stageId,devilId,outcome:'extracted',boarded:extraction.boarded,
    aliveAtBoarding:extraction.receipts?.map(Boolean)};
   const proof={devilId,devilDefeated,receipts:extraction.receipts};
   if(!validBroforceEvidence(proof,bf,attempt))return false;
   evidence=bfClone(proof);return true;
  }
 }),writable:false});
 return ()=>evidence&&bfClone(evidence);
}
function broforceIntent(game,coop,attempt,evidence){
 if(!registeredBroforce(game)||!validBroforceTerminal(coop?.bf,attempt)||coop.kind!=='broforce'||
    coop.won!==(coop.bf.outcome==='extracted')||attempt.devilId!==null&&!CHARACTERS.some(c=>c.id===attempt.devilId))return null;
 const {schema,attemptId,stageId,devilId,outcome,boarded,aliveAtBoarding}=coop.bf;
 const bf=bfClone({schema,attemptId,stageId,devilId,outcome,boarded,aliveAtBoarding});
 if(bf.outcome==='extracted'&&(!validBroforceEvidence(evidence,bf,attempt)||
    !bf.aliveAtBoarding.every((alive,i)=>alive===!!evidence.receipts[i])))return null;
 return {bf,evidence:bf.outcome==='extracted'?bfClone(evidence):null};
}
function recoverBroforceResult(result){
 const run=store.run,a=result.bfAttempt,intent=result.bfIntent;
 if(!a||!intent)return {ok:true,grants:[]}; // Old results never gain new authority.
 if(run?.pending!==result||result.origin!=='board'||!registeredBroforce(gameById(result.gameId))||!validRun(run)||!validBroforceIntent(intent,a))return {ok:false,invalid:true};
 const previous=readDurableJSON(RUN_KEY)?.pending;
 if(!bfSame(previous?.bfAttempt,a)||!['game','result'].includes(previous?.kind)||
    previous.kind==='result'&&!bfSame(previous.bfIntent,intent))return {ok:false,invalid:true};
 // First write is the recoverable intent. A failed write never reaches profile IO.
 if(!saveBroforceRun(run))return {ok:false};
 const durable=readDurableJSON(RUN_KEY)?.pending;
 if(!bfSame(durable?.bfAttempt,a)||!bfSame(durable?.bfIntent,intent))return {ok:false};
 const claims=validatedBroforceClaims(store.profile.broforceClaims||{});
 if(store.profile.broforceClaimsBlocked||!claims||Object.values(claims).some(r=>r.attemptId===a.attemptId&&r.devilId!==a.devilId))return {ok:false,invalid:true};
 try{
  const {planBroforceAwards,applyBroforceAwards}=require('src/engines/broforce/rewardPolicy.js');
  const plan=planBroforceAwards({profile:store.profile,origin:'board',owners:a.owners,attemptId:a.attemptId,devilId:a.devilId,
   boarded:intent.bf.boarded,aliveAtBoarding:intent.bf.aliveAtBoarding,won:intent.bf.outcome==='extracted'});
  const applied=applyBroforceAwards(store.profile,plan);
  // Preserve the photo library's nonenumerable active selection across BF-27's JSON clone.
  if(store.profile.photoHuntPair&&!Object.hasOwn(applied.profile,'photoHuntPair'))Object.defineProperty(applied.profile,'photoHuntPair',{value:store.profile.photoHuntPair,writable:true,configurable:true});
  if(applied.grants.length){
   // Only fresh owner-specific recruits need a new durable profile transaction.
   if(!saveProfile(applied.profile,{durable:true}))return {ok:false};
   Object.assign(store.profile,applied.profile);
  }else{
   // A replay may already have committed receipts. Verify their durable copies
   // before acknowledging, but never require a redundant profile write.
   const persistedClaims=validatedBroforceClaims(readDurableJSON(PROFILE_KEY)?.broforceClaims||{});
   if(!persistedClaims||Object.entries(claims).some(([key,receipt])=>
      receipt.attemptId===a.attemptId&&!bfSame(persistedClaims[key],receipt)))return {ok:false};
  }
  const grants=a.owners.flatMap((owner,i)=>{
   const receipt=store.profile.broforceClaims?.['bf27:'+JSON.stringify([a.attemptId,owner])];
   return intent.bf.outcome==='extracted'&&intent.bf.boarded[i]&&receipt?.devilId===a.devilId?[{owner,characterId:a.devilId}]:[];
  });
  result.bfGrants=grants;result.bfCommitted=true;result.unlocked=[];
  // Ack failure is recoverable: profile receipts are already durable. Never undo them.
  saveBroforceRun(run);
  return {ok:true,grants};
 }catch(error){console.error('Broforce reward recovery rejected',error);return {ok:false,invalid:true};}
}
async function presentBroforceResult(result,players){
 const run=store.run,serial=launchSerial,valid=()=>store.run===run&&serial===launchSerial;
 let recovered={ok:true,grants:[]};
 if(result.origin==='board'){
  recovered=recoverBroforceResult(result);
  while(!recovered.ok&&!recovered.invalid){
   const retry=await showDialog({title:'Reward save pending',body:'Browser storage is unavailable. This reward save is not confirmed. Keep this result open and retry. If you leave, use Settings → Export backup before closing the browser.',choices:[{label:'Retry saving',value:'retry',primary:true}]});
   if(retry===null||!valid())return null;
   recovered=recoverBroforceResult(result);
  }
 }
 const game=gameById(result.gameId),bf=result.bfIntent?.bf||result.coop?.bf;
 const won=bf?.outcome==='extracted',practice=result.origin!=='board';
 const grants=recovered.grants||[];
 // Never fill generic unlocked/unlockOwner: continueRun would show an incorrect
 // shared-roster dialog. The owner-specific cards below are the sole BF reveal.
 result.unlocked=[];
 return showDialog({title:won?'Helicopter extraction complete':'Mission ended',source:game?.source,
  html:`<div class="result-portraits">${players.map((p,i)=>`<div>${portraitHTML(p.character,'portrait mini',bf?.boarded?.[i]?'win':'sad')}<b>${escapeHTML(p.name)}</b></div>`).join('')}</div><div class="big-result">${escapeHTML(result.scores?.[0]??0)} + ${escapeHTML(result.scores?.[1]??0)}</div><p>${escapeHTML(result.label||game?.title||'Broforce')}</p>${grants.map(g=>{const c=CHARACTERS.find(c=>c.id===g.characterId);return `<div class="recruit-result"><strong>NEW CHARACTER ADDED</strong>${portraitHTML(g.characterId,'portrait mini','win')}<b>${escapeHTML(c?.name||g.characterId)}</b><p>Added to ${escapeHTML(g.owner)}’s roster · saved for future games.</p></div>`;}).join('')}<p>${practice?'Practice · No XP, unlocks, or board rewards applied.':recovered.invalid?'Reward evidence could not be verified. No new reward applied.':grants.length?'Only living helicopter boarders receive the exact devil.':'No new character awarded.'}</p>${result.extra?`<p>${escapeHTML(result.extra)}</p>`:''}`,
  choices:[{label:practice?'Back to the arcade':'Back to the board',value:'ok',primary:true}]});
}
async function settleBroforceGame(game,scores,label,origin,players,coop,returnToRoll,authority){
 const run=store.run,serial=launchSerial,valid=()=>serial===launchSerial&&store.run===run;
 store.session=null;
 const result={kind:'result',gameId:game.id,scores:Array.isArray(scores)&&scores.length===2&&scores.every(Number.isFinite)?scores:[0,0],label:typeof label==='string'?label:'',winner:null,rewards:[0,0],extra:'',origin,coop,returnToRoll,unlocked:[]};
 if(origin==='board'){
  const a=authority?.attempt,saved=readDurableJSON(RUN_KEY)?.pending;
  const intent=a&&bfSame(run.pending?.bfAttempt,a)&&bfSame(saved?.bfAttempt,a)&&saved.kind==='game'?
   broforceIntent(game,coop,a,authority.evidence):null;
  if(intent){result.bfAttempt=bfClone(a);result.bfIntent=intent;}
  else result.extra='No reward: this mission’s saved attempt and extraction evidence did not match.';
  run.phase='result';run.pending=result;
  // presentResult persists the intent before any award, including on crash replay.
  if(!intent)saveBroforceRun(run);
 }
 const continued=await presentResult(result,players);
 if(continued===null||!valid())return;
 store.busy=false;if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();else hooks.arcade();
}
// Solo players: the chosen person (their New Game pick) and a CPU wearing the other pick (or a random face if both match).
function soloPlayers(run,who){const pickOf=i=>({name:store.setupNames?.[i]??run?.players?.[i]?.name??(i?'Amber':'Sean'),character:store.setupSelected?.[i]||run?.players?.[i]?.character||(i?'amber':'sean')});
 const me=pickOf(who),other=pickOf(1-who),pool=availableCharacters(store.profile,who?'Sean':'Amber').filter(id=>id!==me.character);
 const cpuChar=other.character!==me.character?other.character:(pool.length?pick(pool):'gordon-ramsay');
 const cpuName=`${(CHARACTERS.find(c=>c.id===cpuChar)?.name||'').split(' ')[0]||'Rival'} (CPU)`;
 return [newPlayer(me.name,me.character,who),{...newPlayer('CPU',cpuChar,1-who),name:cpuName}];}
// duel (src/duel.js): an online match. Both phones play the 1P version from duel.seed; settleSolo waits for the other
// phone through duel.finish() and offers duel.rematch().
async function requestGame({id=null,filter='all',origin='board',resume=false,returnToRoll=false,solo=false,duel=null,difficulty=null,quick=false,restart=false,alone=null,title=false,guide=null}={}){
 warmFaces(store.run&&origin==='board'?store.run.players.map(p=>p.character):store.setupSelected); // ready for the get-ready card
 if(launching||store.session)return false;
 // R81: one Arcade tile per game opens the mode played last (src/data/gameModes.js)
 if(id&&origin==='arcade'&&!duel&&!restart&&!title&&modesOf(id)?.lead===id){const m=lastMode(id);if(m!==id&&modeOK(solo)(m))id=m;}
 launching=true;store.busy=true;store.arcade=origin!=='board';
 const run=store.run,serial=++launchSerial,valid=()=>serial===launchSerial&&store.run===run;returnToRoll=returnToRoll||!!(resume&&run?.pending?.returnToRoll);const selectionRun=run||{gameHistory:[],familyBags:{}};if(run&&!(origin!=='board'&&BROFORCE_IDS.includes(id)))run.levelRealm=origin==='board'?run.board.nodes[run.players[run.current].node]?.realm:undefined;
 // Practice and arcade play must not consume the saved board's random stream.
 const random=origin==='board'&&run?()=>runRandom(run):Math.random;
 // A themed warp zone only deals its own games: a roulette, a task space or a challenge item there plays the zone's game instead.
 const warp=origin==='board'&&!resume&&warpTheme(run)?run:null;
 if(warp&&id&&id!=='phone-task'&&!warpAllowsGame(run,gameById(id)))id=null;
 if(origin==='board'&&run?.mutation&&!warp&&!BROFORCE_IDS.includes(id))id='rainbow-rivals';
 if(!id&&!warp&&origin==='board'&&run?.pairState?.queuedGames?.length&&filter==='all')id=run.pairState.queuedGames.shift();
 if(warp&&(id==='phone-task'||gameById(id)?.engine==='task'))id=null;
 const warpPick=warp&&!id?warpGameId(run,filter==='trivia'?'trivia':'all',random,g=>!!gameById(g)&&!isCut(g)):null;
 if(origin==='board'&&!resume&&(id==='phone-task'||gameById(id)?.engine==='task')){id=null;filter='taskmaster';}
 let game;try{game=id==='phone-task'?PHONE_TASK:id?gameById(id):warpPick?gameById(warpPick):(origin==='board'?selectBoardGame:selectGame)(selectionRun,store.profile,run?.mutation?'arcade':filter,random);}catch(error){launching=false;store.busy=false;toast('Challenge selection recovered. Try rolling again.');console.error(error);if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();return false;}
 // Online board game (src/netBoard.js): only games both phones can play at once (their 1P versions) are dealt.
 if(origin==='board'&&!resume&&game&&hooks.onlineGames()&&!hooks.onlineAllowed(game)){const alt=warp?warpGameId(run,'all',random,g=>!!gameById(g)&&hooks.onlineAllowed(gameById(g))):null;try{game=(alt&&gameById(alt))||selectBoardGame(selectionRun,store.profile,'all',random);}catch(error){console.error(error);}id=null;}
 if(origin==='board'&&hooks.onlineGames()&&filter!=='all'&&game&&game.category!==filter)filter='all';
 // 1P board game (run.cpu, src/cpuBoard.js): a game with no vs-CPU (or play-alone) version is swapped for one that has it.
 if(origin==='board'&&!resume&&game&&run?.cpu&&!boardCpuKind(game)){const alt=warp?warpGameId(run,'all',random,g=>!!boardCpuKind(gameById(g))):null;try{game=(alt&&gameById(alt))||selectBoardGame(selectionRun,store.profile,'all',random);}catch(error){console.error(error);}id=null;}
 if(!resume&&origin==='board'&&game?.engine==='yahtzee'&&game.diceCount!==6&&random()<.5)game=gameById('cheaters-yahtzee');
 if(warpPick&&game){run.gameHistory.push({id:game.id,family:game.family});run.gameHistory=run.gameHistory.slice(-60);}
 else if(!id&&!resume&&selectionRun.gameHistory.at(-1))selectionRun.gameHistory.at(-1).id=game?.id||selectionRun.gameHistory.at(-1).id;
 if(!game||!ENGINES[game.engine]){launching=false;store.busy=false;toast('This challenge could not be found. The board is ready.');if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();return false;}
 if(bfGame(game)&&!registeredBroforce(game)){launching=false;store.busy=false;toast('Broforce stage registration is incomplete.');return false;}
 if(origin==='board'&&resume&&BROFORCE_IDS.includes(game.id)&&run.pending?.bfIntent){launching=false;const result=run.pending;const continued=await presentResult(result);if(continued!==null&&valid()){store.busy=false;returnToRoll?hooks.beforeRoll():hooks.endTurn();}return false;}
 let bfAttempt=null;
 if(origin==='board'&&bfGame(game)){
  try{bfAttempt=prepareBroforceAttempt(game,run,resume);}catch(error){console.error(error);launching=false;store.busy=false;toast('Broforce attempt could not be prepared. No reward applied.');return false;}
 }
 if(game.engine==='trivia'){
  const savedDifficulty=resume&&run?.pending?.triviaDifficulty;
  const triviaDifficulty=TRIVIA_LEVELS.includes(savedDifficulty)?savedDifficulty:origin==='dev'?chooseTriviaDifficulty(game.triviaTag||'mixed',random):drawTriviaDifficulty(store.profile,game.triviaTag||'mixed',random);
  game={...game,triviaDifficulty};if(origin==='arcade')saveProfile(store.profile);
 }
 if(id&&!resume&&run&&origin==='board'){run.gameHistory.push({id:game.id,family:game.family});run.gameHistory=run.gameHistory.slice(-60);}
 if(origin==='board'){run.phase='game';run.pending={kind:'game',gameId:game.id,origin,returnToRoll,...(game.triviaDifficulty?{triviaDifficulty:game.triviaDifficulty}:{}),...(bfAttempt?{bfAttempt}:{})};run.roundsWithoutGame=0;
  if(bfAttempt){if(!saveBroforceRun(run)){launching=false;store.busy=false;toast('Browser storage is unavailable. Broforce has not started; retry after storage is available.');return false;}}
  else hooks.save();
 }
 if(!id&&!resume){const played=await animateRoulette(game,run?.mutation?'arcade':game.engine==='trivia'?'trivia':filter,warpPick?warpTheme(run)[game.engine==='trivia'?'trivia':'games'].map(gameById).filter(Boolean):null);if(!valid())return false;if(!played){launching=false;store.busy=false;if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();else hooks.arcade();return false;}}
 // Online board game: both phones play the game's 1P version at once from one seed; this (host) phone settles it.
 if(origin==='board'&&hooks.onlineGames()&&hooks.onlineAllowed(game)&&!bfGame(game)){
  launching=false;const out=await hooks.onlineGame(game,{difficulty});
  if(store.run!==run)return false;
  if(!out){store.busy=false;returnToRoll?hooks.beforeRoll():hooks.endTurn();return false;}
  const me=hooks.onlineSeat(),scores=[0,0],won=[false,false],recruits=[[],[]];
  scores[me]=Math.max(0,out.mine.score|0);scores[1-me]=out.theirs.done&&!out.theirs.quit?Math.max(0,out.theirs.score|0):0;
  won[me]=!!out.mine.won;won[1-me]=!!out.theirs.won&&!out.theirs.quit;recruits[me]=out.mine.recruits||[];recruits[1-me]=out.theirs.recruits||[];
  const both=won[0]||won[1],team={tied:false,humanTotal:scores[0]+scores[1],cpuTotal:0,cpuScores:[0,0],duration:0};
  const coop=game.bossId?{kind:'boss',won:both,bossId:game.bossId,...team}:game.engine==='horde'||game.invaderMode==='coop'?{kind:'survival',won:both,...team}:null;
  const label=`${game.title}: ${run.players.map((p,i)=>`${p.name} ${scores[i].toLocaleString()}`).join(' · ')}${out.forfeit?` (${run.players[1-me].name} left the game)`:''}`;
  updateBoard(true);
  return settleGame(game,scores,label,'board',run.players,coop,returnToRoll,null,recruits);
 }
 const boardCpu=origin==='board'&&run?.cpu&&!bfGame(game)?boardCpuKind(game):null;
 let soloKindNow=solo&&origin==='arcade'?soloKind(game):boardCpu;
 // Play alone or vs the CPU (owner, Nov 23): asked on the start card for games where both make sense (solo.js soloAloneOK)
 if(game.guideOnly&&soloKindNow&&!boardCpu&&!duel&&soloAloneOK(game))alone=true;// a game show with 1 player: on your own (solo.js)
 const aloneAsk=soloKindNow==='cpu'&&!boardCpu&&!duel&&alone==null&&soloAloneOK(game);if(alone&&!duel&&soloAloneOK(game))soloKindNow='game';
 const soloSet=soloKindNow?{...soloSettings(store.profile),...(boardCpu?{who:0,level:run.cpu.level}:{}),...(duel?{who:duel.who===1?1:0}:{})}:null;
 const soloNote=aloneAsk?`<p class="solo-note"><b>1 PLAYER</b> Play a whole game on your own for a personal best, or take on a CPU (${SOLO_LEVEL_NAMES[soloSet.level]}).${soloBestText(store.profile,game.id)?` ${escapeHTML(soloBestText(store.profile,game.id))}.`:''}</p>`:alone&&soloKindNow==='game'?`<p class="solo-note"><b>SOLO · ON YOUR OWN</b> A whole game, just you. Beat your best.${soloBestText(store.profile,game.id)?` ${escapeHTML(soloBestText(store.profile,game.id))}.`:''}</p>`:boardCpu==='alone'?`<p class="solo-note"><b>SOLO</b> Just you this time: ${escapeHTML(run.players[1].name)} sits this one out and earns nothing, and it is softened for one player. The points are all yours.</p>`:soloKindNow?`<p class="solo-note"><b>${soloKindNow==='cpu'?`SOLO · ${soloCoop(game)?'WITH':'VS'} CPU (${SOLO_LEVEL_NAMES[soloSet.level].toUpperCase()})`:'SOLO RUN'}</b> ${soloKindNow==='cpu'?soloCoop(game)?'A CPU teammate plays alongside you.':'You play against a CPU opponent.':soloKindNow==='alone'?'Just you: the co-op game without a teammate, with fewer enemies to fit one player. Tap Exit any time to bank your score.':soloKindNow==='game'?'A whole game on your own. Beat the replay score to win. Tap Exit any time to bank your score.':soloKindNow==='rounds'||soloKindNow==='turns'?'Play round after round, each one faster, until you miss a round’s goal. Tap Exit any time to bank your score.':'Play level after level until the run ends. Tap Exit any time to bank your score.'}${soloBestText(store.profile,game.id)?` ${escapeHTML(soloBestText(store.profile,game.id))}.`:''}</p>`:'';
 // quick: started from the Arcade's own Play button (src/arcadeConsole.js), which already shows the rules: no extra
 // Start/Back card (owner, Nov 3). Online challenges and board games keep it.
 const lastAlone=(()=>{try{return localStorage.getItem('sc-alone-'+game.id);}catch{return null;}})();
 // R82 (owner, Dec 14): a 1-player Arcade game opens on its own title screen (src/titleScreen.js) instead of the start card.
 // Games with their own title screen (ownTitle: Price Is Right, SMB, Simon, Seanic...) skip ours at every step and start
 // straight on theirs (owner, Dec 20); their mode is picked on the Arcade hero (arcadeConsole modePickHTML).
 let titleChoice=null;const own=ownTitle(game),titleOK=origin==='arcade'&&solo&&!duel&&!restart&&!!soloKindNow&&!boardCpu&&!own&&!guide&&!game.noTitle;
 if(titleOK){const canPick=soloAloneOK(game)&&!game.guideOnly,base=soloKind(game);
  filesSoon(game);/* the download starts while they look at the title */
  const ts=await titleScreen({game,players:soloPlayers(run,soloSet.who),mode:'pre',canPick,kind:base,alone:canPick?(alone!=null?!!alone:lastAlone!=='cpu'):null,modeOK:modeOK(true)});
  if(!valid())return false;
  if(ts.action==='mode'){rememberMode(ts.id);launching=false;store.busy=false;return requestGame({id:ts.id,origin,solo,quick,title:true});}
  if(ts.action!=='start'){launching=false;store.busy=false;hooks.arcade();return false;}
  if(canPick){alone=!!ts.alone;soloKindNow=alone?'game':base;}
  soloSet.level=soloSettings(store.profile).level;titleChoice='start';}
 // R81: 2-player Arcade start card lists the game's modes (chips); picking one reopens the card for that mode
 const cardModes=origin==='arcade'&&!duel&&!restart&&!titleChoice&&!soloKindNow?modesOf(game.id):null;let cardPick=null;
 const onMode=ev=>{const b=ev.target.closest?.('[data-mode-id]');if(!b||b.disabled||b.dataset.modeId===game.id)return;ev.preventDefault();cardPick=b.dataset.modeId;closeDialog();};
 if(cardModes)document.addEventListener('click',onMode,true);
 const modeChips=cardModes?`<div class="mode-chips" role="group" aria-label="${escapeHTML(cardModes.word)}"><small>${escapeHTML(cardModes.word.toUpperCase())}</small><div>${cardModes.modes.map(m=>`<button type="button" data-mode-id="${escapeHTML(m.id)}" class="${m.id===game.id?'on':''}"${m.id!==game.id&&!modeOK(false)(m.id)?' disabled':''}>${escapeHTML(m.label)}</button>`).join('')}</div></div>`:'',lens=origin==='arcade'&&!duel&&!restart&&!titleChoice&&!soloKindNow&&!!lengthsOf(game.id),lenChips=lens?lengthChips(game.id,'mode-chips'):'';
 let choice=titleChoice?titleChoice:guide||(quick&&origin==='arcade'&&!cardModes&&!lens||restart)&&!duel&&!aloneAsk?'start':await showDialog({local:!!duel,title:game.title,source:game.source,logo:gameLogo(game),html:`${modeChips}${lenChips}${gameArtHTML(game)}${duel?`<p class="solo-note"><b>${duel.board?'BOARD GAME':'ONLINE DUEL'} · VS ${escapeHTML(duel.opponent?.name||'Player 2')}</b> ${netNative(game)?`Head to head: you play your own turns on this phone and see ${escapeHTML(duel.opponent?.name||'Player 2')}’s moves as they make them.`:`You both play ${duel.board?'the 1-player version':'this'} at the same time from the same start. Highest score wins. Tap Exit any time to bank your score.`}</p>`:soloNote}<div class="how-to"><b>HOW TO PLAY · ${escapeHTML(game.duration.toUpperCase())}</b>${escapeHTML(game.rules)}</div>${run?.mutation&&origin==='board'&&!bfGame(game)?'<p style="font-size:12px">You are one team. Each person races a live CPU driver, then both relay scores are combined.</p>':''}`,choices:[...(aloneAsk?[{label:'Play alone',value:'alone',primary:lastAlone!=='cpu'},{label:`Vs CPU (${SOLO_LEVEL_NAMES[soloSet.level]})`,value:'vscpu',primary:lastAlone==='cpu'}]:[{label:'Start game',value:'start',primary:true}]),{label:duel?.board?'Skip (score 0)':origin==='board'?'Return to board':'Back to arcade',value:'cancel'}]});
 if(aloneAsk&&(choice==='alone'||choice==='vscpu')){alone=choice==='alone';if(alone)soloKindNow='game';try{localStorage.setItem('sc-alone-'+game.id,alone?'alone':'cpu');}catch{}choice='start';}
 if(!valid())return false;
 if(cardModes)document.removeEventListener('click',onMode,true);
 if(cardPick){rememberMode(cardPick);launching=false;store.busy=false;return requestGame({id:cardPick,origin,solo,quick,title:true});}
 if(choice===null){launching=false;store.busy=false;return false;}
 if(choice!=='start'){launching=false;store.busy=false;if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();else if(!duel?.board)hooks.arcade();return false;}
 if(origin!=='dev'&&game.id!=='phone-task'){noteRecent(store.profile,game.guideOnly?'game-show-guide':game.arcadeAs||game.id);if(origin==='arcade')rememberMode(game.id);saveProfile(store.profile);}
 // Arcade play uses the latest new-game screen picks (names + characters); the draft starts from the saved run.
 let players=soloKindNow&&!boardCpu?(duel?.players?duel.players.map(p=>({...p})):soloPlayers(run,soloSet.who)):origin==='board'?run.players:run?structuredClone(run.players).map((p,i)=>({...p,name:store.setupNames?.[i]||p.name,character:store.setupSelected?.[i]||p.character})):[newPlayer(store.setupNames?.[0]??'Sean',store.setupSelected?.[0]||'sean',0),newPlayer(store.setupNames?.[1]??'Amber',store.setupSelected?.[1]||'amber',1)];
 if(alone&&soloKindNow==='game'&&!duel)players.length=1;
 // its pictures, sounds and songs first (owner, Dec 25), so it runs the way it was meant to from the first second
 if(!await filesReady(game,{back:origin!=='board'&&!duel,alive:valid})){launching=false;store.busy=false;if(valid()&&origin!=='board'&&!duel)hooks.arcade();return false;}
 if(duel&&netNative(game))return netGame(game,duel,valid);
 if(soloKindNow==='turns')return soloTurnRounds(game,players,soloSet,valid,duel);
 let delivered=false,getEvidence=()=>null;
 const session=new GameSession(game,players,(scores,label)=>{
  if(bfGame(game)){
   if(delivered||!valid()||store.session!==session||!session.finished)return;
   delivered=true;
  }
  // a menu game that ran one of its games (The Price Is Right's pricing games): scores/bests go to that game
  if(session.solo&&!session.solo.board){void settleSolo(session.scoreAs&&gameById(session.scoreAs)||game,scores,label,players,{...session.solo,progress:session.soloProgress,guide:session.guide},session.broforceRecruits||session.gameRecruits);return;}
  // 1P board game, a co-op game played alone: the human's result is the team's.
  const alone=session.solo?.board&&session.solo.kind==='alone'?{kind:game.bossId?'boss':'survival',won:!!session.solo.won,tied:false,humanTotal:Math.max(0,scores[0]|0),cpuTotal:0,cpuScores:[0,0],duration:0,sitOut:run.cpu?.seat??1,...(game.bossId?{bossId:game.bossId}:{})}:null;
  if(session.guide&&origin==='arcade')backToGuide=session.guide;void settleGame(game,scores,label,origin,players,alone||session.teamResult,returnToRoll,bfAttempt?{attempt:bfAttempt,evidence:getEvidence()}:null,session.broforceRecruits||session.gameRecruits);
 });
 if(soloKindNow){const best=soloBest(store.profile,game.id);session.solo={kind:soloKindNow,alone:!!(alone&&soloKindNow==='game'),who:soloSet.who,level:soloSet.level,skill:SOLO_SKILL[soloSet.level],best:best?.score||0,bestLevel:best?.level||0,duel,board:!!boardCpu};if(duel)duelSeed(session,duel,game,0);}
 if(bfAttempt)getEvidence=bindBroforceSession(session,bfAttempt,()=>valid()&&store.session===session&&!delivered);
 // Restart from the pause card (owner, Nov 3): the same game again from the start, same players and settings, no Start card.
 // Not online (both phones would have to agree) and not a board Broforce attempt (its result is guarded against retries).
 if(!duel&&!(origin==='board'&&(bfGame(game)||hooks.onlineGames())))session.restart=origin==='board'?{id:game.id,origin,resume:true,returnToRoll,difficulty}:{id:game.id,origin,solo,difficulty,filter,...(alone!=null?{alone}:{}),...(guide?{guide}:{})};
 session.practice=origin==='dev';session.origin=origin;if(origin==='arcade'&&!duel){const n=pickedLength(game.id);if(n)session.gameLen=n;}if(guide)session.guide=guide;session.switchTo=opts=>switchGame(session,opts);session.relaunch=()=>relaunchGame(session);session.returnToRoll=returnToRoll;if(difficulty!=null)session.difficulty=difficulty;curDifficulty=difficulty|0;store.session=session;session.active=origin==='board'?run.current:0;session.updateScores();launching=false;
 try{await ENGINES[game.engine](session);}catch(error){console.error('Game engine failure',game.id,error);if(valid()&&session.alive){session.dispose();store.session=null;store.busy=false;await showDialog({title:'Let’s get you back to the board',body:'This challenge was interrupted. No rewards were applied.',choices:[{label:'Continue',value:'ok',primary:true}]});if(!valid())return false;if(origin==='board')returnToRoll?hooks.beforeRoll():hooks.endTurn();else hooks.arcade();}return false;}return valid();
}
// Games that hand out their own recruits (Broforce gold cages, the Sonic boss pilot) skip the random winner recruit.
// an in-game recruit is a 'game' reward, except a dealer who was impressed at their own table (unlockBy 'dealer')
const cageReason=id=>CHARACTERS.find(c=>c.id===id)?.unlockBy==='dealer'?'dealer':'game';
const cageGame=game=>game.engine==='broforce'||game.engine==='marioBros'||game.engine==='doom'||game.engine==='sonic'&&game.sonicMode==='boss'||game.engine==='sonic3'||game.engine==='seanOfTheDead'||game.engine==='brawler';// brawler: locked characters fight you first, a knockout frees them (owner, Nov 24)// sonic3: the mini-boss's pilot is the unlock (owner R16: unlocks that mean something)
async function settleGame(game,scores,label,origin,players,coop=null,returnToRoll=false,bfAuthority=null,cageRecruits=null){if(bfGame(game)||coop?.kind==='broforce')return settleBroforceGame(game,scores,label,origin,players,coop,returnToRoll,bfAuthority);const run=store.run,serial=launchSerial,valid=()=>serial===launchSerial&&store.run===run;store.session=null;const winner=coop?null:scores[0]===scores[1]?null:scores[0]>scores[1]?0:1;if(origin!=='dev')recordGame(store.profile,game,winner,scores);const unlocked=[];let rewards=[0,0],extra=coop?.kind==='boss'?`${coop.won?'KNOCKOUT! ':'Defeated. '}Team damage ${coop.humanTotal}${coop.duration?' in '+coop.duration+'s':''}.`:coop?.kind==='survival'&&coop.sitOut!=null?`${coop.won?'You survived!':'You went down.'} Score ${coop.humanTotal}.`:coop?.text?`${coop.text} Team score ${coop.humanTotal}.`:coop?.kind==='survival'?`You survived ${coop.duration}s together. Team score ${coop.humanTotal}. ${coop.won?'Both players win!':'Try moving together and reviving your partner.'}`:coop?`Your team ${coop.humanTotal} · Mario ${coop.cpuScores[0]} + Luigi ${coop.cpuScores[1]} = ${coop.cpuTotal}. ${coop.tied?'Photo-finish tie.':coop.won?'YOU BEAT THEM.':'They take this race.'}`:'';
 if(origin==='board'){
  const run=store.run;rewards=players.map((p,i)=>{if(coop?.sitOut===i)return 0;/* the CPU sat this one out (1P board, played alone): no points for it (ROADMAP C13) */const didWin=coop?coop.won:i===winner,tied=coop?coop.tied:winner===null;p.mood=tied?'happy':didWin?'win':'sad';let points=tied?4:didWin?game.reward:2;if(p.double&&didWin){points*=2;p.double--;}const itemBonus=(p.bounty||0)+(foodGame(game)?p.rewardFoodBonus||0:0);points=Math.max(0,points+p.rewardBonus+itemBonus);p.rewardBonus=0;p.bounty=0;p.rewardFoodBonus=0;if(didWin&&perkType(p.character)==='competitor')points++;if(p.character==='gordon-ramsay'){if(didWin)points+=2;else if(!tied)points=Math.max(0,points-1);}p.points+=points;if(didWin)p.wins++;if(p.crash){pointChange(p,-2,false);p.crash=false;p.slow++;}return points;});
  if(coop){const record=run.coopRecord||={rounds:0,won:0,lost:0,tied:0,humanScore:0,cpuScore:0};record.rounds++;record.humanScore+=coop.humanTotal;record.cpuScore+=coop.cpuTotal;record[coop.tied?'tied':coop.won?'won':'lost']++;if(run.mutation){if(coop.won){players.forEach(p=>p.points+=4);rewards=rewards.map(n=>n+4);run.mutation.won=(run.mutation.won||0)+1;}run.mutation.remaining--;if(!run.mutation.remaining)run.mutation=null;}}
  const lvRealm=run.board.nodes[players[run.current]?.node]?.realm;
  if(!coop&&winner!==null&&lvRealm&&levelFit(game,lvRealm)>0){players[winner].points++;rewards[winner]++;extra+=` ${levelInfo(lvRealm).name} bonus: +1 for ${players[winner].name}.`;}
  if(!coop&&winner!==null&&lvRealm==='spirit')extra+=` Public humiliation for ${players[1-winner].name}: ${humiliation()}`;
  run.phase='result';run.pending={kind:'result',gameId:game.id,scores,label,winner,rewards,extra,origin,coop,returnToRoll};logRun(`${game.title}: ${coop?extra:scores[0]+'–'+scores[1]+'. '+(winner===null?'Tie.':players[winner].name+' wins.')}`);hooks.save();
 }
 if(winner!==null&&recruitsOn(origin)){const p=players[winner],pool=gameRecruitPool(game,store.profile,p);if(origin==='board'&&!coop)hooks.journeyWin?.(winner);const chance=recruitmentChance(store.profile,{...p,recruitGuarantee:origin==='board'&&p.recruitGuarantee,triviaRecruitBonus:game.engine==='trivia'&&p.triviaRecruitBonus},gameHasGuaranteedRecruit(game,store.profile,p));if(!cageGame(game)&&pool.length&&Math.random()<chance){const c=pick(pool);const actual=recruitReward(store.profile,c.id,p.owner,'game');if(actual){unlocked.push(actual);if(origin==='board')p.recruitGuarantee=false;}}if(!cageGame(game))(store.profile.recruitDryStreak||={Sean:0,Amber:0})[p.owner]=unlocked.length?0:1;if(unlocked.length)toast(`${CHARACTERS.find(c=>c.id===unlocked[0])?.name||'New character'} added to ${p.owner}’s roster!`);if(p.recruitBonus)p.recruitBonus=false;if(p.triviaRecruitBonus&&game.engine==='trivia')p.triviaRecruitBonus=false;
  const secret=origin==='board'?pairForRun(store.run)?.winUnlock:null;if(secret?.game===game.id){const actual=recruitReward(store.profile,secret.character,null,'pair');if(actual)unlocked.push(actual);}
  const heir=CHARACTERS.find(c=>c.unlockBy==='character-win'&&c.requires===p.character);if(heir){const actual=recruitReward(store.profile,heir.id,p.owner,'character');if(actual){unlocked.push(actual);toast(`${heir.name} unlocked for ${p.owner}!`);}}
  // South Park warp: every game won in town recruits a South Park character the winner does not have yet.
  if(origin==='board'&&!coop&&store.run?.board?.warp?.id==='south-park'){const id=pickSouthPark(availableCharacters(store.profile,p.owner),cid=>canRecruit(store.profile,cid,p.owner,'southpark'));const actual=id&&recruitReward(store.profile,id,p.owner,'southpark');if(actual){unlocked.push(actual);toast(`${CHARACTERS.find(c=>c.id===actual)?.name||'A South Park kid'} moves in with ${p.owner}!`);}}
 }
 if(coop?.kind==='survival'&&coop.won&&recruitsOn(origin)&&!cageGame(game)){const pool=gameRecruitPool(game,store.profile,players[0]);if(pool.length&&Math.random()<.5){const c=pick(pool);const actual=recruitReward(store.profile,c.id,null,'game');if(actual)unlocked.push(actual);}}
 // the boss's character joins only for a board win (Boss Select replays give tier progress, not characters: ROADMAP K6)
 if(coop?.kind==='boss'&&coop.won&&origin!=='dev'&&game.bossId){const beaten=store.profile.bossesBeaten||=[];if(!beaten.includes(game.bossId))beaten.push(game.bossId);extra+=recordBossTier(game,true);const b=bossById(game.bossId),poolId=origin==='board'&&b?.unlockPool==='bond-villains'?pickLairVillain(players.flatMap(p=>availableCharacters(store.profile,p.owner)),id=>canRecruit(store.profile,id,null,'boss')):null;if(origin==='board'&&b?.unlockId){const actual=b.unlockPool?(poolId&&recruitReward(store.profile,poolId,null,'boss')):recruitReward(store.profile,b.unlockId,null,'boss');if(actual){unlocked.push(actual);toast(`${CHARACTERS.find(c=>c.id===actual)?.name||'A boss'} joins both rosters!`);}}}
 const unlockOwners={};if(recruitsOn(origin)&&Array.isArray(cageRecruits))players.forEach((p,i)=>{for(const id of (cageRecruits[i]||[]).slice(0,3)){const actual=recruitReward(store.profile,id,p.owner,cageReason(id));if(actual&&!unlocked.includes(actual)){unlocked.push(actual);unlockOwners[actual]=p.owner;}}});
 const milestones=origin==='dev'?[]:updateProgression(store.profile);if(milestones.length)extra+=" New unlocks: "+milestones.join(', ')+'.';
 if(origin==='board'){if(unlocked.length)store.run.latestRecruit={owner:players[winner]?.owner,name:CHARACTERS.find(c=>c.id===unlocked[0])?.name||'A new character'};store.run.pending.unlocked=unlocked;store.run.pending.unlockOwner=winner===null?null:players[winner].owner;store.run.pending.unlockOwners=unlockOwners;store.run.pending.extra=extra;hooks.save();}if(origin!=='dev')saveProfile(store.profile);sound('win');const tv=backToGuide;backToGuide=null;/* a show from the TV guide has its own ending: straight back to the guide */if(tv&&milestones.length)toast('New unlocks: '+milestones.join(', '));const continued=tv?'ok':await presentResult({gameId:game.id,scores,label,winner,rewards,extra,origin,coop,unlocked,unlockOwner:winner===null?null:players[winner].owner,unlockOwners},players);if(continued===null||!valid())return;for(const owner of [...new Set(unlocked.map(id=>unlockOwners[id]||(winner===null?null:players[winner].owner)))])if(!await unlockDialog(unlocked.filter(id=>(unlockOwners[id]||(winner===null?null:players[winner].owner))===owner),owner)||!valid())return;store.busy=false;
 if(origin==='board'){if(game.bossId&&hooks.bossDone){await hooks.bossDone(game,coop);return;}returnToRoll?hooks.beforeRoll():hooks.endTurn();}else if(tv)openGuide(false,tv);else hooks.arcade();
}
// Solo rounds for pass-and-play engines (kind 'turns'): the engine runs once per round and its hand-off to player 2
// ends the round with player 1's score (session.pass). Each round runs faster (session.frame/timer) and must reach
// the target: round 1 any score, then the last round's score × game.soloFactor (single-attempt games use less than 1).
async function soloTurnRounds(game,players,set,valid,duel=null){
 let total=0,round=0,prev=0;const recruits=[],factor=SOLO_FACTOR[game.id]??1,label=()=>`${game.title} solo: ${round} round${round===1?'':'s'} beaten, ${total.toLocaleString()} points.`;
 for(;;){
  const target=round?Math.max(1,Math.ceil(prev*factor)):1,best=soloBest(store.profile,game.id);let result=null,over=null;
  // Engines often return once their frame loop is running, so the round ends on the hand-off, finish() or the session closing.
  const ended=new Promise(r=>over=r);
  const session=new GameSession(game,players,(scores,lab)=>{result={score:Math.max(0,Math.floor(scores[0])||0),label:lab,finished:true};over();});
  if(duel)duelSeed(session,duel,game,round);
  session.solo={kind:'turns',generic:true,who:set.who,level:set.level,skill:SOLO_SKILL[set.level],best:best?.score||0,bestLevel:best?.level||0,round,speed:Math.min(1.75,1+.11*round),base:total,target};
  session.soloProgress={score:total,level:round,label:label()};session.soloTurnOver=score=>{result={score:Math.max(0,Math.floor(score)||0)};over();};
  session.abort.signal.addEventListener('abort',()=>over(),{once:true});
  session.active=0;store.session=session;session.updateScores();launching=false;
  Promise.resolve().then(()=>ENGINES[game.engine](session)).catch(error=>{console.error('Game engine failure',game.id,error);over();});
  await ended;
  for(const id of (session.broforceRecruits||session.gameRecruits)?.[0]||[])if(!recruits.includes(id))recruits.push(id);
  if(!valid())return false;
  if(!result){if(store.session===session){session.dispose();store.session=null;store.busy=false;if(!duel?.board)hooks.arcade();}return false;} // left without banking
  if(session.alive)session.dispose();
  if(session.solo.banked){total=result.score;break;}           // Exit → Bank & quit (score already includes earlier rounds)
  total+=result.score;
  if(result.score<target)break;
  prev=result.score;round++;
 }
 return settleSolo(game,[total,0],label(),players,{kind:'turns',won:round>0,progress:{level:round},duel},[recruits]);
}
// Native online game (src/netPlay.js): the real 2-player game runs on both phones from one seed, in the same player
// order; this phone plays players[duel.slot] (duel.js: the Sean/Amber pick, or the room seat when both phones picked the
// same name) and the other player's moves arrive through session.online. Each player keeps its own owner (unlocks go to
// the right roster). Settled like a duel: each phone reports its own score.
async function netGame(game,duel,valid){
 const me=(duel.slot??duel.who)===1?1:0,self=duel.who===1?1:0,pick=i=>({name:store.setupNames?.[i]||(i?'Amber':'Sean'),character:store.setupSelected?.[i]||(i?'amber':'sean'),owner:i?'Amber':'Sean'});
 const peerOwner=duel.opponent?.owner==='Amber'||duel.opponent?.owner==='Sean'?duel.opponent.owner:self?'Sean':'Amber';
 const players=[0,1].map(i=>{const p=duel.players?(i===me?duel.players[0]:duel.players[1]):i===me?pick(self):{name:duel.opponent?.name||(self?'Sean':'Amber'),character:duel.opponent?.character||(self?'sean':'amber'),owner:peerOwner};const q=newPlayer(p.name,p.character,i);if(p.owner==='Sean'||p.owner==='Amber')q.owner=p.owner;return q;});
 const ch=openChannel(duel.mid,me);let delivered=false;
 const session=new GameSession(game,players,(scores,label)=>{if(delivered)return;delivered=true;ch.close();
  const mine=Math.max(0,Math.floor(scores[me])||0),theirs=Math.max(0,Math.floor(scores[1-me])||0),cages=session.broforceRecruits||session.gameRecruits;
  // a co-op game (session.teamResult): won = the team's result; in the Arcade both phones report the team total
  const team=session.cooperative&&session.teamResult?session.teamResult:null;
  void settleSolo(session.scoreAs&&gameById(session.scoreAs)||game,[mine,theirs],label,[players[me],players[1-me]],{kind:'net',won:team?!!team.won:mine>theirs,coop:!!team&&!duel.board,duel},Array.isArray(cages)?[cages[me]||[]]:null);});
 duelSeed(session,duel,game,0);session.online=ch;session.hotseat=true;
 ch.onGone=()=>{if(store.session===session&&session.alive&&!delivered)session.finish(session.score.slice(),`${players[1-me].name} left the game.`);};
 session.active=0;store.session=session;session.updateScores();launching=false;
 try{await ENGINES[game.engine](session);}catch(error){console.error('Game engine failure',game.id,error);if(valid()&&session.alive)session.finish(session.score.slice(),'The game stopped with an error.');}
 return true;
}
// An online duel's games start from the same seed on both phones (round = the turns-game round).
function duelSeed(session,duel,game,round){session.seed=`${duel.seed}-${game.id}-${round}`;session.random=seededRandom(session.seed);}
// Single-attempt pass-and-play games (one ball, flip, pitch or shot per round): keep 60% of the last round.
const SOLO_FACTOR={'bucketheadland-pinball':.6,'major-league-fielding':.6,'office-hockey-shootout':.6,'chutes-spinner-showdown':.6,'smb3-spade-slots':.6};
// Solo run result: record the best, recruit like an arcade win (only for the human, players[0]), show one card.
// Boss tier ladder (ROADMAP K5): profile.bossTiers[bossId] = highest tier cleared (0 Easy .. 3 Extreme). A win counts on
// the board and in Boss Select and clears every tier below it; the next tier then opens in Boss Select. curDifficulty is
// the tier of the fight that just ended (set at launch; an online board game relaunches with the same tier).
let curDifficulty=0;
function recordBossTier(game,won){
 if(!won||!game?.bossId)return '';const t=store.profile.bossTiers||={},d=Math.max(0,Math.min(BOSS_TIERS.length-1,curDifficulty|0)),prev=t[game.bossId]??-1;
 if(d<=prev)return '';t[game.bossId]=d;const nx=BOSS_TIERS[d+1];
 return ` ${BOSS_TIERS[d].name.toUpperCase()} CLEARED!${nx?` ${nx.name} is now open in Boss Select.`:' Every tier beaten!'}`;}
// ROADMAP C3 (owner's unlock rules): games started from the Arcade list are practice: no characters join from them
// (scores, bests, boss medals and tier progress still count). Characters come from board play. true = old behaviour.
const ARCADE_RECRUITS=true; // owner, Nov 3: Arcade wins DO recruit (too many characters to get otherwise); false = practice only
const recruitsOn=origin=>origin==='board'||ARCADE_RECRUITS&&origin!=='dev';
async function settleSolo(game,scores,label,players,solo,cageRecruits){
 // co-op with a CPU teammate (solo.coop): the team total is the run's score
 const serial=launchSerial;store.session=null;const p=players[0],coop=!!solo.coop,score=Math.max(0,coop?(scores[0]|0)+(scores[1]|0):scores[0]|0),level=solo.progress?.level||0;
 // Board game on two phones: report this phone's result; the host phone settles the board (rewards, recruits, card).
 if(solo.duel?.board){const won=typeof solo.won==='boolean'?solo.won:solo.kind==='cpu'?scores[0]>scores[1]:level>0;if(solo.kind!=='net')recordSolo(store.profile,game.id,{score,level});recordBossTier(game,won);saveProfile(store.profile);store.arcade=false;await solo.duel.finish({score,level,label,won,recruits:(Array.isArray(cageRecruits?.[0])?cageRecruits[0]:[]).slice(0,10)});return;}
 const duel=solo.duel?await solo.duel.finish({score,level,label}):null;if(serial!==launchSerial)return;
 const teamDuel=coop&&duel&&!duel.forfeit&&!duel.abandoned,won=teamDuel?!!solo.won:duel?duel.won:typeof solo.won==='boolean'?solo.won:solo.alone?score>0&&score>(solo.best|0):solo.kind==='cpu'?scores[0]>scores[1]:level>0;
 // the shared scoreboard (src/scores.js): 1-player runs and online duels, each phone its own score (not team totals or 2P online)
 if(solo.kind!=='net'&&!coop&&score>0)void submitScore(game.id,{name:p.name,score,character:p.character}).then(r=>{if(r?.rank&&r.rank<=10)toast(`🏆 #${r.rank} on the ${game.title} scoreboard`);});
 recordGame(store.profile,game,won?0:null,scores);const rec=solo.kind==='net'?{best:{score,level},newBest:false}:recordSolo(store.profile,game.id,{score,level});const unlocked=[],tierLine=recordBossTier(game,won).trim();
 if(won&&ARCADE_RECRUITS){const pool=gameRecruitPool(game,store.profile,p),chance=recruitmentChance(store.profile,p,gameHasGuaranteedRecruit(game,store.profile,p));
  if(!cageGame(game)&&pool.length&&Math.random()<chance){const actual=recruitReward(store.profile,pick(pool).id,p.owner,'game');if(actual)unlocked.push(actual);}
  if(!cageGame(game))(store.profile.recruitDryStreak||={Sean:0,Amber:0})[p.owner]=unlocked.length?0:1;
  const heir=CHARACTERS.find(c=>c.unlockBy==='character-win'&&c.requires===p.character);if(heir){const actual=recruitReward(store.profile,heir.id,p.owner,'character');if(actual)unlocked.push(actual);}}
 if(ARCADE_RECRUITS&&Array.isArray(cageRecruits))for(const id of (cageRecruits[0]||[]).slice(0,10)){const actual=recruitReward(store.profile,id,p.owner,cageReason(id));if(actual&&!unlocked.includes(actual))unlocked.push(actual);}
 const milestones=updateProgression(store.profile);saveProfile(store.profile);sound(won||rec.newBest?'win':'lose');
 const cpu=solo.kind==='cpu'&&!coop,title=duel?(duel.abandoned?'You stopped waiting':duel.forfeit?`${duel.peer.name} left. You win!`:teamDuel?(won?`${p.name} & ${duel.peer.name} win together!`:'The team goes down'):duel.tie?'Dead heat!':duel.won?`${p.name} wins the duel!`:`${duel.peer.name} wins the duel`):coop?(won?`${p.name} & ${players[1].name} win!`:'The team goes down'):cpu?(scores[0]>scores[1]?`${p.name} beats the CPU!`:scores[0]===scores[1]?'Dead heat with the CPU':'The CPU takes it'):rec.newBest?'New personal best!':won?'Run banked':'Run over';
 const best=rec.best,bestLine=`Best: ${best.score.toLocaleString()}${best.level?` · ${best.level} cleared`:''}`;
 // a new best gets its own big badge on every kind of result card (owner, Nov 10, R11: say it clearly)
 const bestBadge=rec.newBest&&score>0?`<div class="sc-new-best" role="status"><span>🏆</span><b>NEW HIGH SCORE!</b><small>${score.toLocaleString()}${rec.old?.score?` · beat ${rec.old.score.toLocaleString()}`:' · your first score'}</small></div>`:'';
 const html=bestBadge+`<div class="result-portraits"><div>${portraitHTML(p.character,'portrait mini',won||rec.newBest?'win':'sad')}<b>${escapeHTML(p.name)}</b></div>${cpu||coop?`<div>${portraitHTML(players[1].character,'portrait mini',coop?won?'win':'sad':scores[1]>scores[0]?'win':'sad')}<b>${escapeHTML(players[1].name)}</b></div>`:''}</div><p class="solo-result"><b>${cpu?`${scores[0].toLocaleString()} – ${scores[1].toLocaleString()}`:`${score.toLocaleString()} ${coop?'team ':''}points${level?` · ${level} cleared`:''}`}</b><br>${escapeHTML(label||'')}${ARCADE_RECRUITS?'':'<br><small class="practice-note">Practice · new characters join only in board play</small>'}${tierLine?`<br><b class="tier-cleared">${escapeHTML(tierLine)}</b>`:''}</p><p class="solo-best">${escapeHTML(bestLine)}${rec.newBest&&(rec.old.score||rec.old.level)?` (was ${rec.old.score.toLocaleString()})`:''}${milestones.length?`<br>New unlocks: ${escapeHTML(milestones.join(', '))}.`:''}</p>`;
 const duelHTML=duel&&`<div class="result-portraits"><div>${portraitHTML(p.character,'portrait mini',won?'win':'sad')}<b>${escapeHTML(p.name)}</b></div><div>${portraitHTML(duel.peer.character||'amber','portrait mini',teamDuel?won?'win':'sad':won||duel.tie?'sad':'win')}<b>${escapeHTML(duel.peer.name)}</b></div></div><p class="solo-result"><b>${teamDuel?`${(scores[0]|0).toLocaleString()} – ${(scores[1]|0).toLocaleString()}`:`${score.toLocaleString()} – ${(duel.theirs|0).toLocaleString()}`}</b>${teamDuel?`<br>${score.toLocaleString()} team points`:''}<br>${escapeHTML(teamDuel?label||game.title:game.title)} · online ${teamDuel?'co-op':'duel'}</p><p class="solo-best">${escapeHTML(bestLine)}</p>`;
 // a show picked in the TV guide has its own ending (winner, totals, goodbye): no result card, back to the guide (owner, Dec 23)
 if(solo.guide&&!duel){if(rec.newBest&&score>0)toast(`🏆 New high score: ${score.toLocaleString()}`);if(milestones.length)toast('New unlocks: '+milestones.join(', '));if(unlocked.length&&!await unlockDialog(unlocked,p.owner))return;if(serial!==launchSerial)return;store.busy=false;openGuide(true,solo.guide);return;}
 // R82: a 1-player run comes back to the game's title screen with the result on it (Play again / mode / Arcade)
 const canPk=!duel&&soloAloneOK(game)&&!game.guideOnly,own=ownTitle(game),ts=duel||own?null:await titleScreen({game,players,mode:'post',canPick:canPk,kind:soloKind(game),alone:canPk?!!solo.alone:null,result:{title,score,cpu:cpu?[scores[0]|0,scores[1]|0]:null,coop,label,best:rec.best,old:rec.old,newBest:rec.newBest,won,tier:tierLine,unlocks:milestones.join(', '),level,practice:!ARCADE_RECRUITS},modeOK:modeOK(true)});
 const again=duel||own?await showDialog({title,source:game.source,logo:gameLogo(game),html:duelHTML||html,choices:duel?[{label:'Rematch',value:'again',primary:true},{label:'Back to the room',value:'ok'}]:[{label:'Play again',value:'again',primary:true},{label:'Back to the arcade',value:'ok'}]}):ts.action==='start'?'again':'ok';
 if(serial!==launchSerial)return;
 if(unlocked.length&&!await unlockDialog(unlocked,p.owner))return;
 store.busy=false;if(duel){hooks.arcade();if(again==='again')void solo.duel.rematch();return;}if(again==='again'){store.arcade=true;void requestGame({id:game.id,origin:'arcade',solo:true,restart:true,...(canPk?{alone:ts?!!ts.alone:!!solo.alone}:{})});}else if(ts?.action==='mode'){rememberMode(ts.id);store.arcade=true;void requestGame({id:ts.id,origin:'arcade',solo:true,title:true});}else hooks.arcade();
}
async function presentResult(result,players=store.run?.players){if(result.coop?.kind==='broforce'||result.bfAttempt||result.bfIntent)return showBroforceResultOnce(result,players);const game=result.gameId==='phone-task'?PHONE_TASK:gameById(result.gameId),coop=result.coop,title=coop?.title?String(coop.title):coop?.kind==='boss'?(coop.won?'KNOCKOUT!':'The boss wins'):coop?.kind==='survival'?coop.won?'You survived together!':'The horde takes this night':coop?coop.tied?'A photo-finish tie':coop.won?'Your team beats the brothers!':'The brothers take this race':result.winner===null?'Honors shared':`${players[result.winner].name} takes it`;return showDialog({title,source:game.source,logo:gameLogo(game),html:`<div class="result-portraits">${players.map((p,i)=>`<div>${portraitHTML(p.character,'portrait mini',coop?coop.tied?'silly':coop.won?'win':'sad':result.winner===null?'silly':i===result.winner?'win':'sad')}<b>${escapeHTML(p.name)}</b></div>`).join('')}</div>${result.origin==='arcade'&&!ARCADE_RECRUITS?'<p class="practice-note">Practice · new characters join only in board play</p>':''}<div class="big-result">${result.scores[0]} <span style="font-size:22px;color:#a59e8b">${coop?'+':'—'}</span> ${result.scores[1]}</div><p>${escapeHTML(result.label||game.title)}</p>${(result.unlocked||[]).map(id=>{const c=CHARACTERS.find(c=>c.id===id);return c?`<div class="recruit-result"><strong>NEW CHARACTER ADDED</strong>${portraitHTML(id,'portrait mini','win')}<b>${escapeHTML(c.name)}</b><p>Added to ${escapeHTML(result.unlockOwners?.[id]||result.unlockOwner||'both players')}’s roster · saved for future games.</p></div>`:'';}).join('')}${result.origin==='board'?`<div class="reward-delta" style="font-size:24px">${players.map((p,i)=>`${escapeHTML(p.name)} +${result.rewards[i]}`).join(' · ')}</div>`:result.origin==='dev'?'<p>DEV TEST · No XP, unlocks, or board rewards applied.</p>':'<p style="margin-top:15px">XP and collection progress saved.</p>'}${result.extra?`<div class="how-to">${escapeHTML(result.extra)}</div>`:''}`,choices:[{label:result.origin==='board'?'Back to the board':'Back to the arcade',value:'ok',primary:true}]});}
// Pause card → Restart: after a yes, this try is dropped (no result, no reward) and the same game starts again.
async function restartGame(){const s=store.session;if(!s?.restart)return;s.paused=true;
 const c=await showDialog({title:'Restart this game?',body:'Start it again from the beginning. This try counts for nothing.',choices:[{label:'Restart',value:'go',primary:true},{label:'Keep playing',value:'stay'}]});
 if(store.session!==s||!s.alive)return;if(c!=='go'){if(!s.waiting)s.paused=false;return;}
 const args=s.restart;s.dispose();store.session=null;store.busy=false;launching=false;
 return requestGame({...args,restart:true});}
// a game starts itself over without asking (the city game after the phone dropped its 3D graphics)
function relaunchGame(s){if(store.session!==s||!s.alive||!s.restart)return false;const args=s.restart;s.dispose();store.session=null;store.busy=false;launching=false;return requestGame({...args,restart:true});}
// The Game Show Channel (src/engines/gameShowGuide.js, tpir/guide.js): a show picked in the TV guide ends the guide's session
// quietly and starts that show straight away (no title screen or start card), same players and 1P/2P settings.
function switchGame(s,{id,alone=null,guide=null}){if(store.session!==s||!s.alive)return false;const solo=!!s.solo&&!s.solo.board;
 s.dispose();store.session=null;store.busy=false;launching=false;return requestGame({id,origin:'arcade',solo,quick:true,alone,guide:guide||{from:'guide'}});}
// after a show from the TV guide: the guide again (a Price Is Right pricing game goes back to its own menu of games)
let backToGuide=null;
function openGuide(solo,from=null){store.arcade=true;if(from?.pick==='menu')void requestGame({id:'price-bid-off',origin:'arcade',solo,quick:true,alone:solo?true:null,guide:from});else void requestGame({id:'game-show-guide',origin:'arcade',solo,quick:true});}
async function exitGame(){if(!store.session)return;const s=store.session;s.paused=true;
 const prog=s.solo&&!s.solo.board&&(s.soloProgress||(s.solo.duel?.board?{score:Math.max(0,s.score?.[0]|0),level:0}:null));if(prog&&(prog.score>0||prog.level>0||s.solo.duel?.board)){const choice=await showDialog({title:'End your solo run?',body:`Bank ${prog.score.toLocaleString()} points${prog.level?` (${prog.level} cleared)`:''} and see how it stacks up against your best.`,choices:[{label:'Keep playing',value:'stay',primary:true},{label:'Bank & quit',value:'bank'}]});if(store.session!==s||!s.alive)return;if(choice!=='bank'){if(!s.waiting)s.paused=false;return;}s.solo.won=prog.level>0;s.solo.banked=true;s.finish([prog.score,0],prog.label||`${s.game.title}: solo run banked.`);return;}
 const choice=await showDialog({title:s.guide?'Leave the show?':'End this challenge?',body:s.guide?'Back to the TV guide. This try counts for nothing.':store.arcade?'Return to the arcade without a reward.':s.returnToRoll?'Return to the board without a reward. Your item action stays used; you can still roll.':'Return to the board without a reward. The turn passes to the other player.',choices:[{label:'Keep playing',value:'stay',primary:true},{label:s.guide?'Leave the show':'End challenge',value:'exit'}]});if(store.session!==s||!s.alive)return;if(choice!=='exit'){if(!s.waiting)s.paused=false;return;}s.dispose();store.session=null;store.busy=false;launching=false;if(store.arcade){if(s.guide)openGuide(!!s.solo);else if(s.origin==='arcade'&&!s.game.noTitle&&s.solo&&!s.solo.duel&&s.restart&&!ownTitle(s.game))void requestGame({...s.restart,restart:false,title:true});else hooks.arcade();}else s.returnToRoll?hooks.beforeRoll():hooks.endTurn();}

Object.assign(exports,{cancelGameLaunch,configureLauncher,requestGame,presentResult,exitGame,restartGame});
