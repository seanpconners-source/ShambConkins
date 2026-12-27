// LEGENDS OF THE HIDDEN TEMPLE: one input format for every round (moat, steps, temple games, temple run), so the same pure simulations play on one
// phone, by computer players and online (act/rollback.js sends it as one small number). A finger = which half of the field it holds (L / R), how
// many taps so far (n, 0..3 round and round: a repeated number means nothing new, so guessing "same as before" is always harmless) and where it is.
//   pack(ctl) -> bits;  open(input) -> {L,R,n,x,y};  hands(st,ins) -> per seat {L,R,tap,x,y} (tap only on the tick it happens; st.n remembers)
const cl=v=>v<0?0:v>1?1:v,pack=({L=false,R=false,n=0,x=0,y=0}={})=>(L?1:0)|(R?2:0)|(n&3)<<2|Math.round(cl(x)*511)<<4|Math.round(cl(y)*511)<<13;
const open=i=>{const b=(i&&i.b)|0;return {L:!!(b&1),R:!!(b&2),n:b>>2&3,x:(b>>4&511)/511,y:(b>>13&511)/511};};
const hands=(st,ins)=>ins.map((i,k)=>{const q=open(i),tap=q.n!==st.n[k];st.n[k]=q.n;return {L:q.L,R:q.R,tap,x:q.x,y:q.y};});
// a computer player's hand: ctl {L,R,tap,x,y} -> an input; m.n counts its taps
const robot=(c,m)=>{if(c.tap)m.n=((m.n||0)+1)&3;return {x:0,y:0,b:pack({...c,n:m.n||0})};};
Object.assign(exports,{pack,open,hands,robot,cl});
