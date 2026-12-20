// THE GAME SHOW CHANNEL (game-show-guide, owner Dec 20): the Arcade's way into every game show. The 90s TV guide (tpir/guide.js)
// lists the shows; tapping one tunes the set to its channel and starts that show as its own Arcade game (gameLauncher
// switchGame), with the same players and 1P/2P settings. The Price Is Right gets told what was picked (episode or menu).
const {runGuide,goToShow}=require("src/engines/tpir/guide.js");
async function gameShowGuide(s){
 const pick=await runGuide(s,{onePlayer:!!s.solo});if(!s.alive||!pick)return;
 if(!goToShow(s,pick))s.finish([0,0],'Nothing on right now.');}
Object.assign(exports,{gameShowGuide});
