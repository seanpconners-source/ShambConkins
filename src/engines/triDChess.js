// Tri-D chess rules (Gardner minichess on 5x5: king, queen, rook, bishop, knight and five pawns each; real check, checkmate and
// stalemate, single-step pawns that become queens). The game itself is engines/trekChess.js (triD).
const N=5;

function start(){const back=['R','N','B','Q','K'],b=Array.from({length:N},()=>Array(N).fill(null));for(let c=0;c<N;c++){b[4][c]={t:back[c],o:0};b[3][c]={t:'P',o:0};b[1][c]={t:'P',o:1};b[0][c]={t:back[c],o:1};}return b;}
const inside=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
function pseudo(b,r,c){const p=b[r][c];if(!p)return [];const out=[],add=(tr,tc)=>{if(!inside(tr,tc))return false;const q=b[tr][tc];if(q&&q.o===p.o)return false;out.push([tr,tc]);return !q;};
 const ray=dirs=>{for(const [dr,dc] of dirs){let k=1;while(add(r+dr*k,c+dc*k))k++;}};
 if(p.t==='P'){const d=p.o===0?-1:1;if(inside(r+d,c)&&!b[r+d][c])out.push([r+d,c]);for(const dc of [-1,1]){const q=inside(r+d,c+dc)&&b[r+d][c+dc];if(q&&q.o!==p.o)out.push([r+d,c+dc]);}}
 else if(p.t==='N')for(const [dr,dc] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(r+dr,c+dc);
 else if(p.t==='K')for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]])add(r+dr,c+dc);
 else{if(p.t!=='B')ray([[1,0],[-1,0],[0,1],[0,-1]]);if(p.t!=='R')ray([[1,1],[1,-1],[-1,1],[-1,-1]]);}
 return out;}
function kingAt(b,o){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(b[r][c]?.t==='K'&&b[r][c].o===o)return [r,c];return null;}
function attacked(b,r,c,by){for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=b[i][j];if(p&&p.o===by&&pseudo(b,i,j).some(([a,d])=>a===r&&d===c))return true;}return false;}
function apply(b,m){const nb=b.map(row=>row.slice());const p=nb[m[0]][m[1]];nb[m[2]][m[3]]=p.t==='P'&&(m[2]===0||m[2]===N-1)?{t:'Q',o:p.o}:p;nb[m[0]][m[1]]=null;return nb;}
function inCheck(b,o){const k=kingAt(b,o);return !k||attacked(b,k[0],k[1],1-o);}
function legalFrom(b,r,c){const p=b[r][c];if(!p)return [];return pseudo(b,r,c).filter(([tr,tc])=>!inCheck(apply(b,[r,c,tr,tc]),p.o));}
function allLegal(b,o){const out=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(b[r][c]?.o===o)for(const [tr,tc] of legalFrom(b,r,c))out.push([r,c,tr,tc]);return out;}
Object.assign(exports,{allLegal,apply,inCheck,start});
