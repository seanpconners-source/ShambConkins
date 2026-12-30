# Mega Mylo: Loki's armour (kit 18, Dec 30)

Mylo finds the armour of Loki, the old leader of his pack, piece by piece: boots, arms, chest, helmet, back. After every piece he LOOKS different in the game. So his finished sprite sheets are painted again, once for each look. Everything else in the game is finished and stays as it is.

**Sean wants exactly the same dog in every sheet.** That is the whole job. Not a nicer one, not another one: the Mylo of the finished sheets, in other armour.

## STEP 1: ONE picture first, then stop and show Sean

**`mylo-looks`** (1536 x 1024, transparent; 8 cells of 384 x 512, 4 in a row)
The design picture. Eight times the same Mylo, standing calmly like the first cell of `refs/hero-p1-NOW.png`, facing RIGHT, same height, feet on the same line (y 470 of every cell), crisp big pixels (6 x 6 for one art pixel). In this order:
1. **plain**: his blue suit as now, plus the BLUE HELMET of his talking pictures (`refs/talk-mylo-NOW.png`): deep blue, light blue ridge over the middle, a red stone on the brow, a round light grey ear piece with a red lamp. His own long shaggy ears hang out of it, his face is free. (He is the only one of the three dogs without a helmet in the sprites; see `refs/hero-p2-NOW.png` for how KC wears hers.)
2. **boots**: the same, with Loki's boots: bright white shin plates with a thin gold edge, blue feet, a small white fin at the heel.
3. **+ arms**: white forearm plates with gold rings; the arm cannon white with a gold ring round its mouth.
4. **+ chest**: white plates over shoulders and chest, gold edge round the red stone in the middle.
5. **+ helmet**: Loki's helmet instead of the plain blue one: still blue at the sides, a white crest over the middle with gold edges, two SHORT golden horns lying back (small brothers of the horns in `refs/hero-loki-NOW.png`), red stone, white and gold ear piece.
6. **+ back**: a flat pack behind the shoulders with two short upright white fins, gold tips, one small red light. This is the finished hero: blue, white and gold.
7. picture 1 seen from BEHIND.
8. picture 6 seen from BEHIND.

The suit stays BLUE: white and gold are accents, like the armour upgrades in the big 16-bit action games. Our own design, never a copy of one of theirs. Each step keeps everything of the step before.

**Then stop. Sean looks at it. Only when he says yes, go on.** From then on this picture is the law for every sheet.

## STEP 2: the sheets, one at a time

For every sheet: open the finished sheet from `refs/` + `mylo-looks` next to it. Paint the SAME sheet again: same size, same cells, same poses in the same order, same place and same size of the dog in every cell, same light. Only the armour is another. The easiest way to keep him the same: paint one row at a time, look at row 1 before you begin row 2, and lay the new sheet over the old one at the end: outline, eyes, muzzle and tail have to sit on the same spot.

| order | file | size | what |
|---|---|---|---|
| 1 | **`hero-p1`** | 1152 x 960 | `refs/hero-p1-NOW.png` with look 1 (the blue helmet on in all 26 poses; from behind in the climbing ones) |
| 2 | **`hero-p1-a1`** | 1152 x 960 | the same 26 poses, look 2 |
| 3 | **`hero-p1-a2`** | 1152 x 960 | look 3 |
| 4 | **`hero-p1-a3`** | 1152 x 960 | look 4 |
| 5 | **`hero-p1-a4`** | 1152 x 960 | look 5 |
| 6 | **`hero-p1-a5`** | 1152 x 960 | look 6 |
| 7 | **`dog-p1`** and **`dog-p1-a1`** to **`dog-p1-a5`** | 1152 x 192 each | `refs/dog-p1-NOW.png`, once in each of the six looks |
| 8 | **`hero-pull-a1`** | 1024 x 512 | `refs/hero-pull-NOW.png` with look 2 (boots). Helmet on. |
| 9 | **`hero-rise`** | 768 x 576 | NEW, see below |
| 10 | **`armour-bits`** | 960 x 384 | NEW, see below |
| 11 | **`plate`** | 768 x 512 | NEW, see below |
| 12 | **`talk-mylo-a4`** | 1280 x 320 | `refs/talk-mylo-NOW.png` with Loki's helmet and the white and gold chest plate: same dog, same four faces, same place |

**Show Sean number 1 and number 6 before you paint the rest.**

**`hero-rise`** (12 cells of 192 x 192, 4 in a row): MYLO LIFTED BY THE LIGHT in Loki's old pod. He floats, facing RIGHT, legs hanging loose with the toes down, arms a little away from his body, paws open, head back, eyes closed, ears and tail lifted by the light, a warm golden shine on him from ABOVE. Same dog and same size as in `hero-p1`. Two frames for each of the six looks, the second a tiny bit further (chest out, ears higher). Order: look 1 a, 1 b, look 2 a, 2 b, and so on to look 6 b.

**`armour-bits`** (10 cells of 192 x 192, 5 in a row): THE LOOSE PIECES, exactly those of `mylo-looks`, each alone in the middle of its cell, NO dog, the same size as on him in `hero-p1` (a boot is about 34 pixels wide). Order: left boot, right boot, left forearm plate, white cannon arm, left half of the chest plate with the shoulder, right half; then left half of the helmet with its horn, right half, left half of the back pack with its fin, right half.

**`plate`** (6 cells of 256 x 256, 3 in a row): THE SHIELD OF THE CHEST PLATE, a round shell of thin pale blue light round the hero (leave him out: the middle stays empty and see-through), 210 pixels across, made of six-sided plates of light that show only near the rim. Order: calm 1 and 2 (hardly there), hit: it flares up white, it cracks, splinters of light fly outward, it closes again from both sides. No dark outline, soft see-through light.

## Mylo, so that he stays himself
His photos are in kit 13 (`refs/MYLO-LABELS.jpg`). BLACK, never brown. Long shaggy ears, folded over, about as long as his face. A soft thin grey-white line up the forehead, round TAN dots over the eyes, tan cheeks, a clean WHITE muzzle with one or two black freckles. Long bushy tail, black, pale at the end.

## Rules
- PNG of exactly the size given, really transparent background, no guide lines, no words.
- Crisp big square pixels (3 x 3 for one art pixel in the sheets, as now), dark outline, light from the upper left. No blur, no soft edges.
- Nothing leaves its cell; the feet stand on the pink line of the guide (`guides/`: the finished sheet with cells, floor line and the name of every pose).
- The flash at the cannon, the dash flames, the little stars and drops stay as they are now.
- Never patch the old sheet with flat colour: paint it.
- File name = the name in bold + .png. Folder: "Mega Mylo: Rise of the Machines — Art" on Drive, with an UPLOADS-GPT note (sizes, SHA256), as always.
