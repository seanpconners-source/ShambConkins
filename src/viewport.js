const {store}=require("src/state.js");
// Measure the visible area, including mobile browser chrome and split screen.
// Panels own their scroll areas. Never measure a scrolling list or a large image
// to zoom its entire screen: that made each vault page a different size.
function surfaceScale(width,height,availableWidth,availableHeight){return Math.max(.1,Math.min(1,availableWidth/Math.max(1,width),availableHeight/Math.max(1,height)));}
let scheduled=false,mapResize=null;
function clearScale(surface){if(!surface)return;surface.style.zoom='1';surface.style.transform='';delete surface.dataset.fitScale;}
// Apple devices (Dec 9): iPhone Safari can't go full screen and the status bar blurs whatever is under it, so the page is laid out
// below it (theme.css html.ios-safe). iPadOS reports itself as a Mac: a Mac with a touch screen is an iPad.
const IOS=typeof navigator!=='undefined'&&(/iPad|iPhone|iPod/.test(navigator.userAgent||'')||(/Macintosh/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1));
let probe=null,lastW=0,lastH=0;
// the size the app really has (under the Apple status bar too); use it instead of innerWidth/innerHeight for full-screen layouts
function appSize(){if(!lastW&&typeof window!=='undefined')fitViewport();return {w:lastW||window.innerWidth||900,h:lastH||window.innerHeight||800};}
function safeInsets(){if(!IOS||typeof document==='undefined'||!document.body)return {t:0,l:0,r:0};if(!probe){probe=document.createElement('div');probe.setAttribute('aria-hidden','true');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';document.body.appendChild(probe);}
 const cs=getComputedStyle(probe);return {t:parseFloat(cs.paddingTop)||0,l:parseFloat(cs.paddingLeft)||0,r:parseFloat(cs.paddingRight)||0};}
function fitViewport(){scheduled=false;if(IOS)document.documentElement?.classList.add('ios-safe');const inset=safeInsets(),visual=window.visualViewport,width=Math.floor((visual?.width||window.innerWidth||document.documentElement?.clientWidth||900)-inset.l-inset.r),height=Math.floor((visual?.height||window.innerHeight||document.documentElement?.clientHeight||800)-inset.t);const style=document.documentElement?.style;if(!style?.setProperty)return;lastW=width;lastH=height;style.setProperty('--viewport-height',height+'px');style.setProperty('--viewport-width',width+'px');
 const map=document.getElementById('map-root'),mapRect=map?.getBoundingClientRect();if(mapRect?.height>0){const aspect=mapRect.width/mapRect.height;if(Math.abs(aspect-(store.mapAspect||0))>.01){store.mapAspect=aspect;mapResize?.();}}clearScale(document.getElementById('app')?.children[0]);
 clearScale(document.querySelector('.game-shell'));
 const dialog=document.getElementById('dialog');if(dialog?.open){clearScale(dialog);clearScale(dialog.querySelector('.dialog-content'));}
}
function queueViewportFit(){if(scheduled)return;scheduled=true;requestAnimationFrame(fitViewport);}
function installViewport(onMapResize=null){mapResize=onMapResize;fitViewport();window.addEventListener('resize',queueViewportFit);window.addEventListener('orientationchange',queueViewportFit);window.visualViewport?.addEventListener('resize',queueViewportFit);window.visualViewport?.addEventListener('scroll',queueViewportFit);if(typeof MutationObserver!=='undefined'){const observer=new MutationObserver(queueViewportFit);observer.observe(document.getElementById('app'),{childList:true,subtree:true});observer.observe(document.getElementById('game-layer'),{childList:true,subtree:true});observer.observe(document.getElementById('dialog'),{childList:true,subtree:true});}}

Object.assign(exports,{IOS,safeInsets,appSize,surfaceScale,fitViewport,queueViewportFit,installViewport});