# Brief: The Analytical Engine Workstation — Steampunk OS Portfolio Redesign

## Directive
Remodel the existing portfolio into a steampunk "Analytical Engine Workstation" — a warm, handcrafted OS-like interface where information engineering is treated as a craft. Data, signals and systems are made of brass, glass, copper and paper; the glowing green screen is where that craft becomes digital.

This is a **design-led** task. Primary goal is visual excellence: a stunning, distinctive, cohesive steampunk OS beats a plain functional page. Push for creative leaps — unusual layouts, custom animations, distinctive colour work — while keeping every existing section (intro video, hero, projects, CV/experience, skills, contact) and all current functionality intact.

## Concept
A warm, handcrafted, steampunk-era workstation. The image is designed as a stage: the dark screen is intentionally empty so digital work can appear inside it. Treat the whole page like a machine the visitor sits down at — a CRT terminalOS with brass framing, rivets, gauges, vacuum tubes, paper panels and warm filament lighting.

## Composition and camera
Strict symmetry, one-point perspective. Camera at desk height looking straight at the machine. The viewer is about to sit in the leather chair; its curved backrest can frame the bottom centre. Everything leads to the centre: open books, cables, pipes and converging wood panelling point at the screen. 16:9 framing; the screen occupies roughly the upper-middle 43% of the width.

## Focal point: the screen
A wide, slightly curved CRT in a thick aged-brass frame with rivets and green-tinted patina. Copper pipes with clamps hang off the right edge into the console; brass brackets hold it at both sides. Glass is deep matte black with no reflections — the canvas for content.

## The console below it
A riveted brass-and-copper control unit, part typewriter, part radio, part telegraph:
- Top edge: two small glass vacuum tubes glowing amber, more tubes and valves behind them.
- Control row: six small knobs, a round speaker grille in the middle, two analogue gauges with cream dials and needles on the right.
- Lower deck: mechanical keyboard with dark keys, framed by worn copper plate.
- Surface: worn edges, tarnish, scratches — daily use, not a prop.

## The desk
Dark, heavily grained wood in the foreground, split into mirrored sides:
- Left: open sketchbook with gear-train drawings, closed leather journal with buckle, two ink bottles and glass vials, drafting compasses, loose brass cogs, a small glowing tube assembly, warm table lamp with leather-and-amber shade at far left.
- Right: second open book of mechanism diagrams, compasses, ceramic mug with gear emblem and steam curl, brass-cupped vintage headphones, small wooden box of glass tubes.

## The room
- Left wall: tall bookshelf of cloth-bound books and instruments, corkboard pinned with gear sketches.
- Back wall: exposed brick, row of warm filament bulbs.
- Right wall: second corkboard with map and blueprints, curved LED strip, neon sign (retouch to `ramjavii.dev` — do NOT keep "Lofi Dreams").
- Lower walls: dark wood panelling.

## Lighting and atmosphere
Low-key, moody. Only real light sources are tube glows, lamp and string bulbs, giving soft bokeh on brick. Warm pools on books and brass; corners in shadow. Slight steam, dust, warm haze. The screen is the one cool dark element — when it lights green it pulls the eye.

## Palette
| Role | Colours |
|---|---|
| Shadows and wood | deep umber `#1a0f08`, walnut `#3b2314` |
| Brass and copper | aged brass `#9a8440`, copper `#a35a2c` |
| Light | amber glow `#e8a24a`, bulb gold `#ffcf7a` |
| Paper | parchment `#d9c7a0` |
| Screen | near-black `#0a0a0a` |
| Terminal green (existing) | `#39ff88`, cyan `#36e4ff`, muted green `#6b8f78` |

For the intro, grade toward green-black so the room cools as the terminal boots.

## Style and finish
Photoreal feel, cinematic still: shallow depth of field, soft film-like contrast, detailed textures (brass wear, wood grain, paper fibres, glass reflections). On the web: layered CSS textures, metal gradients, rivets, gauges, tubes, paper cards, warm glows, and a cold-green terminal screen.

## Metaphors (must read in the UI)
- Pipes into the screen → data pipelines, systems feeding a product.
- Gauges and needles → monitoring, metrics, observability.
- Vacuum tubes → signal processing, roots of computing.
- Gear blueprints and compasses → architecture, design before code, precision.
- Keyboard → the human input layer.
- Map → networks, geodata, topology.
- Journal and inks → documentation, thinking in public.

Message: the work is analytical and built to last, not trendy.

## Constraints
- Keep the screen/content area readable and dark; warm analogue outside, cold green digital inside.
- Keep the video intro, its skip/fade behaviour, and `is-ready` gating of hero animations.
- Keep all content and links exactly as they are (CV, projects, contact, NVIDIA certs placeholders).
- Narrow screens: crop toward the centre (screen, console, keyboard); the design must still read.
- Replace the "Lofi Dreams" neon with `ramjavii.dev` or remove it.
- Respect prefers-reduced-motion.
- Do not add comments to code.
