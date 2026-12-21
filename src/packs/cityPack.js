// Content pack: the open-world city game (R106; working id 'midwest', the real name isn't picked yet). Slice 1 = downtown
// Cincinnati in 3D (src/engines/midwest.js + src/engines/mw/). Arcade only: free roam has no end, so it never joins the
// board game's random pool. Hidden as 'Test Game' (devOnly: only listed with dev mode on; owner, Dec 21: not for
// players yet). Lazy engine (pack files must stay light).
const lazy=(file,name)=>s=>require(file)[name](s);
const engines={midwest:lazy('src/engines/midwest.js','midwest')};
const games=[{id:'midwest',engine:'midwest',title:'Test Game',secret:true,devOnly:true,source:'Grand Theft Auto',icon:'🚗',category:'arcade',noBleed:true,randomEligible:false,soloKind:'alone',reward:10,
 duration:'free roam (Exit banks your cash)',
 rules:"Free roam downtown Cincinnati in 3D: Fountain Square, Carew Tower, the Great American Tower, the ballpark and the Roebling Bridge to Kentucky. Pick Sean, Amber or your own character. Left thumb moves; drag the right side to look; JUMP, PUNCH/FIRE and CAR buttons on the right (tap CAR next to any car to take it, drivers get dragged out). Driving: the stick steers, GAS / BRAKE (hold to reverse) / DRIFT (handbrake) / EXIT. Yellow markers are jobs, green ones are stores to rob (you need a gun out: there's one at Fountain Square). Crimes bring wanted stars: lose the cops out of sight. Hidden goetta packages and cash lie around. Keys: WASD, Shift run, Space jump/drift, F car, J attack, Q weapon, H horn."}];
Object.assign(exports,{engines,games,events:[]});
