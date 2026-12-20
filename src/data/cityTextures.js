// City game (working id midwest) TEXTURE KIT: every surface texture the city paints in code can be replaced by a picture
// in assets/city/<slot>.webp|png (tools/build.mjs -> USER_PORTRAITS['city:<slot>'], downloaded the first time the game
// opens: pwa.js LATER 'city:'). A slot that isn't there keeps the painted texture, so the art can arrive a few at a time.
// GPT brief: docs/art-for-gpt/CITY-TEXTURES.md; templates: node tools/city-templates.mjs; import: tools/city/import.py.
//
// How a texture lands on the world (src/engines/mw/world.js walls()): the picture is wrapped round all four sides of a
// box building, `m` metres wide x `m` metres tall per copy, LEFT-TO-RIGHT along the wall, the picture's TOP = up.
// Kinds:
//   tile   a wall that repeats both ways: one copy = 2 window bays wide x 2 floors tall; its BOTTOM edge is a floor line
//          (the game starts a copy at the sidewalk, at every 2 floors). Left edge must continue the right edge, top
//          continues bottom (seamless both ways).
//   front  one whole building front, stretched across that front exactly once (the personal places, Mom & Dad's row):
//          bottom edge = where the wall meets the storefront below (or the ground), top edge = the roof line.
//          No tiling, so it can have one-of-a-kind details.
//   band   the ground-floor storefront strip, 4.6 m tall, bottom edge = the sidewalk. 'shop' and 'garage' repeat left to
//          right (seamless sideways); the others are one front each.
//   ground flat on the ground seen from above (north = up), seamless both ways, `m` metres square per copy.
//   room   inside the shops and Mom & Dad's (floor/wall/ceiling seamless both ways; the window views are one picture).
//   strip  repeats left to right only (kitchen cabinets, backsplash): bottom edge = the bottom of the piece, top = its top.
// `px` = the template / delivery size (aspect = real proportions). `game` = the width the game keeps in memory (the
// picture is resampled once on load; phones with little memory get half).
const SLOTS={
 // ---------------------------------------------------------------- batch 1: Bellevue, Slow Ride and Mom & Dad's
 srupper:{kind:'front',m:[7.6,8.4],game:1024,batch:1,name:'Slow Ride: brick upper floors',
  what:'Second and third floor of the red-brick three-storey Italianate building that holds Slow Ride Vintage on Fairfield Ave, Bellevue KY. Deep red brick, white stone lintels and sills, five tall one-over-one windows per floor in three bays (a pair, a single, a pair), corbelled brick panels between the floors, a small brick pilaster at each edge. Some windows with old curtains or blinds. NO cornice at the top (the game builds the bracketed cornice as 3D) and NO storefront at the bottom.'},
 srfront:{kind:'band',m:[7.6,4.6],game:1024,batch:1,name:'Slow Ride: shop front',
  what:'The ground-floor shop front of Slow Ride Vintage: cream painted wooden pilasters with thin purple pin-stripes, a dark sign band across the top (leave it plain dark, the game puts the name sign on as 3D), two big display windows each side of a recessed purple-painted wooden door with a glass panel and an OPEN sign, transom windows above with hanging ferns, vintage clothes (denim jackets, band tees, flannels) and a mannequin seen through the glass, a low panelled kick plate under each window. At the far right a narrow dark side passage door. Bottom edge = sidewalk.'},
 pinkbrick:{kind:'front',m:[8.2,9],game:1024,batch:1,name:'Pink building: upper floors',
  what:'Upper two floors of the three-storey Italianate building left of Slow Ride: brick painted a dusty salmon pink, tall narrow windows with white painted hood moulds (arched tops) and sills, three windows per floor, white-painted window frames. Paint a little weathered. No cornice (3D), no storefront.'},
 pinkfront:{kind:'band',m:[8.2,4.6],game:1024,batch:1,name:'Pink building: shop front',
  what:'Ground floor of the pink building: off-white painted storefront, plain sign band at the top (leave blank), a door with a transom on one side and a wide shop window (a small antiques or salon shop look, generic, no brand names), paneled base. Bottom edge = sidewalk.'},
 slate:{kind:'front',m:[7.2,4.8],game:1024,batch:1,name:'Gray building: upper floor',
  what:'The upper floor of the two-storey building right of Slow Ride: brick painted dark slate gray-green, three tall round-arched windows with white frames and keystones, white sills. No cornice (3D), no storefront.'},
 slatefront:{kind:'band',m:[7.2,4.6],game:1024,batch:1,name:'Gray building: shop front',
  what:'Ground floor of the slate-gray building: dark gray-green painted storefront with white trim, a white sign band (leave blank), one big shop window and a glass door, small cafe-style look (generic, no names). Bottom edge = sidewalk.'},
 whitewall:{kind:'front',m:[6.4,8.2],game:512,batch:1,name:'White side wall',
  what:'A two-storey brick side wall painted white long ago, flaking in patches so red brick shows through, a faded ghost-sign rectangle of old paint (no readable words), a downspout, one bricked-up window. From the sidewalk (bottom) to the roof line (top).'},
 bellevue:{kind:'tile',m:[8,7.4],game:1024,batch:1,name:'Bellevue brick Italianate (red)',
  what:'Repeating upper-floor wall of a 1880s Northern Kentucky Italianate commercial row (Fairfield Ave, Bellevue/Newport): red brick, tall narrow one-over-one windows with cream stone or painted arched hood moulds and sills, dark green shutters on some, two windows across, two floors.'},
 bellevue2:{kind:'tile',m:[8,7.4],game:1024,batch:1,name:'Bellevue painted Italianate (cream)',
  what:'Same kind of Italianate row-building wall as "bellevue" but the brick is painted cream/beige with dark red window hoods and navy trim, two windows across, two floors.'},
 townhome:{kind:'front',m:[9.7,10.4],game:1024,batch:1,name:'Riverside townhome unit',
  what:'One unit of a 2000s riverside townhome row seen straight on: three floors (walkout lower level, main floor, upstairs), dark sage-green horizontal vinyl lap siding on the lower two floors, tan/beige vinyl siding on the top floor, crisp white trim boards at the corners and between floors, wide white-framed windows (a big triple window on the main floor, a sliding glass door on the lower level, two windows upstairs). Clean, newer, suburban. No deck (the game builds the deck and railing as 3D across the main floor). Bottom = ground, top = roof line.'},
 house:{kind:'tile',m:[8,7],game:512,batch:1,name:'Kentucky frame house',
  what:'Repeating wall of an older Northern Kentucky frame house: painted horizontal clapboard siding (soft gray, cream or pale yellow), white-trimmed double-hung windows with dark green shutters, two windows across, two floors.'},
 asphalt:{kind:'ground',m:[8,8],game:1024,batch:1,name:'Road asphalt',
  what:'City street asphalt seen straight down: dark gray, worn, small cracks, a few tar-sealed crack lines and patches, a little oil staining. NO painted lines (the game paints the lanes and crosswalks), no manholes bigger than a hand, nothing that looks wrong when repeated many times.'},
 walk:{kind:'ground',m:[4,4],game:1024,batch:1,name:'Sidewalk',
  what:'Concrete city sidewalk seen straight down: light gray slabs, scored joints in a square grid (exactly 4 x 4 slabs across this picture, joints on the edges so tiles meet), a few hairline cracks, faint stains and gum spots.'},
 grass:{kind:'ground',m:[10,10],game:512,batch:1,name:'Lawn grass',
  what:'Mown lawn seen straight down: mid green with natural variation, a few clover patches and slightly brown spots, no flowers, no shadows of objects.'},
 roof:{kind:'ground',m:[10,10],game:512,batch:1,name:'Flat roof',
  what:'Flat commercial roof seen from above: gray rolled roofing / tar-and-gravel with seams, a few patches and drain stains.'},
 water:{kind:'ground',m:[30,30],game:512,batch:1,name:'Ohio River water',
  what:'The Ohio River surface seen from above: muddy green-gray water with gentle ripples and soft sky reflection, even lighting, no boats, no foam lines.'},
 // ---------------------------------------------------------------- batch 2: downtown Cincinnati walls
 brick:{kind:'tile',m:[8,7.2],game:512,batch:2,name:'Downtown red brick',
  what:'Repeating upper-floor wall of a 1900s Cincinnati commercial building (Over-the-Rhine / downtown): dark red brick, two big double-hung windows across with stone sills and lintels, two floors.'},
 brickTan:{kind:'tile',m:[8,7.2],game:512,batch:2,name:'Downtown tan brick',
  what:'Like "brick" but buff/tan brick with darker brown brick window surrounds, two windows across, two floors.'},
 ky:{kind:'tile',m:[8,6.8],game:512,batch:2,name:'Covington brick',
  what:'Repeating wall of an older Covington KY brick building: orange-brown brick, simple tall windows with painted wooden sills, slightly worn, two windows across, two floors.'},
 stone:{kind:'tile',m:[8,8],game:512,batch:2,name:'Limestone office',
  what:'Repeating wall of a 1920s limestone office building: pale cream limestone blocks, two tall windows across with simple carved sills, two floors.'},
 concrete:{kind:'tile',m:[9,8],game:512,batch:2,name:'1970s concrete',
  what:'Repeating wall of a 1970s concrete office/parking structure: board-formed gray concrete with long dark ribbon windows across the whole width, two floors.'},
 deco:{kind:'tile',m:[8,7.6],game:512,batch:2,name:'Art Deco (Carew Tower)',
  what:'Repeating wall of a 1930 Art Deco skyscraper like Carew Tower: buff limestone piers running up, dark brown/bronze decorated spandrel panels between tall windows, two window bays across, two floors.'},
 glass:{kind:'tile',m:[7,8],game:512,batch:2,name:'Blue glass tower',
  what:'Repeating curtain wall of a modern office tower: blue-gray reflective glass panels with thin silver mullions, sky reflected softly, two bays across, two floors.'},
 glassGreen:{kind:'tile',m:[7,8],game:512,batch:2,name:'Green glass tower',
  what:'Like "glass" but green-tinted glass with white mullions, two bays across, two floors.'},
 hall:{kind:'tile',m:[9,9],game:512,batch:2,name:'City Hall stone',
  what:'Repeating wall of Cincinnati City Hall (1893 Romanesque Revival): rough red-brown granite and sandstone blocks, round-arched windows in pairs, two floors.'},
 cac:{kind:'tile',m:[6,6],game:512,batch:2,name:'Art museum white panels',
  what:'Repeating wall of a modern contemporary-art museum: smooth white/pale gray precast panels in a large grid, very minimal.'},
 cacDark:{kind:'tile',m:[6,6],game:512,batch:2,name:'Art museum dark panels',
  what:'Repeating wall: dark charcoal metal panels with thin vertical light seams, very minimal.'},
 plaza:{kind:'ground',m:[6,6],batch:2,game:512,name:'Fountain Square pavers',
  what:'City plaza paving seen straight down: warm gray and rose granite pavers in a running-bond pattern, clean, a few darker stains.'},
 shop:{kind:'band',m:[8,4.6],game:512,batch:2,tileX:true,name:'Generic storefront (repeats)',
  what:'Ground-floor storefront strip that repeats left to right: a plain sign band at the top (leave blank, the game adds shop names), two shop bays across (big display windows with a few goods, one recessed glass door), painted wood or metal framing, a tiled kick plate. Colours neutral; the game tints it. Bottom edge = sidewalk.'},
 garage:{kind:'band',m:[8,4.6],game:512,batch:2,tileX:true,name:'Garage doors (repeats)',
  what:'Ground floor with a wide roll-up garage door in a brick wall, repeating left to right. Bottom edge = sidewalk.'},
 // ---------------------------------------------------------------- batch 3: inside the shops
 'room-floor':{kind:'room',m:[3.2,3.2],game:1024,batch:3,name:'Slow Ride: wood floor',
  what:'Old wooden store floor seen straight down: warm honey-brown oak or pine planks, about 16 boards stacked top to bottom, each board lying LEFT-RIGHT across the picture, worn finish, nail heads, slight board-to-board colour variation, scuffs near the edges. Seamless both ways.'},
 'room-wall':{kind:'room',m:[2,2],game:512,batch:3,name:'Slow Ride: plaster wall',
  what:'Painted old plaster shop wall, off-white, faint trowel texture and a few patched spots. Seamless both ways. Nothing hanging on it.'},
 'room-ceil':{kind:'room',m:[1.2,1.2],game:512,batch:3,name:'Slow Ride: ceiling',
  what:'Shop ceiling seen from below: exactly 2 x 2 white painted pressed-tin ceiling tiles (60 cm squares, ornate embossed pattern, seams on the picture edges), soft even light. Seamless both ways.'},
 'room-street':{kind:'room',m:[6,3],game:1024,batch:3,name:'Slow Ride: view out the window',
  what:'What you see out of the shop window on Fairfield Ave, Bellevue: the sidewalk, a parked car or two, the brick buildings across the street with their shop fronts, blue sky. Daytime, slightly bright as if seen from inside. Painted straight on, eye height.'},
 // ---------------------------------------------------------------- batch 4: inside Mom & Dad's (from the house's listing photos;
 // reference pictures on Drive: City Textures — Kit / Batch 4 — Inside Mom & Dad's / photos)
 'home-floor':{kind:'room',m:[2,2],game:1024,batch:4,name:"Mom & Dad's: oak floor",
  what:'Natural red-oak strip hardwood floor seen straight down, like the listing photos: honey-orange, satin finish, narrow strips (about 6 cm, so ~32 strips across the picture) running TOP TO BOTTOM, staggered butt joints, natural grain and colour variation. Seamless both ways.'},
 'home-wall':{kind:'room',m:[2,2],game:512,batch:4,name:"Mom & Dad's: gray wall",
  what:'Smooth painted drywall in a light warm gray (like Sherwin-Williams Repose Gray, the walls in the listing photos), eggshell finish, the faintest roller texture. Seamless both ways. Nothing on it.'},
 'home-accent':{kind:'room',m:[2,2],game:512,batch:4,name:"Mom & Dad's: navy accent wall",
  what:'The same smooth painted drywall in a deep navy blue (the fireplace wall in the listing photos, like Naval / Indigo Batik). Seamless both ways.'},
 'home-ceil':{kind:'room',m:[1.2,1.2],game:512,batch:4,name:"Mom & Dad's: ceiling",
  what:'Flat white painted ceiling seen from below, very fine knock-down/orange-peel texture, even light. Seamless both ways.'},
 'home-carpet':{kind:'room',m:[1,1],game:512,batch:4,name:"Mom & Dad's: stair carpet",
  what:'Beige-greige cut-pile carpet seen straight down (the stairs in the listing photos). Seamless both ways.'},
 'home-cabinet':{kind:'strip',m:[1.2,.9],game:512,batch:4,name:"Mom & Dad's: base cabinets",
  what:'Kitchen base cabinets straight on, exactly TWO cabinets side by side: dark espresso-stained maple, Shaker style (flat recessed panel, square frame), a drawer across the top of each (~18 cm) and a door below, brushed-nickel bar pulls (horizontal on drawers, vertical on doors next to the middle), a dark toe-kick strip at the very bottom. Picture bottom = the floor, top = under the countertop. Seamless left-right (it repeats along the counter).'},
 'home-upper':{kind:'strip',m:[1.2,1],game:512,batch:4,name:"Mom & Dad's: wall cabinets",
  what:'Upper kitchen wall cabinets straight on, exactly TWO doors side by side, same espresso Shaker style as the base cabinets, brushed-nickel vertical bar pulls near the bottom inside corners, a small crown moulding along the top. Seamless left-right.'},
 'home-granite':{kind:'room',m:[1,1],game:512,batch:4,name:"Mom & Dad's: granite countertop",
  what:'Polished granite countertop seen from above, like the listing photos: Santa Cecilia / New Venetian Gold style: a tan-cream base speckled with brown, burgundy, gray and black flecks, a little gloss. Seamless both ways.'},
 'home-backsplash':{kind:'strip',m:[1.2,.47],game:512,batch:4,name:"Mom & Dad's: backsplash",
  what:'Kitchen backsplash straight on: white glossy 3x6 inch subway tile in a running bond with light gray grout, and ONE horizontal band of small glass-and-stone mosaic squares (grays, taupe, a little silver) a third of the way down from the top, like the listing photos. Picture bottom = the countertop, top = the bottom of the wall cabinets. Seamless left-right.'},
 'home-door':{kind:'front',m:[.9,2.05],game:512,batch:4,name:"Mom & Dad's: interior door",
  what:'A white six-panel interior door straight on (closet / powder room doors in the listing photos), satin white paint, a brushed-nickel lever handle on the right at 95 cm, no frame around it (the game adds the trim). Fills the picture edge to edge.'},
 'home-fireplace':{kind:'front',m:[1.8,1.3],game:512,batch:4,name:"Mom & Dad's: fireplace",
  what:'The gas fireplace straight on, filling the picture: a white painted wood mantel surround with a simple shelf and flat pilasters, a black glass-front gas insert with ceramic logs and a dark metal frame, a little light from the flame. Picture top = the mantel shelf, bottom = the floor.'},
 'home-view':{kind:'room',m:[6,3],game:1024,batch:4,name:"Mom & Dad's: view out the back",
  what:'What you see through the sliding doors to the deck, eye height: the white deck railing across the bottom fifth, then the grassy slope down to the Ohio River, the wide brownish-green river, the wooded far shore (the Ohio side) with a few houses, an overcast-to-blue sky. Daytime, slightly bright as if seen from inside. One picture, not repeating.'},
};
// template / delivery size: 1024 wide, height from the real proportions (rounded to 16 px)
for(const d of Object.values(SLOTS))d.px=[1024,Math.round(1024*d.m[1]/d.m[0]/16)*16];
const SLOT_IDS=Object.keys(SLOTS);
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const has=slot=>!!USER['city:'+slot];
// Load every city picture that is in the build (waits at most `ms`) and resample each ONCE to its game size.
// Returns {slot: canvas}. `pic(key)` = the engine's loader (key -> Image or null).
async function loadCityArt(pic,ms=8000){
 const out={};const ids=SLOT_IDS.filter(has);if(!ids.length||typeof document==='undefined')return out;
 const low=typeof navigator!=='undefined'&&navigator.deviceMemory&&navigator.deviceMemory<=3;
 const work=Promise.all(ids.map(async id=>{const im=await pic('city:'+id);if(!im)return;const d=SLOTS[id];
  let w=Math.min(im.naturalWidth||im.width,d.game*(low?.5:1)),h=Math.round(w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width));
  out[id]=resample(im,Math.round(w),h);}));
 await Promise.race([work,new Promise(r=>setTimeout(r,ms))]);return out;}
function resample(img,tw,th){let src=img,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 while(w/2>=tw){const c=document.createElement('canvas');c.width=Math.round(w/2);c.height=Math.round(h/2);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);src=c;w=c.width;h=c.height;}
 const c=document.createElement('canvas');c.width=tw;c.height=th;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,tw,th);return c;}
Object.assign(exports,{SLOTS,SLOT_IDS,has,loadCityArt});
