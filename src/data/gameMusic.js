// WHICH RECORDING PLAYS WHERE (owner, Dec 27: real songs instead of the generated tunes). Player: src/realMusic.js.
//  TUNES       tune name -> songs that take turns there. The names are the ones the engines already used for their composed tunes.
//  GAME_TUNES  engine (or game id) -> its tunes, so a game's songs come down behind it.
//  TRACKS      song -> [title, artist, starts at, ends at (seconds), gain, length]. Which file says so: tools/music/songs.json,
//              which also says where each one comes from and under which licence (docs/SOUND-SOURCES-MUSIC.md, docs/CREDITS.md).
// To change a song: tools/music/songs.json (tunes + songs), then python3 -I tools/music/band.py. TUNES, TRACKS and CREDITS below are written by it.
/*@@TUNES*/
const TUNES={};
/*TUNES@@*/
const GAME_TUNES={
 uno:['uno','unohot'],partyLiarsDice:['table-shanty'],yahtzee:['table-rag'],checkers:['table-mountain'],chess:['table-stars'],minichess:['table-stars'],rummy:['table-bossa'],ratscrew:['table-cairo'],
 blackjack:['casino'],baccarat:['casino'],poker:['casino'],roulette:['casino'],pool:['jukebox'],
 insanetank:['zissou','jaguar'],shambofpersia:['pr-dun','pr-pal','pr-gar','pr-tow','pr-duel'],spDodgeball:['spdodge'],tarantinoChase:['dproof'],
 elitefour:['el-map','el-fight','el-leader','el-elite','el-win'],aggrocrag:['gut0','gut1','gut2','gut3'],traitorskeep:['keep','keepday','keeptable','keepgo','keeptower'],
 golfstory:['gs1','gs2','gs3','gs4','gs5','gs6','gs7','gs8','gs9','gs10'],megashamb:['mg0','mg1','mg2','mg3','mg4','mg5','mg6','mg7','mg8','mgb','mgm'],
 partyNewlywed:['nw1','nw2','nw3','nw4'],manorcase:['manor','manorplay','manorend'],manorwitness:['witness'],movielink:['li1','li2','li3'],redrumwords:['rd1','rd2','rd3','rd4'],
 arrow:['tower1','tower2'],hiddentemple:['lohtTheme','lohtJungle','lohtMoat','lohtThink','lohtGame','lohtLounge','lohtTemple','lohtRun','lohtEscape','lohtWin','lohtSad'],
 conesort:['coneheads'],shambfighter:['sk-pit','sk-dojo','sk-alley','sk-forge','sk-jungle','sk-snow','sk-menu'],
 getweird:['work-desk','work-call','work-sneak','work-toss','work-jump','work-ride','work-menu','work-home'],speeditup:['lu0','lu1','lu2','lu3','lum'],griswold:['griswold'],
 arcadegolf:['golf-club','golf-links','golf-island','golf-snow','golf-moon','golf-desert','golf-final'],'drop-zone-six':['dz6-0','dz6-1','dz6-2','dz6-3','dz6-4','dz6-5'],colorsort:['rv'],
 lastcall:['su1','su2','su3','suh','sum'],thunderrally:['wr0','wr1','wr2','wr3','wrm'],liveforever:['ga1','ga2','ga3','ga4','gab','gam'],
 paddysstory:['pub-title','pub-bar','pub-dock','pub-polka','pub-night','pub-match','pub-right','pub-party','pub-jig'],beerpong:['pub-party','pub-jig','pub-night'],flipcup:['pub-party','pub-jig','pub-night'],darts:['pub-party','pub-jig','pub-night'],
 crashchase:['crashj','crasht','crashs','crashd','crashc','crashl'],paperboy:['pap0','pap1','pap2'],pumpitup:['pump0','pump1'],pipeconnect:['hardline'],slingshot:['homealone'],
 boxoffice:['bo1','bo2','bo3'],bike:['bike1','bike2','bike3','bike4'],sonic3:['shambvegas1','shambvegas2'],
 kart:['town','pier','candy','oz','tower','jungle','canyon','mine','maze','boiler','gozer','camp','grid','space','tepui','vegas','rainbow','meadow','beach','castle'].map(k=>'kart-'+k),
 ballrun2p:['trun'],chase:['tchase','tchase-boss'],stickdot:['stickdot'],brawler:['warriors-0','warriors-1','warriors-2','warriors-3','warriors-boss'],boxing:['fight-night'],
 louderthanhell:['mt-m','mt-win',...['skull','belt','chrome','swamp','bomber','ice','forge','rivals','void','core'].flatMap(k=>['mt-'+k,'mt-b-'+k])],
 'rezn-pinball':['burn','black','chaotic','solace','burden','cycles','main'].map(k=>'rezn-'+k),
 broforce:['jungle','factory','city','desert','space','hell','dimension','games','boss'].map(k=>'bro-'+k),showguide:['tv-guide'],
 ...Object.fromEntries(['hilo','threestrikes','holeinone','squeezeplay','switchgame','bonkers','luckyseven','shellgame','grocerygame','tenchances','pathfinder','coverup','goldenroad','anynumber','dicegame','moneygame','clockgame','cliffhangers','punchabunch'].map(k=>[k,['show-bed']]))};
/*@@TRACKS*/
const TRACKS={};
/*TRACKS@@*/
// the About card's list: [artist, site, [[licence, [titles]], ...]]
/*@@CREDITS*/
const CREDITS=[];
/*CREDITS@@*/
Object.assign(exports,{TUNES,GAME_TUNES,TRACKS,CREDITS});
