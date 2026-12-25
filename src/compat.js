// OLDER IPHONES AND IPADS (owner, Dec 25: "make sure it is consistent on all devices"): the few newer browser functions the games
// use, filled in where Safari doesn't have them yet (iPadOS 15-17). Loaded first by app.js. Regex lookbehind ("(?<!") can't be
// filled in: it stops the whole game from loading on iOS before 16.4, so never use it (tests/ios-audio.mjs checks).
const put=(o,k,f)=>{if(o&&!o[k])Object.defineProperty(o,k,{value:f,writable:true,configurable:true});};
const at=function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this[n];};
put(Array.prototype,'at',at);put(String.prototype,'at',at);
put(Array.prototype,'findLast',function(f,t){for(let i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return this[i];});
put(Array.prototype,'findLastIndex',function(f,t){for(let i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return i;return -1;});
put(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
put(globalThis,'structuredClone',v=>v===undefined?v:JSON.parse(JSON.stringify(v)));
if(typeof CanvasRenderingContext2D!=='undefined')for(const C of [CanvasRenderingContext2D,globalThis.OffscreenCanvasRenderingContext2D].filter(Boolean)){const P=C.prototype;
 // a new size clears a canvas and everything set on it, like reset() does
 put(P,'reset',function(){this.canvas.width=this.canvas.width;});
 put(P,'createConicGradient',function(a,x,y){return this.createRadialGradient(x,y,0,x,y,1);});
 put(P,'roundRect',function(x,y,w,h,r=0){r=Array.isArray(r)?r:[r];r=r.map(q=>typeof q==='object'?q.x:+q||0);let [a,b=a,c=a,d=b]=r;if(w<0){x+=w;w=-w;}if(h<0){y+=h;h=-h;}
  const k=Math.min(1,w/(a+b||1),h/(b+c||1),w/(c+d||1),h/(d+a||1));a*=k;b*=k;c*=k;d*=k;this.moveTo(x+a,y);this.lineTo(x+w-b,y);this.arcTo(x+w,y,x+w,y+b,b);this.lineTo(x+w,y+h-c);this.arcTo(x+w,y+h,x+w-c,y+h,c);this.lineTo(x+d,y+h);this.arcTo(x,y+h,x,y+h-d,d);this.lineTo(x,y+a);this.arcTo(x,y,x+a,y,a);this.closePath();});}
if(typeof Path2D!=='undefined'&&typeof CanvasRenderingContext2D!=='undefined')put(Path2D.prototype,'roundRect',CanvasRenderingContext2D.prototype.roundRect);
Object.assign(exports,{});
