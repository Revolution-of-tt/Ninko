# Stage 3 — Illustrated town buildings

All nine built or landmark zones, all five businesses, and the empty plot have hand-illustrated sprites. The tile, build or conversion choice, and Street Report use the same art component.

- [Business and empty-plot sheet](../src/ui/art/showa-businesses.png)
- [Landmark and town-zone sheet](../src/ui/art/showa-landmarks.png)
- [Sprite frames and fitting](../src/ui/TownArt.tsx)

The bar's sake flask, the restaurant's steaming bowl, and the stall's open counter distinguish the three opening businesses. The music note and hanafuda sign identify the two later businesses. The landmark silhouettes emphasize a rail platform, torii, police beacon, smokestack, office windows, and fishing boat.

## Checks

- All 557 tests and the production build pass. Balance results match v16.1 in all six tiers.
- Edge rendered all 15 frames at map-tile and build-row sizes. The seed-6 first-shop sequence was verified at 1280×800 and 1440×900, with the illustration present during construction, waiting for staff, and opening.
- Players can still consult names and status labels. Independent recognition by new players has yet to be measured.

## Image generation prompts

Method: built-in imagegen. The approved concept image was supplied to both calls as the style reference. The source PNGs are reused as transparent sprite sheets.

### Shared prompt

> Original NINKYŌ Showa Japanese town game. The attached concept image is the APPROVED STYLE REFERENCE. Match the building sprite swatches in the bottom row: gently hand-painted, flat straight-on facade with just enough roof visible, no isometric perspective, charming midcentury Japanese graphic illustration, restrained warm earth colors and compact dark linework. Present one functional sprite atlas, all objects physically separated by generous transparent gutters, on a truly transparent RGBA background. No terrain squares, floor under sprites except important structural platform or dock, no cast shadows, no characters, no labels, no captions, no text, no grid lines or watermark. Each object centered in its equally sized cell, with generous clear margins on all sides and approximately uniform visual weight. Perfectly regular full image grid. All cells populated exactly as specified, laid out as three columns read left to right, then the next row. Emphasize chunky specific silhouette and one big iconic detail that survives 40px size.

### Business sheet

> Exact 3-column by 2-row landscape atlas, six individual sprites in these cells. Row 1: (1) STREET STALL, copied visually from reference style, ochre and ivory striped awning with open sides, slim wooden counter, broad dark frying pan and two stools; (2) RESTAURANT, broad low dark blue tiled roof, blue and cream noren with clearly visible big reddish steaming bowl pictogram above entrance, from reference; (3) BAR, the main sprite from reference, tall narrow dark plum timber facade, red noren, single glowing amber paper lantern and very large pale ceramic sake flask sign immediately attached on its right, no bowls or stools. Row 2: (1) ENTERTAINMENT VENUE, broad art deco Showa performance hall with warm golden rounded marquee, violet trim and one large cyan musical note badge; (2) GAMBLING DEN, compact brick and black cherry low building with shuttered windows and a large cream-red patterned hanafuda card sign, no musical note, no bowl or flask; (3) EMPTY SPACE, compact low pale sage tuft of grass beside two small earth patches, very sparse, no structure. Render every cell from a consistent flattened viewpoint and align cell fit. Aspect ratio close to 3:2.

### Landmark sheet

> Exact square 3-column by 3-row atlas, nine individual sprites in these cells. Row 1: (1) VILLAGE, low pair of green moss-tiled wooden homes with small pale stone wall, as in reference; (2) SHOPS, a pair of adjacent ochre and russet general retail shopfronts with fabric awnings and one crate of goods, broad silhouette; (3) HQ, imposing symmetrical two-story charcoal roof formal Showa residence, deep indigo central gate framed by stout posts and a single cream geometric family crest, compact silhouette. Row 2: (1) STATION, horizontal dark-blue canopy with distinctive large span and compact parallel rail tracks directly below, exactly like reference style; (2) SHRINE, iconic bright vermilion freestanding torii gate and two pale front steps, as in reference; (3) POLICE BOX, squat white corner booth blue parapet and single vivid red beacon and gold badge centrally, like reference. Row 3: (1) FACTORY, steel gray building with distinctive tall rust smokestack and sawtooth shed roof, restrained; (2) OFFICES, taller rectangular ecru modernist 1950s concrete building with repeating teal window bands and a slim entrance, no gable; (3) PORT, compact brown dock with a small cobalt water wedge and white wooden fishing boat, flat gangplank. Each sprite visually separated. No connections between cells.
