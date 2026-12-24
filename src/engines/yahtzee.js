const YAHTZEE_CATEGORIES=['Ones','Twos','Threes','Fours','Fives','Sixes','Three of a kind','Four of a kind','Full house','Small straight','Large straight','Yahtzee','Chance'];
function fiveScore(dice,category){const counts=Array.from({length:6},(_,i)=>dice.filter(d=>d===i+1).length),sum=dice.reduce((a,b)=>a+b,0);if(category<6)return counts[category]*(category+1);const unique=new Set(dice);if(category===6)return Math.max(...counts)>=3?sum:0;if(category===7)return Math.max(...counts)>=4?sum:0;if(category===8)return counts.includes(3)&&counts.includes(2)?25:0;if(category===9)return [1,2,3].some(n=>[n,n+1,n+2,n+3].every(k=>unique.has(k)))?30:0;if(category===10)return [1,2].some(n=>[n,n+1,n+2,n+3,n+4].every(k=>unique.has(k)))?40:0;if(category===11)return Math.max(...counts)===5?50:0;return sum;}
function bestYahtzeeHand(dice,category){if(dice.length!==6)return {dice:[...dice],omit:-1,score:fiveScore(dice,category)};let best=null;for(let i=0;i<6;i++){const hand=dice.filter((_,j)=>j!==i),score=fiveScore(hand,category);if(!best||score>best.score)best={dice:hand,omit:i,score};}return best;}
function yahtzeeScore(dice,category){return bestYahtzeeHand(dice,category).score;}
function yahtzeeTotal(card){const upper=card.slice(0,6).reduce((a,b)=>a+(b||0),0);return card.reduce((a,b)=>a+(b||0),0)+(upper>=63?35:0);}
function toggleYahtzeeHold(held,index){if(!Number.isInteger(index)||index<0||index>=held.length)return false;if(!held[index]&&held.filter(Boolean).length>=5)return false;held[index]=!held[index];return true;}
// vs CPU: player 2 keeps the dice that chase its best open box and scores the box worth most over a rough par.
const YAHTZEE_PAR=[3,6,9,12,15,18,20,12,18,22,25,15,22];
function cpuYahtzeeBoxes(card,dice){return boxesFor(card,dice).map(c=>({c,v:boxValue(card,dice,c).score-YAHTZEE_PAR[c]})).sort((a,b)=>b.v-a.v);}
function cpuYahtzeeKeep(card,dice){
 const open=c=>card[c]===null,counts=[1,2,3,4,5,6].map(f=>dice.filter(d=>d===f).length),top=Math.max(...counts),keep=new Set();
 const faces=list=>{for(const f of list){const i=dice.findIndex((d,j)=>d===f&&!keep.has(j));if(i>=0)keep.add(i);}return keep;};
 if(top<3&&(open(9)||open(10)))for(const run of [[2,3,4,5,6],[1,2,3,4,5],[3,4,5,6],[2,3,4,5],[1,2,3,4]])if(run.every(f=>counts[f-1]))return faces(run);
 // Most common face; ties go to a face whose upper box is still open, then the higher face.
 let face=6;for(let f=6;f>=1;f--){const better=counts[f-1]>counts[face-1]||counts[f-1]===counts[face-1]&&open(f-1)&&!open(face-1);if(better)face=f;}
 if(counts[face-1]>1||top>1)for(let i=0;i<dice.length&&keep.size<5;i++)if(dice[i]===face)keep.add(i);
 // Full house in reach: keep the pair too.
 if(open(8)&&counts[face-1]===3){const pair=counts.findIndex((n,f)=>n===2&&f!==face-1);if(pair>=0)faces([pair+1,pair+1]);}
 return keep;
}
// ---- the official extras (owner's roadmap G6 "more authentic play"): the Yahtzee bonus and the joker rules.
// A Yahtzee rolled when the Yahtzee box is already used: +100 if that box holds 50, and the roll is a joker: it must go in its
// own upper box if that is open, else in any open lower box at full value (full house 25, straights 30/40), else a zero up top.
function isYahtzee(dice){return [1,2,3,4,5,6].find(f=>dice.filter(d=>d===f).length>=5)||0;}
function boxesFor(card,dice){const open=card.map((v,i)=>v===null?i:-1).filter(i=>i>=0),f=isYahtzee(dice);if(!f||card[11]===null)return open;if(card[f-1]===null)return [f-1];const low=open.filter(i=>i>5);return low.length?low:open;}
function boxValue(card,dice,cat){const f=isYahtzee(dice),joker=!!f&&card[11]!==null,base=yahtzeeScore(dice,cat),fixed={8:25,9:30,10:40};return {score:joker&&cat>5&&fixed[cat]&&card[f-1]!==null?fixed[cat]:base,bonus:joker&&card[11]===50?100:0,joker};}
const playYahtzee=s=>require("src/engines/yahtzeeGame.js").playYahtzee(s);

Object.assign(exports,{YAHTZEE_CATEGORIES,bestYahtzeeHand,yahtzeeScore,yahtzeeTotal,toggleYahtzeeHold,cpuYahtzeeBoxes,cpuYahtzeeKeep,isYahtzee,boxesFor,boxValue,playYahtzee});
