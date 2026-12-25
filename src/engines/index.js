const {sokoban, }=require("src/engines/puzzles.js");
const {connect4, reversi, blackjack, poker, roulette, yahtzee}=require("src/engines/tabletop.js");
const {trivia}=require("src/engines/trivia.js");
const {millionaire}=require("src/engines/millionaire.js");
const {modernStickDot:stickdot}=require("src/engines/modernStickDot.js");
const {task}=require("src/engines/skill.js");
const {darts}=require("src/engines/pub/darts3d.js");
const {towerstack}=require("src/engines/stacker.js");
const {curling}=require("src/engines/olympicCurling.js");
const {artillery}=require("src/engines/scorchedEarth.js");
const {ultimate,dots}=require("src/engines/classicBoards.js");
const {checkers}=require("src/engines/deaditeCheckers.js");
const {proMancala:mancala}=require("src/engines/proMancala.js");
const {guesswho}=require("src/engines/guessWho.js");
const {beerpong}=require("src/engines/pub/beerPong.js"),{flipcup}=require("src/engines/pub/flipCup.js");
const {fruitslice}=require("src/engines/fruitSlice.js");
const uno=s=>require("src/engines/unoTable.js").unoTable(s);
const {microrelay}=require("src/engines/microRelay.js");
const {pinball}=require("src/engines/pinball.js");
const {bowling}=require("src/engines/movieSports.js");
const {minigolf}=require("src/engines/puttPutt.js");
const {terminatorChase:chase}=require("src/engines/terminatorChase.js"); // old freewayChase.js unused
const {snake}=require("src/engines/nokiaSnake.js");
const {lander}=require("src/engines/lunarLander.js");
const {missiledefense}=require("src/engines/missileCommand.js");
const {asteroids}=require("src/engines/atariAsteroids.js");
const {breakout}=require("src/engines/atariBreakout.js");
const {galaga}=require("src/engines/spaceInvaders.js");
const {pong}=require("src/engines/atariPong.js");
const {pool}=require("src/engines/pool.js");
const {nineball}=require("src/engines/nineball.js");
const {paddysPool}=require("src/engines/paddysPool.js");
const {kingpinBowling}=require("src/engines/kingpinBowling.js");// Kingpin Bowling rebuild (old 2D lane: movieSports.js bowling, unused)
const {hangman}=require("src/engines/hangman.js");
const {photohunt}=require("src/engines/photohunt.js");
const {headlaunch}=require("src/engines/angryHeads.js");
const {ballvolley}=require("src/engines/ballvolley.js");
const {horde}=require("src/engines/horde.js");
const {baccarat}=require("src/engines/baccarat.js");
const {vegasBlackjack}=require("src/engines/vegasBlackjack.js");
const {vegasBaccarat}=require("src/engines/vegasBaccarat.js");
const {vegasPoker}=require("src/engines/vegasPoker.js");
const {vegasRoulette}=require("src/engines/vegasRoulette.js");
const {rouletteGame}=require("src/engines/rouletteGame.js");
const {ballgame}=require("src/engines/ballgame.js");

// Dec 24 rebuilds (engines/act/kit.js): loaded when the game opens
const lazyE=(f,n)=>s=>require(f)[n](s);
const conesort=lazyE("src/engines/ringToss.js","ringToss");
const bike=lazyE("src/engines/radicalBike.js","radicalBike");
const pipeconnect=lazyE("src/engines/hardlineHack.js","hardlineHack");
const slingshot=lazyE("src/engines/trapHouse.js","trapHouse");
const {chess,triD:minichess}=require("src/engines/trekChess.js");
const {sword2p}=require("src/engines/blueLeavesDuel.js");
const {sumo}=require("src/engines/sumoSuit.js");
const {dualrace}=require("src/engines/dragRace.js");
const {snakeduel}=require("src/engines/slitherDuel.js");
const {lightcycle}=require("src/engines/tronCycles.js");
const {paperboy}=require("src/engines/paperRoute.js");
const {ballrun2p}=require("src/engines/templeRun.js");// Temple Run rebuild (old 2D corridors: boulderRun.js, unused)
const {basketball2p}=require("src/engines/baseketball.js");
const {penalty}=require("src/engines/penaltyShootout.js");
const {tictactoe}=require("src/engines/vanishingTicTacToe.js");
const {kitchen}=require("src/engines/dinnerService.js");
const {sonargrid:motionTracker}=require("src/engines/motionTracker.js");
const {skynetid}=require("src/engines/skynetScan.js");
const {pancakes}=require("src/engines/pancakeReview.js");
const {brawler}=require("src/engines/warriorsDD.js");
const {duckturn}=require("src/engines/nesDuckHunt.js");
const {sewer}=require("src/engines/sewerClash.js");
const {moneygrab}=require("src/engines/bananaTapper.js");
const {bondmission}=require("src/engines/goldeneyeFacility.js");
const {battleroyale}=require("src/engines/battleIsland.js");
const {fruitmerge}=require("src/engines/brawndoMerge.js");
const {hole,airhockey,bomber}=require("src/engines/mobile.js");
const {flappy}=require("src/engines/flappyDisaster.js");
const {frogger,crossyRoad:crossy}=require("src/engines/froggerCrossy.js");
const {airshootout}=require("src/engines/duels.js");
const {pacMan:pacmaze}=require("src/engines/pacMan.js");
const {tank}=require("src/engines/atariCombat.js");
const {coopRivals}=require("src/engines/coop.js");
const {blocks,shred,dodgeball,gophers,archery}=require("src/engines/newGames.js");
const {boxing}=require("src/engines/fightNight.js");
// Paddy's Pool (8-ball / 9-ball with the upgrade hall) for the Arcade ids; the board event 'paddys-pool' keeps the old quick table
function themedPool(s){const id=s.game?.id;return id==='color-of-money'||id==='paddys-eight-ball'?paddysPool(s):s.game?.source==='The Color of Money'?nineball(s):pool(s);}
const PACKS=require("src/packs/index.js");
const ENGINES=Object.freeze({blocks,shred,dodgeball,boxing,gophers,archery,sokoban,pipeconnect,sonargrid:motionTracker,connect4,reversi,blackjack:vegasBlackjack,poker:vegasPoker,roulette:rouletteGame,baccarat:vegasBaccarat,yahtzee,trivia,millionaire,stickdot,towerstack,darts,kitchen,task,hole,bike,baseball:ballgame,baseballfield:ballgame,pinball,coopRivals,artillery,airshootout,curling,minigolf,bowling:kingpinBowling,lander,missiledefense,breakout,asteroids,galaga,snake,bomber,pacmaze,tank,chase,crossy,frogger,pong,pool:themedPool,airhockey,flappy,tictactoe,sewer,bondmission,lightcycle,minichess,fruitmerge,slingshot,penalty,sumo,dualrace,snakeduel,moneygrab,sword2p,basketball2p,ballrun2p,conesort,paperboy,brawler,battleroyale,skynetid,pancakes,duckturn,hangman,photohunt,headlaunch,ballvolley,horde,ultimate,mancala,dots,checkers,chess,guesswho,beerpong,flipcup,fruitslice,uno,microrelay,...PACKS.engines});

Object.assign(exports,{ENGINES});