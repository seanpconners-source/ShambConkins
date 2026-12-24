// The story script of Last Call at the Crooked Cue (the language is described at the top of src/data/pubStory1.js), Node-testable.
//  parse(text) -> steps     run(steps, S, H) plays them: S = the save ({f flags, r friends, w results, cash, buzz}), H = the handlers
//  place(where,who[]) say(id,mood,text) note(text) title() ask(question,[{label,fx}]) -> index, match({game,opp[],...}) -> {won,...}, fx(name)
function parse(text){const L=text.split('\n').map(l=>l.trim()).filter(Boolean);let i=0;
 function block(stop){const out=[];while(i<L.length){const l=L[i],w=l.split(' ')[0];if(stop&&stop.includes(w))return out;i++;const c=l[0],rest=l.slice(1).trim();
   if(w==='if'){const node={k:'if',arms:[]};let cond=l.slice(3);for(;;){node.arms.push([cond,block(['elif','else','end'])]);const n=L[i++]||'end';if(n.startsWith('elif'))cond=n.slice(5);else if(n==='else'){node.arms.push(['1',block(['end'])]);i++;break;}else break;}out.push(node);}
   else if(c==='@'){const p=rest.split(/\s+/);out.push({k:'place',at:p[0],who:p.slice(1)});}
   else if(c==='#')out.push({k:'note',text:rest});else if(c==='~')out.push({k:'fx',name:rest});else if(c==='=')out.push({k:'title'});else if(c==='+')out.push({k:'set',fx:rest});
   else if(c==='?'){const o=[];while(i<L.length&&L[i][0]==='-'){const [a,b='']=L[i++].slice(1).split('=>');o.push({label:a.trim(),fx:b.trim()});}out.push({k:'ask',q:rest,o});}
   else if(c==='!'){const p=rest.split(/\s+/),m={k:'match',game:p[0],opp:[]};for(const q of p.slice(1)){const [a,b]=q.split('=');if(b===undefined)m.opp.push('cue-'+a);else m[a==='game'?'each':a]=isNaN(+b)?b:+b;}out.push(m);}
   else{const m=l.match(/^(\w+)(?:\((\w+)\))?:\s*(.+)$/);if(!m)throw Error('script: '+l);out.push({k:'say',id:m[1],mood:m[2]||'normal',text:m[3]});}}
  return out;}
 return block(null);}
const value=(S,k)=>k==='cash'?S.cash:k==='buzz'?S.buzz:/^w\d+$/.test(k)?S.w[k.slice(1)]||0:k in S.f?S.f[k]:S.r['cue-'+k]||0;
function test(S,cond){return cond.split('|').some(a=>a.split('&').every(t=>{t=t.trim();if(t==='1')return true;const m=t.match(/^(!?)(\w+)\s*(>=|<=|=|>|<)?\s*([\w-]+)?$/);if(!m)throw Error('cond: '+t);let v=value(S,m[2]),r;if(!m[3])r=!!v;else{const b=isNaN(+m[4])?m[4]:+m[4];r=m[3]==='='?v===b:m[3]==='>='?v>=b:m[3]==='<='?v<=b:m[3]==='>'?v>b:v<b;}return m[1]?!r:r;}));}
// effects: flag   flag=2   cash+10   buzz+1   dez+1 (a person likes you more or less)   rounds+1 (a counter)
function apply(S,fx,isWho=()=>false){for(const t of fx.split(',').map(q=>q.trim()).filter(Boolean)){const m=t.match(/^([\w-]+?)(?:([+-])(\d+)|=(\w+))?$/);if(!m)throw Error('effect: '+t);const k=m[1];if(m[2]){const d=(m[2]==='-'?-1:1)*+m[3];if(k==='cash')S.cash=Math.max(0,S.cash+d);else if(k==='buzz')S.buzz=Math.max(0,Math.min(6,S.buzz+d));else if(isWho(k))S.r['cue-'+k]=(S.r['cue-'+k]||0)+d;else S.f[k]=(S.f[k]||0)+d;}else S.f[k]=m[4]===undefined?1:isNaN(+m[4])?m[4]:+m[4];}}
async function run(steps,S,H){for(const n of steps){
  if(n.k==='if'){const a=n.arms.find(q=>test(S,q[0]));if(a)await run(a[1],S,H);}
  else if(n.k==='place')await H.place(n.at,n.who);else if(n.k==='say')await H.say(n.id,n.mood,n.text);else if(n.k==='note')await H.note(n.text);else if(n.k==='title')await H.title();else if(n.k==='fx')await H.fx(n.name);
  else if(n.k==='set')apply(S,n.fx,H.isWho);else if(n.k==='ask'){const i=await H.ask(n.q,n.o);for(const o of n.o){const k=o.fx.split(',')[0].trim();if(/^[a-z]\w*$/.test(k))delete S.f[k];}apply(S,n.o[i].fx,H.isWho);H.chose?.(n.o[i]);}
  else if(n.k==='match'){const r=await H.match(n);S.f.won=r.won?1:0;S.f.scratched=r.scratched?1:0;H.after?.(r);}}}
Object.assign(exports,{parse,run,test,apply,value});
