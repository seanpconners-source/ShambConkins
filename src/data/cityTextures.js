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
 // ---------------------------------------------------------------- batch 5: the rest of Mom & Dad's, Home, Unlimited Savory
 // Systems and the drive to Indianapolis. Rooms use the same rules as batch 4 (flat, straight on, seamless). `view` = one
 // picture seen through windows; `once` = one picture filling the frame; `single` = a one-storey wall (bottom = the ground).
 'md-carpet':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: bedroom carpet",
  what:'Upstairs bedroom carpet seen straight down: soft light greige cut-pile, very fine flecks, no pattern. Seamless both ways.'},
 'md-tile':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: bathroom floor tile",
  what:'Bathroom and laundry floor seen straight down: 12x24 inch matte porcelain tiles in a warm light gray stone look, offset by a third, thin light gray grout lines. Seamless both ways.'},
 'md-lvp':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: basement plank floor",
  what:'Finished walk-out basement floor seen straight down: luxury vinyl planks in a mid-brown weathered oak look, planks about 18 cm wide and 120 cm long, staggered ends, faint bevel lines. Seamless both ways.'},
 'md-concrete':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: unfinished basement floor",
  what:'Bare poured concrete floor of an unfinished storage/furnace room seen straight down: light gray, soft trowel swirls, a couple of hairline cracks and faint old stains. Seamless both ways.'},
 'md-garagefloor':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: garage floor",
  what:'Attached one-car garage floor seen straight down: medium gray broom-finished concrete with faint tyre marks and an oil drip or two (keep them small so it can repeat). Seamless both ways.'},
 'md-drywall':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: plain white walls",
  what:'Plain off-white painted drywall (garage, laundry, closets), flat finish, the faintest roller texture. Seamless both ways.'},
 'md-deck':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: back deck boards",
  what:'The back deck seen straight down: brown composite / stained wood deck boards running up and down (as in the template), about 14 cm wide with 5 mm dark gaps, subtle grain, a few screw heads in rows. Seamless both ways.'},
 'md-siding':{kind:'room',m:[2,2],game:512,batch:5,name:"Mom & Dad's: back wall siding",
  what:'The back of the townhome seen from the deck, straight on: horizontal vinyl lap siding in a muted sage/olive green, boards about 12 cm tall with a soft shadow under each lap. Seamless both ways.'},
 siding:{kind:'tile',m:[3,3],game:512,batch:5,plain:true,name:"Mom & Dad's: garage siding (outside)",
  what:'Outside wall of the one-car garage, straight on: the same muted sage/olive horizontal vinyl lap siding as the townhomes, boards about 12 cm tall. No windows or doors (the game adds the garage door). Seamless both ways.'},
 'ih-wood':{kind:'room',m:[2,2],game:1024,batch:5,name:'Home: wood floor',
  what:'Home floor seen straight down: honey-toned site-finished oak strip flooring, boards about 8 cm wide in random lengths, satin finish with soft light streaks, a lived-in look. Seamless both ways.'},
 'ih-wall':{kind:'room',m:[2,2],game:512,batch:5,name:'Home: painted walls',
  what:'Smooth painted interior wall in a warm light neutral (soft beige/greige), eggshell finish, very faint roller texture. Seamless both ways.'},
 'ih-darkwood':{kind:'room',m:[2,2],game:512,batch:5,name:'Home: dark wood (trim, cabinets, beams)',
  what:'Dark walnut-stained wood seen straight on, grain running left to right, satin finish (used for the kitchen cabinets, the DJ booth and trim). Seamless both ways.'},
 'ih-carpet':{kind:'room',m:[2,2],game:512,batch:5,name:'Home: bedroom carpet',
  what:'Bedroom carpet seen straight down: medium beige-brown frieze/twist carpet with a slightly flecked look. Seamless both ways.'},
 'ih-stone':{kind:'room',m:[2,2],game:1024,batch:5,name:'Home: fireplace stone',
  what:'A floor-to-ceiling stacked fieldstone fireplace wall straight on: irregular flat stones in tans, grays and rust browns, tight dry-stack joints with dark shadow gaps. Seamless both ways.'},
 'ih-view':{kind:'room',m:[6,3],game:1024,batch:5,view:true,name:'Home: view out the back windows',
  what:'What you see out of the back windows of Home (a house on the north side of Indianapolis), eye height: a back yard with an in-ground swimming pool and its concrete deck in the lower third, tall mature trees (oaks, maples) all round, a bit of a neighbour\'s roof through the trees, summer afternoon light.'},
 'uss-carpet':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: office carpet tiles',
  what:'Commercial office carpet tiles seen straight down: 50 cm squares laid in a quarter-turn pattern, charcoal with a subtle linear stripe and faint blue fleck. Seamless both ways.'},
 'uss-wall':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: office walls',
  what:'Office drywall painted a cool light gray, eggshell, very faint roller texture. Seamless both ways.'},
 'uss-ceil':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: drop ceiling',
  what:'Suspended office ceiling seen from below: 2x4 ft white fissured acoustic tiles in a thin white metal grid (grid lines left-right every 0.6 m and up-down every 1.2 m). Seamless both ways.'},
 'uss-lvt':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: break room / lobby floor',
  what:'Commercial luxury vinyl tile seen straight down: cool gray wood-look planks about 18 cm x 120 cm, staggered. Seamless both ways.'},
 'uss-concrete':{kind:'room',m:[2,2],game:1024,batch:5,name:'Savory Systems: plant floor',
  what:'Food-plant warehouse floor seen straight down: sealed light gray polished concrete with a faint sheen, saw-cut control joints, a few faint scuffs and yellow forklift tyre marks (small, so it can repeat). Seamless both ways.'},
 'uss-panel':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: plant walls (inside)',
  what:'The inside of the plant\'s exterior walls straight on: white ribbed steel liner panels, the ribs running up and down about every 30 cm. Seamless both ways.'},
 'uss-roofdeck':{kind:'room',m:[2,2],game:512,batch:5,name:'Savory Systems: plant ceiling',
  what:'Looking straight up at the plant roof: white-painted corrugated steel roof deck with steel bar joists (thin open web trusses) running left to right, a strip of white vinyl-faced insulation between them. Seamless both ways.'},
 'uss-logo':{kind:'front',m:[4.2,1.05],game:1024,batch:5,once:true,text:'unlimited SAVORY SYSTEMS',name:'Savory Systems: lobby logo wall',
  what:'The company sign on the lobby wall, straight on, filling the picture: a dark charcoal brushed panel with the words "unlimited SAVORY SYSTEMS" in raised cream letters ("unlimited" small and lowercase on top, "SAVORY SYSTEMS" big below), soft halo light behind the letters. Only these words, no other logo or symbol.'},
 'uss-view':{kind:'room',m:[6,3],game:1024,batch:5,view:true,name:'Savory Systems: view out the office windows',
  what:'What you see out of the office windows of a business-park plant in the flat farm country north-west of Indianapolis, eye height: the front parking lot with a few cars, a young tree or two in a mulch island, a two-lane road, flat cornfields to the horizon with a tree line, a big summer sky.'},
 bluesiding:{kind:'tile',m:[7,6.6],game:1024,batch:5,name:'Home: blue-gray siding (outside)',
  what:'The outside of Home, a two-storey part of the house: blue-gray horizontal lap siding, white trim, TWO white double-hung windows per floor (one in each bay) with white trim, no shutters. Seamless both ways (2 bays x 2 floors).'},
 ussmetal:{kind:'tile',m:[8,9.5],game:1024,batch:5,single:true,name:'Savory Systems: plant wall (outside)',
  what:'The outside of the food plant, straight on, one storey 9.5 m tall: white ribbed metal wall panels (vertical ribs) over the top 70%, a thin bright blue horizontal stripe, and a base of white split-face concrete block (about the bottom 2.5 m). No doors or windows (the game adds docks and the office). Seamless left-right; bottom edge = the ground, top edge = the roof line.'},
 warehouse:{kind:'tile',m:[12,11],game:1024,batch:5,single:true,name:'Business park warehouses (outside)',
  what:'A big distribution warehouse wall straight on, one storey 11 m tall: tan/beige tilt-up concrete panels about 6 m wide with thin vertical joints, a darker painted band near the top and a thin cap at the roof line, a little rain staining. No doors. Seamless left-right; bottom edge = the ground.'},
 glassBlue:{kind:'tile',m:[7,8],game:1024,batch:5,name:'Downtown Indy: blue glass tower',
  what:'Curtain-wall glass of a downtown Indianapolis office tower straight on: deep blue reflective glass with silver mullions, 2 bays wide and 2 floors tall, thin spandrel bands at each floor line, sky reflections. Seamless both ways.'},
 corn:{kind:'ground',m:[8,8],game:512,batch:5,name:'Cornfield from above',
  what:'A midsummer Indiana cornfield seen from straight above: dense green corn rows running up and down (north-south) about 76 cm apart, leaves overlapping, dark soil only in the gaps. Seamless both ways.'},
 beans:{kind:'ground',m:[8,8],game:512,batch:5,name:'Soybean field from above',
  what:'A soybean field seen from straight above: lower, rounder lighter-green plants in rows running up and down, more brown soil showing between the rows. Seamless both ways.'},
 gravel:{kind:'ground',m:[4,4],game:512,batch:5,name:'Gravel (drive island, farm lanes)',
  what:'Light gray-white crushed limestone gravel seen from straight above, mixed stone sizes, a few darker stones. Seamless both ways.'},

 // ---------------------------------------------------------------- batch 7: the owner's two Indianapolis apartments
 // (Dec 21, from his map/aerial screenshots + Street View; reference crops on Drive, no addresses). Each picture = ONE
 // BAY of a three-storey building, from the ground (bottom edge) to the roof line / eaves (top edge); the game stands the
 // bays side by side (brick bay, siding bay, brick bay, garage bays...) and adds the doors, garage doors, balconies and
 // roofs as 3D. Left edge must continue the right edge (a bay also repeats along the building's ends).
 solbrick:{kind:'front',m:[4.2,9.8],game:512,batch:7,name:'Solana: red-brick bay (entry tower)',
  what:'One narrow bay of a newer (2000s) three-storey apartment building at Solana at the Crossings, Indianapolis, straight on, from the ground to the flat roof line: running-bond medium red brick full height. Ground floor: a recessed open entry about 1.6 m wide and 2.6 m tall with a cream cast-stone surround, dark inside (the game puts a door in it). Second and third floor: one white-framed double-hung window each, cream cast-stone header and sill. A thin cream band at the very top. Nothing else.'},
 solsiding:{kind:'front',m:[7.4,9.8],game:1024,batch:7,name:'Solana: sage siding bay with windows',
  what:'One wide bay of the same Solana building, straight on, ground to roof line: the ground floor (bottom third) is red brick with two white-framed windows with cream headers; above a white trim band, the second and third floors are muted sage / gray-green horizontal vinyl lap siding with two white-framed double-hung windows per floor (white trim, no shutters). A white fascia band at the top.'},
 solsidingG:{kind:'front',m:[4,9.8],game:512,batch:7,name:'Solana: sage siding bay over a garage',
  what:'One narrow garage bay of the same Solana building, straight on, ground to roof line: the bottom third is plain red brick (NO door or window: the game puts a white garage door on it), a white trim band, then muted sage / gray-green lap siding with ONE white-framed double-hung window centred on each of the two upper floors, a white fascia at the top.'},
 lcbrick:{kind:'front',m:[4,9.3],game:512,batch:7,name:'Lake Clearwater: brick corner tower bay',
  what:'One narrow bay of a three-storey apartment building at Lake Clearwater, Indianapolis (on the White River), straight on, from the ground to the eaves: running-bond red brick full height (slightly orange-red with some darker bricks). Ground floor plain brick (the game adds a door). Second and third floor: one white-framed window each with white trim and a cream sill. A thin white frieze board at the very top under the eaves.'},
 lcsiding:{kind:'front',m:[10,9.3],game:1024,batch:7,name:'Lake Clearwater: gray siding bay over garages',
  what:'One wide bay of the same Lake Clearwater building, straight on, ground to eaves: the bottom third is red brick with NO openings (the game puts three tan garage doors on it), a white trim band, then the second and third floors in medium cool-gray horizontal vinyl lap siding with THREE white-framed double-hung windows per floor (white trim, no shutters), a white frieze board at the top under the eaves.'},
 lcgarage:{kind:'front',m:[20,3],game:512,batch:7,name:'Lake Clearwater: detached garage row',
  what:'The long side of a detached one-storey garage row in the parking lot of Lake Clearwater, straight on, ground to eaves (20 m wide, 3 m tall): medium cool-gray horizontal vinyl lap siding with white corner trim and a white fascia at the top. No doors (the game adds six tan garage doors). Seamless left-right.'},
 // ---------------------------------------------------------------- batch 6: clothes for the city people (tool slots)
 // `tool` slots are NOT loaded by the game: tools/city/import.py puts them in assets/originals/city/fabrics and
 // python3 -I tools/trun/build-chars.py --only citym,cityf --no-anims --tex 1024 paints them onto the outfits (by the
 // body's own UV islands, 50 cm of cloth per copy). `col` = the plain colour the template shows.
 'fabric-denim':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#3c5580',name:'Clothes: blue denim',
  what:'Close-up of mid-blue washed denim jeans fabric, straight on, the diagonal twill weave visible, slight fading and a few soft whiskers of lighter wear, no seams or pockets. Seamless both ways.'},
 'fabric-darkdenim':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#2a3044',name:'Clothes: dark denim',
  what:'Close-up of dark indigo / charcoal raw denim, straight on, fine diagonal twill, very little fading, no seams. Seamless both ways.'},
 'fabric-khaki':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#96825f',name:'Clothes: khaki chino',
  what:'Close-up of khaki/tan cotton chino twill (shorts and trousers), straight on, fine weave, a few soft creases, no seams. Seamless both ways.'},
 'fabric-fleece':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#b4b4b4',name:'Clothes: hoodie fleece (neutral)',
  what:'Close-up of soft cotton sweatshirt fleece in a NEUTRAL MID-LIGHT GRAY (the game tints it to each hoodie\'s colour), straight on, gentle knit texture and a few soft folds, no seams, no prints. Seamless both ways.'},
 'fabric-flannel':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#962222',name:'Clothes: red plaid flannel',
  what:'Close-up of a classic red-and-black buffalo / tartan plaid flannel shirt fabric with thin cream lines, straight on, brushed soft texture, the checks square to the edges and about 12 cm across, no seams or buttons. Seamless both ways.'},
 'fabric-jersey':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#ebe8e0',name:'Clothes: white tee jersey',
  what:'Close-up of an off-white cotton T-shirt jersey knit, straight on, fine knit texture and a few soft wrinkles, no seams, no print. Seamless both ways.'},
 'fabric-floral':{kind:'room',m:[.5,.5],game:512,batch:6,tool:true,col:'#2a2a30',name:'Clothes: floral skirt print',
  what:'Close-up of a black rayon skirt fabric with a small scattered floral print (pink and white flowers, green leaves, each flower 2-3 cm), straight on, slight drape, no seams. Seamless both ways.'},

 // ---------------------------------------------------------------- batch 8 (Dec 24, owner: "custom textures for all...
 // look like real life"): every texture the city still painted in code, OTR / West End / East End / Chicago / Gary.
 // Same rules as above: tile = 2 window bays x 2 floors, seamless both ways, bottom edge = a floor line.
 chili:{kind:'tile',m:[9,9],game:512,batch:8,name:'Chili parlor / diner wall',
  what:'Upper wall of a small mid-century Cincinnati chili parlor or diner building: cream glazed brick with a band of red glazed tile, two aluminium-framed windows across, two floors. Generic, no names or signs.'},
 otr1:{kind:'tile',m:[7,7.4],game:1024,batch:8,name:'Over-the-Rhine Italianate (red brick)',
  what:'Repeating upper-floor wall of an 1870s Over-the-Rhine Italianate tenement on Vine or Main St, Cincinnati: soft red brick, tall narrow two-over-two windows with ornate cast-iron or pressed-metal hood moulds painted cream, stone sills, two windows across, two floors.'},
 otr2:{kind:'tile',m:[7,7.4],game:1024,batch:8,name:'Over-the-Rhine Italianate (painted)',
  what:'Same Over-the-Rhine tenement wall as "otr1" but the brick is painted a historic colour (deep forest green or teal) with cream window hoods and black shutters, two windows across, two floors.'},
 otr3:{kind:'tile',m:[7,7.4],game:1024,batch:8,name:'Over-the-Rhine Italianate (rehab)',
  what:'Over-the-Rhine tenement wall freshly rehabbed: cleaned orange-red brick, new black-framed windows, limestone lintels with incised lines, two windows across, two floors.'},
 otr4:{kind:'tile',m:[7,7.4],game:1024,batch:8,name:'Over-the-Rhine Italianate (worn)',
  what:'Over-the-Rhine tenement wall not yet rehabbed: weathered dark brick with mortar loss, paint ghosts, one window boarded with old plywood, the other a dusty two-over-two sash, rusty fire-escape bolts, two windows across, two floors.'},
 mhbrick:{kind:'tile',m:[8,8],game:1024,batch:8,name:'Music Hall red brick',
  what:'Wall of Cincinnati Music Hall (1878, High Victorian Gothic): deep red brick with bands of buff and black brick, a tall pointed-arch window with stone tracery and a smaller pointed window beside it, stone string course at the bottom edge. Two bays across, two floors.'},
 utstone:{kind:'tile',m:[9,8],game:1024,batch:8,name:'Union Terminal limestone',
  what:'Wall of Cincinnati Union Terminal (1933 Art Deco): smooth pale Indiana limestone in large ashlar blocks, fine joints, a vertical fluted Deco pilaster at each edge, no windows (or one tall slot window in the middle). Two bays across, two floors.'},
 findlay:{kind:'tile',m:[6,6],game:1024,batch:8,name:'Findlay Market hall',
  what:'Wall of Findlay Market\'s 1855 market house in Over-the-Rhine: painted cast-iron columns and panels in cream and dark green, a row of glass clerestory windows above, iron trusses showing. Two bays across, two floors.'},
 cbrick:{kind:'tile',m:[7,6.8],game:1024,batch:8,name:'Chicago common brick',
  what:'Repeating wall of a Chicago two- or three-flat / walk-up: tan-yellow Chicago common brick, limestone sills and lintels, one-over-one windows, two windows across, two floors.'},
 cbrick2:{kind:'tile',m:[7,6.8],game:1024,batch:8,name:'Chicago red-face brick',
  what:'Like "cbrick" but dark red face brick with a band of limestone at the floor line, two windows across, two floors.'},
 painted1:{kind:'tile',m:[6.4,7.2],game:1024,batch:8,name:'Columbia-Tusculum painted lady (lilac)',
  what:'Wall of a Victorian "painted lady" frame house in Columbia-Tusculum, Cincinnati\'s oldest neighbourhood: horizontal clapboard painted lilac with cream and plum trim, fish-scale shingle band, tall narrow windows with ornate trim, two windows across, two floors.'},
 painted2:{kind:'tile',m:[6.4,7.2],game:1024,batch:8,name:'Columbia-Tusculum painted lady (teal)',
  what:'As "painted1" but clapboard painted teal with mustard and cream trim, decorative brackets.'},
 painted3:{kind:'tile',m:[6.4,7.2],game:1024,batch:8,name:'Columbia-Tusculum painted lady (rose)',
  what:'As "painted1" but clapboard painted dusty rose with sage green and white trim.'},
 painted4:{kind:'tile',m:[6.4,7.2],game:1024,batch:8,name:'Columbia-Tusculum painted lady (yellow)',
  what:'As "painted1" but clapboard painted butter yellow with white and forest green trim.'},
 blackglass:{kind:'tile',m:[6,8],game:1024,batch:8,name:'Chicago black glass tower',
  what:'Curtain wall of a Mies-style Chicago tower (like Willis Tower / the Federal Center): black anodized steel mullions and dark bronze-tinted glass, tall I-beam mullions, two bays across, two floors, faint reflections of the sky.'},
 chiglass:{kind:'tile',m:[7,8],game:1024,batch:8,name:'Chicago blue-green glass tower',
  what:'Curtain wall of a newer Chicago river-front tower: blue-green reflective glass in large panels with thin silver mullions, two bays across, two floors, a soft reflection of clouds.'},
 aon:{kind:'tile',m:[6,8],game:1024,batch:8,name:'Aon Center white stone',
  what:'Wall of the Aon Center, Chicago: white granite-clad vertical chevron piers with narrow dark glass slots between them, very vertical, two bays across, two floors.'},
 terracotta:{kind:'tile',m:[6,7.4],game:1024,batch:8,name:'Chicago white terracotta',
  what:'Wall of a 1920s Chicago Loop office building: glazed white/cream terracotta with ornate relief bands and a pair of Chicago windows (wide fixed pane, narrow sashes each side), two bays across, two floors.'},
 limestone:{kind:'tile',m:[8,8],game:1024,batch:8,name:'Chicago Loop limestone',
  what:'Wall of a classical Chicago Loop building (Art Institute / Board of Trade era): grey-buff Bedford limestone ashlar, tall windows with carved surrounds, two bays across, two floors.'},
 brownstone:{kind:'tile',m:[6,8.25],game:1024,batch:8,name:'Gold Coast brownstone',
  what:'Front wall of a Chicago Gold Coast brownstone row house: chocolate-brown sandstone, tall windows with carved lintels and a bay window feel, black iron details, two windows across, two floors.'},
 garybrick:{kind:'tile',m:[8,7.4],game:1024,batch:8,name:'Gary, Indiana: abandoned brick',
  what:'Upper wall of an abandoned 1920s commercial building on Broadway in Gary, Indiana: faded red brick with soot streaks, windows broken or boarded with grey plywood, a tree sapling in a crack, two windows across, two floors.'},
 garystore:{kind:'band',m:[8,4.6],game:1024,batch:8,name:'Gary: boarded storefront',
  what:'Ground floor of an abandoned Gary storefront: plywood over the display windows with faded paint and no readable graffiti words, a rusted steel roll-down door, broken tile at the base. Bottom edge = sidewalk.'},
 garysiding:{kind:'tile',m:[8,5.5],game:1024,batch:8,name:'Gary: worn frame house',
  what:'Wall of an old frame house in Gary, Indiana: grey-white vinyl or asbestos siding, a few panels missing, one window boarded, a sagging gutter, two windows across, one floor tall copy.'},
 burnt:{kind:'tile',m:[8,5.5],game:1024,batch:8,name:'Burnt-out house',
  what:'Wall of a fire-damaged abandoned house: charred black siding, soot above the window openings, empty window holes, two windows across, one floor tall copy.'},
 garystone:{kind:'tile',m:[8,8],game:1024,batch:8,name:'Gary: stone civic building',
  what:'Wall of an abandoned Neoclassical civic building in Gary (like City Methodist Church or the old Union Station): grey limestone stained with water streaks, tall arched windows with the glass gone, two bays across, two floors.'},
 garyunion:{kind:'front',m:[8,13],game:1024,batch:8,name:'Gary Union Station (ruin)',
  what:'One bay of Gary\'s abandoned 1910 Union Station: grey concrete made to look like stone, a tall arched window two storeys high with the glass gone and dark inside, cornice cracks, water stains. Ground (bottom) to roof line (top).'},
 j5:{kind:'front',m:[8,3.4],game:1024,batch:8,name:'Jackson 5 family home, Gary',
  what:'The front of the small house in Gary, Indiana where the Jackson family grew up (a well-known landmark on Jackson St): one storey, white horizontal clapboard siding, one window with white trim on the left, a plain brown wooden front door on the right, a tiny stoop light. Bottom edge = the ground, top edge = the eaves. No house number, no plaques with words.'},
 rust:{kind:'tile',m:[8,8],game:1024,batch:8,name:'Steel mill: rusted corrugated steel',
  what:'Wall of a Gary Works steel-mill shed: rusted corrugated steel panels in orange-brown and grey, streaks, a few patched sheets, no windows. Seamless both ways.'},
 sand:{kind:'ground',m:[6,6],game:512,batch:8,name:'Lake Michigan beach sand',
  what:'Lake Michigan beach sand seen straight down: pale tan, fine, a few footprints smoothed out, tiny pebbles. Seamless both ways.'},
 ivy:{kind:'tile',m:[4,4],game:512,batch:8,name:'Ivy wall (Wrigley)',
  what:'Dense Boston ivy covering a brick wall, as on the outfield wall of Wrigley Field: overlapping green leaves, a little brick showing through in places. Seamless both ways.'},
 weeds:{kind:'ground',m:[6,6],game:512,batch:8,name:'Vacant lot weeds',
  what:'Overgrown vacant lot seen straight down: patchy tall weeds and grass, bare dirt, a few broken bricks and gravel, no rubbish with words. Seamless both ways.'},
 dirt:{kind:'ground',m:[8,8],game:512,batch:8,name:'Dirt / gravel lot',
  what:'Packed dirt and gravel lot seen straight down: brown-grey, tyre ruts softened, small stones. Seamless both ways.'},
 pool:{kind:'ground',m:[6,6],game:512,batch:8,name:'Swimming pool water',
  what:'Clear blue swimming pool water seen straight down over white plaster: caustic light ripples, very even, no people. Seamless both ways.'},
 plank:{kind:'ground',m:[3,3],game:512,batch:8,name:'Wooden boardwalk / deck planks',
  what:'Weathered wooden deck planks seen straight down (Purple People Bridge walk, piers, docks): grey-brown boards running top to bottom, gaps between boards, nail heads. Exactly 10 boards across. Seamless both ways.'},

 // shop rooms (every store you walk into shares these): floors, walls and the street outside the windows
 'shop-tile':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: vinyl floor tile',
  what:'Shop floor seen straight down: off-white commercial vinyl composition tiles, 4 x 4 tiles across this picture, faint grey speckle, scuffs near where people walk. Seamless both ways.'},
 'shop-checker':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: black & white checker floor',
  what:'Black and white checkerboard floor tiles seen straight down (diner / barber / record shop), 4 x 4 squares across this picture, glossy, slightly worn. Seamless both ways.'},
 'shop-wallW':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: plain painted wall',
  what:'Plain painted drywall in warm white, eggshell finish, very subtle roller texture, a couple of faint scuffs. Seamless both ways.'},
 'shop-wallD':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: diner wall (cream + red stripe)',
  what:'Diner wall: cream upper wall with a red stripe and a white subway-tile wainscot below it, straight on. The stripe and the tile line run across the picture at the same height on both edges. Seamless both ways.'},
 'shop-brick':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: exposed brick wall',
  what:'Exposed old red brick interior wall of an Over-the-Rhine shop or bar, straight on, running bond, dark mortar, a few paint traces. Seamless both ways.'},
 'shop-tin':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: pressed-tin ceiling',
  what:'Pressed-tin ceiling seen straight up: square embossed panels with a floral medallion each, painted antique cream with some age, 4 x 4 panels across this picture. Seamless both ways.'},
 'shop-panel':{kind:'room',m:[2,2],game:512,batch:8,name:'Shop: wood panel wall',
  what:'Dark wooden plank wall panelling (pawn shop / bar), vertical boards, straight on, 10 boards across this picture, varnish worn. Seamless both ways.'},
 'shop-guns':{kind:'room',m:[2,1],game:512,batch:8,name:'Gun shop: pegboard wall',
  what:'Brown pegboard wall behind a gun store counter, straight on, regular holes, a few empty metal hooks. NO guns or logos in the picture (the game hangs its own). Seamless both ways.'},
 'shop-view':{kind:'room',m:[8,4],game:1024,batch:8,name:'Shop: street outside the windows',
  what:'The view out of a downtown Cincinnati shop window at street level: across a two-lane street to a row of brick storefronts with awnings, a parked car or two, a tree, soft daylight, slightly out of focus. No readable signs. One picture (not tiled).'},
 // ---------------------------------------------------------------- batch 9: car interiors (mw/carInside.js; Dec 26)
 // every car's inside is built from boxes: these cover them. Seamless both ways unless it says otherwise; no logos, no text.
 'car-seat':{kind:'room',col:[42,42,44],m:[.5,.5],game:512,batch:9,name:'Car seat: cloth',
  what:'Close-up of a car seat\'s woven cloth upholstery, straight on, dark charcoal grey with a fine tweed weave and faint stitched seams running top to bottom every 12 cm. Even soft light, no shadows. Seamless both ways.'},
 'car-seat-leather':{kind:'room',col:[40,30,24],m:[.5,.5],game:512,batch:9,name:'Car seat: leather',
  what:'Close-up of a car seat\'s leather, straight on, dark brown/black with fine grain, perforated centre panel strip and neat double stitching. Even soft light, no shadows, slight sheen. Seamless both ways.'},
 'car-dash':{kind:'room',col:[18,18,20],m:[1,.5],game:512,batch:9,name:'Car dashboard top',
  what:'The top surface of a modern car dashboard seen from straight above: soft-touch black plastic with a fine leather-like grain, a thin silver trim line across the middle, two air vent slots. Even light. Seamless left to right.'},
 'car-carpet':{kind:'room',col:[24,24,26],m:[.6,.6],game:512,batch:9,name:'Car floor carpet',
  what:'Car floor carpet from straight above: short black/dark grey loop pile, a little worn, a few specks. Even light. Seamless both ways.'},
 'car-headliner':{kind:'room',col:[150,145,138],m:[.6,.6],game:512,batch:9,name:'Car roof lining (headliner)',
  what:'The fabric roof lining of a car seen from below: light warm grey brushed felt, very fine texture, no seams. Even light. Seamless both ways.'},
 'car-doorcard':{kind:'room',col:[38,38,40],m:[1,.6],game:512,batch:9,name:'Car door: inside panel',
  what:'The inside panel of a car\'s front door, straight on, one picture (not tiled): black plastic with a grey cloth insert in the middle, an armrest along the lower middle, a chrome door handle at the front (left), a speaker grille low at the front, window switches on the armrest. Even light.'},
};
// template / delivery size: 1024 wide, height from the real proportions (rounded to 16 px)
for(const d of Object.values(SLOTS))d.px=[1024,Math.round(1024*d.m[1]/d.m[0]/16)*16];
const SLOT_IDS=Object.keys(SLOTS);
let USER={};try{USER=require("src/data/userPortraits.js").USER_PORTRAITS||{};}catch{}
const has=slot=>!!USER['city:'+slot];
// Load every city picture that is in the build (waits at most `ms`) and resample each ONCE to its game size.
// Returns {slot: canvas}. `pic(key)` = the engine's loader (key -> Image or null).
// one picture straight to its game size without the browser keeping the full-size one (it holds hundreds of MB of those);
// null = this browser can't, or no such picture
async function small(key,max,k=1){const u=USER[key];if(!u||typeof createImageBitmap!=='function')return null;try{const b=new Blob([await require("src/data/userPortraits.js").assetBytes(u)]),full=await createImageBitmap(b);
  const W=full.width,H=full.height,w=Math.round(Math.min(W,max*k)),h=Math.round(w*H/W);let bm=full;if(w<W){bm=await createImageBitmap(full,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});full.close();if(bm.width!==w){bm.close();return null;}}
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bm,0,0);bm.close();return c;}catch{return null;}}
async function loadCityArt(pic,ms=8000,light=false){
 const out={};const ids=SLOT_IDS.filter(k=>has(k)&&!SLOTS[k].tool);if(!ids.length||typeof document==='undefined')return out;
 const low=light||typeof navigator!=='undefined'&&navigator.deviceMemory&&navigator.deviceMemory<=3;
 // four at a time, each full-size picture let go once it is resampled (all at once = 350 MB of open pictures)
 const queue=ids.slice(),work=Promise.all([0,1,2,3].map(async()=>{for(let id;id=queue.shift();){const sm=await small('city:'+id,SLOTS[id].game,low?.5:1);if(sm){out[id]=sm;continue;}const im=await pic('city:'+id);if(!im)continue;const d=SLOTS[id];
  let w=Math.min(im.naturalWidth||im.width,d.game*(low?.5:1)),h=Math.round(w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width));
  out[id]=resample(im,Math.round(w),h);try{im.src='';}catch{}}}));
 await Promise.race([work,new Promise(r=>setTimeout(r,ms))]);return out;}
function resample(img,tw,th){let src=img,w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 while(w/2>=tw){const c=document.createElement('canvas');c.width=Math.round(w/2);c.height=Math.round(h/2);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);src=c;w=c.width;h=c.height;}
 const c=document.createElement('canvas');c.width=tw;c.height=th;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,tw,th);return c;}
Object.assign(exports,{SLOTS,SLOT_IDS,has,loadCityArt,small});
