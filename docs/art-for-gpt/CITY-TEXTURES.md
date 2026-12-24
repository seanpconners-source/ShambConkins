# City game: building, street and shop textures (paste this to GPT)

**Owner:** open ChatGPT, attach this file + `city-templates/PROMPTS.md` + the template PNGs and reference JPGs of the batch you
want (folder `docs/art-for-gpt/city-templates/`), and say *"Make city textures batch 1, one at a time, in order"*. A few
in-game screenshots (`city-templates/ingame-*.jpg`) show GPT where each texture ends up.

## What this game is
Our own open-world driving game (working title, a GTA-style city) on two phones: a condensed **Cincinnati, Ohio** downtown, the
**Ohio River**, and the Kentucky river towns across it (**Covington, Newport, Bellevue, Dayton KY**). Buildings are simple 3D
boxes; every wall, road and floor gets a flat picture wrapped onto it. **Those pictures are what you make.** Good textures are
most of how this game looks: the goal is a polished, modern, believable city at street level (think the look of a current
open-world game, slightly stylised, never cartoon).

## How every texture is used (read before painting)
- It is a **flat, straight-on picture** of a surface: a building front photographed square from across the street with a
  long lens, or the ground photographed from straight above. **No perspective, no vanishing lines, no lens bulge, no tilt.**
- **Even, soft daylight**, no hard sun shadows, no cast shadows from things that are not in the picture (trees, people,
  other buildings). The game adds its own light. But DO paint soft depth into the surface itself: a soft dark edge inside
  every window recess and under sills, hoods and ledges, darker grime at the bottom of walls. The 3D wall is flat, so this
  painted depth is what makes it look real.
- **Nothing in front of the surface**: no people, cars, poles, trees, wires, signs sticking out, sky, ground or roof
  edge. The picture is ONLY the wall (or ground) from edge to edge.
- **No text, no logos, no brand names, no watermark.** Sign bands stay plain (the game adds the shop names in 3D).
- **Exact size** (each template is the size; it is 1024 px wide and its height follows the real proportions in metres).
  If you can only make another size, keep the template's SHAPE; Claude resizes.
- **Remove every pink guide** from the template. The faint picture under the guides is the game's current painted texture:
  keep its layout (where the windows, doors, floors and bands are), make it look real and beautiful.
- PNG, no transparency, named `<slot>.png` (the slot is the first word in the template's name, e.g. `srupper.png`).

### The kinds
| Kind | Rule |
|---|---|
| **tile** (repeating wall) | One picture = **2 windows across x 2 floors tall**. It repeats in both directions all over the building, so the **left edge must continue seamlessly into the right edge and the top into the bottom** (same brick rows, same mortar lines, a window never cut by the edge). The **bottom edge is a floor line**. Keep it fairly even: anything very distinctive (one broken window, a big stain) shows up as an obvious pattern. |
| **front** (one whole building front) | Stretched across one real building's front **once**, from where it meets the shop front below (or the ground) up to the roof line. It does not repeat: one-of-a-kind details are welcome. No cornice and no storefront in it unless the prompt asks (the game builds those). |
| **band** (ground-floor shop front, 4.6 m tall) | Bottom edge = the sidewalk. The top 13% is the **sign band: keep it plain** (no words). `shop` and `garage` repeat left to right (seamless sideways); the others are one front each. |
| **strip** (kitchen cabinets, backsplash) | Repeats **left to right only** (seamless sideways). The template says what the top and bottom edges touch (the floor, the countertop, the wall cabinets). |
| **ground / room** | Seen from straight above (ground) or straight on (inside walls/floor/ceiling); seamless in both directions, the template's grid is 1 m. North is up. |

## Batches
1. **Bellevue + Slow Ride + Mom & Dad's + the ground** (these are real places from the owner's life, and every street uses the ground): `srupper`, `srfront`, `pinkbrick`, `pinkfront`, `slate`, `slatefront`, `whitewall`, `bellevue`, `bellevue2`, `townhome`, `house`, `asphalt`, `walk`, `grass`, `roof`, `water`.
2. **Downtown Cincinnati walls**: `brick`, `brickTan`, `ky`, `stone`, `concrete`, `deco`, `glass`, `glassGreen`, `hall`, `cac`, `cacDark`, `plaza`, `shop`, `garage`.
3. **Inside Slow Ride Vintage**: `room-floor`, `room-wall`, `room-ceil`, `room-street`.
4. **Inside Mom & Dad's** (the owner's parents' townhome, main floor): `home-floor`, `home-wall`, `home-accent`, `home-ceil`,
   `home-carpet`, `home-cabinet`, `home-upper`, `home-granite`, `home-backsplash`, `home-door`, `home-fireplace`, `home-view`.
   **Match the listing photos** in Drive *City Textures — Kit / Batch 4 — Inside Mom & Dad's / listing photos* (see below).
5. **The rest of Mom & Dad's, Home, Unlimited Savory Systems and the drive to Indianapolis**: Mom & Dad's upstairs, basement,
   garage and deck (`md-carpet`, `md-tile`, `md-lvp`, `md-concrete`, `md-garagefloor`, `md-drywall`, `md-deck`,
   `md-siding`, `siding`); Home = the owner's own house north of Indianapolis (`ih-wood`, `ih-wall`, `ih-darkwood`,
   `ih-carpet`, `ih-stone`, `ih-view`, outside `bluesiding`); Unlimited Savory Systems = the owner's workplace, a food plant
   with offices (`uss-carpet`, `uss-wall`, `uss-ceil`, `uss-lvt`, `uss-concrete`, `uss-panel`, `uss-roofdeck`, `uss-logo`,
   `uss-view`, outside `ussmetal`); the drive (`warehouse`, `glassBlue`, `corn`, `beans`, `gravel`). See *Batch 5* below.
6. **Clothes for the city people**: seven cloth close-ups (`fabric-denim`, `fabric-darkdenim`, `fabric-khaki`,
   `fabric-fleece`, `fabric-flannel`, `fabric-jersey`, `fabric-floral`), 50 cm of cloth per picture, seamless both ways.
   The game wraps them round every pedestrian's jeans, shirts, hoodies and skirts (fleece is tinted per hoodie, so keep it
   neutral gray).

The prompt for each one (size, metres, what it shows) is in **`city-templates/PROMPTS.md`**, made from the game's own slot list
so it is always current. Each slot has `<slot>-template.png` (guides) and `<slot>-reference.jpg` (the game's current texture).

## Real places, real looks
- The Bellevue/Newport buildings are 1870s-1900s **Italianate** brick commercial rows (tall narrow windows, arched or flat
  hood moulds, bracketed cornices, cast-iron and wood storefronts). Slow Ride Vintage is a real vintage clothing shop on
  Fairfield Ave in Bellevue KY; the owner's friends run it. Make it look like a loved, slightly worn small-town main street.
- The riverside townhomes are a 2000s row with green and tan vinyl siding and white trim.
- Downtown Cincinnati: Over-the-Rhine brick, 1920s limestone, Art Deco Carew Tower, glass towers.
- These are **textures of real kinds of buildings**, not copies of photos. No real business names or logos.

## Inside Mom & Dad's: what the real house looks like (batch 4)
The owner shared the house's real-estate listing photos; they are in the kit folder on Drive (**reference only**: paint
textures that match them, never paste the photos in). The photos have been **flipped left to right** so they show the
house the way the owner's parents' unit really is (the listing was the mirror-image unit). What they show:
- **Floors**: honey-orange natural red-oak **strip** hardwood (narrow ~6 cm strips) through the whole main floor;
  beige-greige carpet on the stairs.
- **Walls**: light warm gray paint everywhere, white baseboards and trim, white six-panel doors with brushed-nickel levers.
- **Fireplace wall**: the end wall of the living room is painted **deep navy**; a white mantel surround with a black
  glass-front gas insert; a TV mount above.
- **Kitchen**: **espresso / dark-chocolate Shaker cabinets** (base and upper), brushed-nickel bar pulls, **speckled
  tan/brown/black granite** counters, **white subway tile backsplash with one band of gray glass mosaic**, all-stainless
  appliances (gas range, over-the-range microwave, French-door fridge, dishwasher), a big island with a breakfast-bar
  overhang.
- **Out back**: white vinyl sliders and a big picture window onto a deck with a white railing, the grassy slope and the
  Ohio River beyond; wide sky.
- Ceilings: flat white; recessed cans, a ceiling fan in the living room, glass mini-pendants over the island.
- **More photos (Dec 21)**: three photos of the same model of unit, already the RIGHT way round (do not flip them):
  `ref-kitchen-straight-on`, `ref-kitchen-column-living-river`, `ref-dining-to-sliders-and-fireplace`. They show the
  espresso Shaker cabinets with a white soffit over the kitchen, a stainless fridge at the end of the cabinet run, light
  speckled granite, a light tile backsplash, two glass teardrop pendants over the island, the square white column with
  its ceiling beam between the kitchen and the living room, honey-brown hardwood, warm light-gray walls, white trim, and
  sliders + windows out back with vertical blinds and a white deck railing. Furniture and decor in them belong to another
  family: textures only (floor, walls, cabinets, granite, backsplash, view), no furniture.

## Batch 5: Home and Unlimited Savory Systems (the owner's house and work)
Reference photos are in Drive *City Textures — Kit / Batch 5 — references* (Street View crops with the address cut off:
never write an address into a picture). Use them for colours and materials only; the textures are not copies of photos.
- **Home (outside)**: a two-storey part in **blue-gray lap siding with white trim and white windows**, a one-storey wing with
  a white-railed deck, a covered porch with white square columns, a detached two-car garage, a circle drive with a gravel
  island, big mature trees all round.
- **Home (inside)**: guesses from the floor plan (no inside photos yet): honey oak floors, warm light neutral walls, a big
  stacked-stone fireplace, dark wood kitchen, a pool in the back yard. Keep them believable and lived-in.
- **Unlimited Savory Systems (outside)**: a long **white ribbed-metal building with a thin bright blue stripe above a white
  split-face block base**, loading docks, a dust collector, a dark monument sign. Inside: plain modern offices (carpet
  tiles, drop ceilings, gray walls) and a clean food-plant floor (sealed gray concrete, white liner panels, white roof deck
  with bar joists).
- `uss-logo` is the one picture **with words**: only "unlimited SAVORY SYSTEMS", no other logo or symbol.
- **The drive**: flat Indiana farm country (corn and soybean fields), business-park warehouses, downtown Indy's blue glass.

## Batch 7: Solana and Lake Clearwater (the owner's last and current Indianapolis apartments)
Reference crops are in Drive *City Textures — Kit / Batch 7* (Street View + aerial, the phone's address bar cut off; never
write an address or unit number into a picture). Each slot is **one bay** of a three-storey building, ground (bottom edge)
to roof line (top edge); the game stands the bays side by side and adds doors, garage doors, balconies and roofs in 3D.
- **Solana at the Crossings** (`solbrick`, `solsiding`, `solsidingG`): newer flat-roofed three-storey rows. **Medium red
  running-bond brick bays** with recessed entries and cream cast-stone headers/sills alternate with **muted sage / gray-green
  lap-siding bays** over a **red-brick ground floor**; white-framed double-hung windows, white trim bands, white garage doors
  (3D). Woods behind with white-railed balconies.
- **Lake Clearwater** (`lcbrick`, `lcsiding`, `lcgarage`): three-storey buildings on the White River with a **red-brick ground
  floor** (tuck-under garages with tan doors, 3D) and **brick corner towers**, **cool medium-gray lap siding** on the two
  upper floors, white windows and trim, brown shingle roofs full of cross gables (3D); detached gray garage rows in the lot.

## Batch 8: everything else the city still paints in code (Dec 24)
The owner wants every surface to be a real picture. Batch 8 = 43 slots: Over-the-Rhine tenements (`otr1`-`otr4`), Music Hall
(`mhbrick`), Union Terminal (`utstone`), Findlay Market (`findlay`), the chili parlors (`chili`), Columbia-Tusculum's painted
ladies (`painted1`-`painted4`), Chicago (`cbrick`, `cbrick2`, `blackglass`, `chiglass`, `aon`, `terracotta`, `limestone`,
`brownstone`, `ivy`, `sand`), Gary (`garybrick`, `garystore`, `garysiding`, `burnt`, `garystone`, `garyunion`, `j5` = the
Jackson family's house, `rust` = the steel mill), ground (`dirt`, `weeds`, `pool`, `plank`) and the shop rooms every store
shares (`shop-*`). Same rules as above. Do the Cincinnati ones first (`otr*`, `mhbrick`, `utstone`, `findlay`, `painted*`), then
Chicago, then Gary.

Car paint and radio logos have their own kits: `docs/art-for-gpt/city-cars/` and `docs/art-for-gpt/radio-logos/`.

## Hand back
Upload to Drive **ShambConkins Art / City Textures — Batch N** and add an `UPLOADS-GPT-<date-time>.md` note to Art Tally
(one line per file), or the owner puts them in **`art-inbox/city/`** on GitHub. Then tell Claude **"import the city textures"**.

## For Claude: importing
`python3 -I tools/city/import.py art-inbox/city` (or the downloaded files): checks the shape (refuses >8% off unless `--crop` /
`--stretch`), resizes to the slot size, measures the seams of repeating slots (`SEAM` = it will show; `--fixseam` cross-fades
the edges, fine for ground and plaster, can ghost windows on facades: better ask again), writes lossless
`assets/city/<slot>.webp` + the original to `assets/originals/city/`, and a 2x2 tiled preview to
`local-test-reports/city-import/`. Look at every preview, build, `node tests/midwest-places.mjs` (prints which city textures
loaded) and look at the screenshots. Fabric slots (`tool`, batch 6) go to `assets/originals/city/fabrics/` (not shipped); then
`python3 -I tools/trun/build-chars.py --only citym,cityf --no-anims --tex 1024` repaints the outfit atlases
`assets/trun/city{m,f}-skin.webp` + `-skin-1..5.webp` with them (check people in play; `git checkout` the `.skm.gz` files, only the gzip
time changes). Templates are remade with `node tools/city-templates.mjs` (also rewrites PROMPTS.md;
`--standin <dir>` writes the templates as stand-ins to check the mapping in a private build).
