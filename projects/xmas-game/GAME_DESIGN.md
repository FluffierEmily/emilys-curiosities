# Xmas Game: game design document

A mobile-first 2D browser arcade game, made as a Christmas present. Items that mean something in our relationship appear as power-ups and collectibles. The game loop is endless: a run ends, and you try to beat your score.

Status: design settled on 2026-12-08. Effects, numbers, and timings are starting points to tune in playtesting.

## Fixed constraints

- **Platform:** mobile browser first, played on a phone in portrait or in landscape. Desktop must work but is secondary.
- **Format:** 2D arcade game with an endless loop.
- **Audience:** one player, my wife.
- **Deadline:** playable by 20 December 2026.
- **Hosting:** `/xmas-game` on this site, left off the index board (`"unlisted": true`).

## Core loop

A wave-based survivor fighter in the style of the "bullet heaven" genre (survivor-likes), with twin-stick controls and stage-and-chest structure borrowed from roguelike shooters. Enemies arrive in endless, escalating waves. She opens free item chests to grow stronger. There are no bosses: each stage is about surviving. The run ends when she runs out of health.

This is a genre reference, not a recreation: all characters, art, enemies, and items are original.

Target run length: 10–15 minutes for a typical run, with a full build-up of power.

## Player character

Her, solo, as a pixel-art sprite: straight black hair, slightly tan skin, a white suit over a red shirt, black shoes, a red scarf, and the heart-shaped necklace Emily gave her: an open heart of woven metal in white and gold, with no other color. The red scarf is her signature item: it must stay readable at sprite size and can trail behind her when she moves or dashes.

Her starting attack is snowballs, thrown in the aim direction.

She has a health bar. Enemies hit hard, and defeated enemies often drop healing treats, such as cookies and cocoa. A treat near her flies to her like to a magnet. While her health is full, a treat stays where it is. Some items boost healing.

## Controls

Twin virtual joysticks, in portrait and in landscape. Both thumbs work at the same time:

- **Left half of the screen:** putting a thumb down shows the movement joystick, fixed at the bottom-left.
- **Right half of the screen:** putting a thumb down shows the aim joystick, fixed at the bottom-right. While it's held, it aims her attacks.
- **Firing:** attacks always fire. With no aim input, they target the nearest enemy, so she can play one-handed.
- **Dash:** double-tap the left half. She dashes in the direction she last moved. Each dash uses a charge; charges refill over time. She starts with 1 charge.
- **Curl:** a curl button. In landscape it sits in the upper-left corner. In portrait it sits above the move joystick. Hold to charge the shrimp curl, release to finish it.

Desktop (keyboard and mouse):

- **WASD:** move.
- **Space:** dash.
- **Shift:** hold to charge the curl, release to finish it.
- **Mouse:** aims. When the mouse hasn't moved for a moment, attacks auto-aim at the nearest enemy again.

## Power-ups and collectibles

Items stack. Effects and tiers below are first drafts; numbers come later in balancing.

| Item | Tier | Effect | Notes |
| --- | --- | --- | --- |
| Mocha (Christmas coffee-shop cup) | Common | Move speed | Draw a generic red holiday cup, no logo |
| Mate (glass tea cup with tea bag) | Rare | Move speed | |
| Homegrown sprouts in a sprouting jar | Common | Max health / defense | |
| Merci chocolates (gift box) | Common | Damage | Draw a generic chocolate gift box, no logo. The name stays: she likes the brand. |
| Dominican potato-carrot salad | Common | Snowball fire rate | |
| Weights | Common | Snowball knockback | |
| Matcha latte | Rare | +1 dash charge | |
| Kaiserschmarrn | Legendary | Damage | Draw it as at a Christmas market: in an open, disposable paper tray like the one of a currywurst |
| Moro de guandules in a caldero | Legendary | Snowball fire rate | |
| Dominican tostones bag | Rare | Snowballs pierce 1 more enemy | |
| Christmas PJs | Rare | Slow health regeneration | |
| Heart necklace | Legendary | Revive once with full health | The necklace Emily gave her |
| Ricky & Blue (two curled-up orange cats) | Legendary | Explosive-knockback curl; stacks make the blast bigger | Not in the chest pool: see Shrimp curl. The two cats look almost the same. |

### Shrimp curl

Their cats, Ricky and Blue (both orange), get called "shrimps" when they curl up. She can curl up like a shrimp as a chargeable defensive move (see Controls).

The Ricky & Blue legendary drops automatically once she has taken 100 total damage in a run. It turns the curl into an explosive knockback. It isn't in the chest or portal pool.

## Hazards and difficulty

Enemies are a mix of Christmas baddies (such as evil snowmen and gingerbread) and her real-life pet peeves:

- Insurance disputes
- Doctor's appointments
- Car maintenance: nails in tires, leaking AC fluid, battery corrosion, and similar

Each biome has a distinct look and enemy mix. Christmas baddies appear in every biome, in lower numbers. The pet peeves are not enemies of their own: their objects become enemy abilities and attacks, for example:

- **Frozen lake, doctor's appointments:** thrown clipboards, ticking waiting-room clocks.
- **Dresden, insurance disputes:** swarms of claim forms, denial letters.
- **NJ suburb, car maintenance:** scattered nails, AC-fluid leak puddles, battery-corrosion clouds, and reckless cars sweeping across the screen.

The Christmas baddies (snowmen, gingerbread, elves) are the only enemy types. Each biome reskins them and gives them that biome's peeve attacks. The winter forest uses plain festive attacks.

### Difficulty curve

Gentle, so the cabin cutscene at the end of lap 1 is within reach. Spawn rate and enemy health rise steadily within each stage, and each new lap adds about 25% to enemy health and damage. These are tunable starting numbers.

## Biomes

Four stages loop in this order, from calm to hectic. Each one is drawn from scratch to get the vibe across. Don't trace or rebuild real map data, street layouts, or landmarks beyond what the vibe needs.

1. **Winter forest**
2. **Frozen lake**
3. **Dresden old town:** a snowy baroque old town.
4. **New Jersey suburb:** a run-down suburb known for traffic accidents. The hectic finale she escapes before the cabin.

## Terrain and weather

The field changes as she moves, so no biome is an empty plane. These numbers are starting points to tune in playtesting.

### Layout

- Each biome has one fixed layout. Every run and every lap uses it.
- Obstacles are permanent in the game's data. The game draws and simulates only the ones near the screen.
- What breaks stays gone for the rest of that stage. The full layout is back on the next run, and when a later lap returns to the biome.
- The ground where she starts a stage is clear.

### Obstacles

| Kind | Forest look | Blocks | Breaks from |
| --- | --- | --- | --- |
| Tall solid | Christmas tree | Her (also during a dash), snowmen, snowballs | A snowman that crashes into it from a strong push |
| Low solid | Boulder | Her (also during a dash), snowmen, snowballs | Nothing |
| Destructible | Branch | Her, snowmen | Three snowballs, a dash into it, hail, a crash from a strong push, or a snowman that touches it for 2 seconds |

- Trees and boulders are sparse: about 2 or 3 on screen. Branches are common, and they come in scattered and concentrated batches. Each branch blocks on its own.
- Each biome reskins the three kinds. Dresden: lampposts, fountains, and market crates. The suburb: parked cars, mailboxes, and trash bags. The lake keeps boulders and a few trees.
- Snowmen slide around the round base of an obstacle. There is no pathfinding.
- A tree or a boulder also stops what an elf throws, so she can take cover behind one.
- With no aim input, she throws at the nearest snowman that she has a clear throw at. Trees and boulders block the throw. Branches don't.
- A strong push is a curl charged to at least 80%, or any push once she holds the weights. A crash breaks a tree or a branch, and it hurts the snowman as much as two snowballs. A boulder only stops the snowman.
- A snowball that pierces breaks through a branch and flies on. Nothing pushes or moves an obstacle.
- Chests, portals, and healing treats never land inside or behind something solid.
- Things lower on the screen are drawn in front. A tree turns half see-through while she or a snowman stands behind it. Only the base of a tree blocks movement.

### Ice

Only in the frozen lake.

- The whole lake is ice, and she slides: she speeds up and slows down gradually. Patches of snow on about a third of the ground give grip.
- Snowmen walk normally.
- A dash on ice replaces her momentum with a fast slide. The slide fades over about one second and covers about three normal dashes. She can steer it slightly. She is safe from damage only for the first 0.15 seconds. A patch of snow, a tree, or a boulder stops the slide.

### Hail

Only in the winter forest and the frozen lake.

- A gust is a circle on the ground. It does not block movement. It drains 5 health per second while she stands in it. It hurts snowmen at the same rate, and a snowman that it defeats counts for her. Branches inside it break. The damage cut of the curl applies.
- A shadow warns for 3 seconds before a gust starts. A gust lasts 5 to 7 seconds. Gusts vary in size, from 2 to 6 times her width across.
- Gusts fall at random places. They come more often through the stage: from one every 20 seconds to one every 8 seconds.
- In the final 15% of each stage, the hail hunts her: one gust at a time lands where she stands, and the next one follows as soon as the last one is gone.
- Hail stops when the portal opens.

## Ending

After the final round, a cutscene shows the two of them (her and Emily) escaping the biomes on the island and relaxing in a remote log cabin: a cozy fireplace, the couch, wrapped in a blanket. The cutscene plays once she survives all four biomes in her first lap, about 12 minutes in. It then unlocks in the album.

Emily's sprite, for the cutscene: long brunette hair in curling-iron curls, hazel eyes, a long neck, a slim build, fair skin, a delicate doll-like face, a long fitted red dress, and a white choker. Afterwards a "Keep going?" prompt continues the run into harder laps for score.

## Scoring and progression

- **Stages:** survive about 3 minutes and a portal opens to the next stage. Four Christmas biomes repeat in a loop forever, and each lap is harder. There are no bosses.
- **Map:** each stage is an infinite field that scrolls in every direction, with obstacles on it. See "Terrain and weather".
- **Chests:** a chest appears every 20–30 seconds, one or two screens away from her. An arrow at the screen edge points to it. A chest looks like a wrapped Christmas present: a box in wrapping paper with a ribbon and a bow.
- **Loot:** each chest gives one random item. A repeat of an item she already has, legendaries included, simply stacks. Items come in common, rare, and legendary tiers. The most meaningful relationship items are legendary.
- **Portals:** each stage's portal also drops one guaranteed legendary item.
- **Growth within a run:** chests only, with no experience or level-ups. Chests are free to open and give items that stack, like roguelike-shooter items. The relationship items are these items.
- **Score:** survival time. Her best time is the headline number. Laps reached and enemies defeated show as small stats.
- **Between runs:** a memory album. Finding an item for the first time unlocks its page, which shows the item, its name, and its effect. There's no backstory text. The album also holds the intro note and, once earned, the cabin cutscene.

## Art and audio

Pixel art. The items have finer pixels than the rest of the game, so that small things such as a necklace or a plate of food can be read: an item is 32 by 32 pixels, and one of its pixels is half a pixel of a character.

Art pipeline: a subagent on the most capable available model draws the sprites as data in the codebase. It runs a self-checking loop: render each sprite to an image, look at it, grade it against a rubric (reads as the intended object at game scale, consistent palette and outline, matches the description in this doc), and redraw until the grade reaches at least 7/10. Emily reviews the results.

Audio: retro sound effects only, with no music. A mute button.

## Presentation and gifting

No gate: the game is public at its unlisted URL. Personal details stay light: first names or nicknames only, with no surnames, addresses, or exact dates.

Gift moment: the first launch opens with a short personal note from Emily, then a Play button. The note is shown once and can be reread from the album. Claude writes a first draft of the note; Emily rewrites it in her own voice before Christmas.

## Technical approach

- **Rendering:** PixiJS (WebGL, with WebGPU available) draws gameplay, the HUD, and the cutscene. Pixel art renders at a low base resolution and scales up with nearest-neighbor filtering. If the drawing layer ever needs replacing, only that layer changes.
- **Menus:** React draws the menu screens: the intro note, title, album, pause, and game over. Anything that updates every frame, such as the HUD, stays in Pixi.
- **State bridge:** the game loop owns game state. React subscribes to a small store for the events menus care about, such as run over, item found, or pause, and never re-renders on every frame.
- **Game logic:** framework-free TypeScript modules (spawning, items, damage, difficulty), unit-tested with Vitest.
- Album progress and best scores are saved on her phone in the browser's local storage. No sign-in. Clearing site data or switching phones loses them.

## Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-07 | Mobile-first 2D endless arcade game | Brief from Emily |
| 2026-12-07 | Wave-based survivor fighter | Emily's pick; she wants that genre's feel |
| 2026-12-07 | She plays as herself, solo | Emily's pick |
| 2026-12-07 | 10–15 minute runs | Survivor fun comes from building power; short runs cut that off |
| 2026-12-07 | Twin-stick: left moves, right aims | Emily's pick |
| 2026-12-07 | Enemies: Christmas baddies + her pet peeves | Personal and funny |
| 2026-12-07 | Stages with free chests, no bosses; memory album between runs | Emily's pick |
| 2026-12-07 | Auto-aim at nearest enemy when not aiming | Allows one-handed play |
| 2026-12-07 | ~3-minute stages, 4 looping biomes | Endless loop with variety |
| 2026-12-07 | Growth from chests only, stacking items | Emily's pick; one simple growth system |
| 2026-12-07 | Infinite scrolling field per stage | Emily's pick |
| 2026-12-07 | Timed chest spawns with an edge arrow | Keeps her moving across the field |
| 2026-12-07 | Random items in 3 tiers; guaranteed legendary per portal | Every stage ends with a meaningful find |
| 2026-12-07 | Snowballs as the starting attack | Emily's pick |
| 2026-12-07 | Public, light personal details only | Emily's pick |
| 2026-12-07 | Health bar with rare healing drops | Forgiving enough for 10–15 minute runs |
| 2026-12-07 | Sound effects only | Less to make before Christmas |
| 2026-12-07 | Save in local storage | No sign-in or backend |
| 2026-12-07 | Personal intro note on first launch | Makes the gift moment |
| 2026-12-07 | Pixel art | Readable small sprites; fast to keep consistent |
| 2026-12-08 | First item list, pet peeves, biomes, and her look | Emily's lists |
| 2026-12-08 | Shrimp curl as a chargeable defensive move | Based on their cats' curl-up |
| 2026-12-08 | Cabin cutscene ending | Emily's idea |
| 2026-12-08 | Original art only; no real map data | Emily's rule; also keeps brand logos out |
| 2026-12-08 | Cutscene after lap 1, then optional endless laps | Keeps both the ending and the endless loop |
| 2026-12-08 | Dash: release and re-tap the left half; curl button top-left | Emily's pick |
| 2026-12-08 | Ricky & Blue drops after 100 damage taken | Emily's pick; rewards a tough run |
| 2026-12-08 | Tostones pierce, PJs regen, necklace revive | Fills the gaps; 4 legendaries in total |
| 2026-12-08 | Red scarf as her signature item | Emily's pick |
| 2026-12-08 | Biome order: forest, lake, Dresden, NJ | Calm to hectic, escaping NJ before the cabin |
| 2026-12-08 | Pet peeves become enemy attacks, not enemies | Emily's pick |
| 2026-12-08 | Score is survival time | Fits a survive-the-waves game |
| 2026-12-08 | Album pages without backstory text | Emily's pick |
| 2026-12-08 | Christmas baddies reskinned per biome carry the peeve attacks | Emily's pick; less art |
| 2026-12-08 | Art drawn by the most capable model with a self-grading loop to 7/10 | Emily's pick |
| 2026-12-08 | Gentle difficulty, about +25% per lap | Emily's pick; the cutscene should be reachable |
| 2026-12-08 | PixiJS for the game, React for menus | Room to grow for effects and enemy counts; menus scale if the UI grows |
| 2026-12-08 | Desktop: WASD, mouse aim, Space dash, Shift curl | Emily's pick |
| 2026-12-08 | Claude drafts the intro note; Emily rewrites it | Emily's pick |
| 2026-12-08 | Deadline moved from 25 December to 20 December | Emily's call |
| 2026-12-08 | The game works in landscape as well as in portrait, and two thumbs work at the same time | Emily's call |
| 2026-12-08 | The dash is a double tap on the left half, not a single tap | Emily's call |
| 2026-12-08 | In portrait the curl button sits above the move joystick | Emily's call; the corner is too far from the thumb |
| 2026-12-08 | Obstacles on the field: trees, boulders, and branches that break | Emily's call; an empty field is boring |
| 2026-12-08 | One fixed layout per biome, permanent in the data, drawn only near the screen | Emily's call; easier to predict and manage |
| 2026-12-08 | The whole frozen lake is ice with patches of snow for grip, and a dash there is a long slide | Emily's call |
| 2026-12-08 | Hail drains health in an area, warns for 3 seconds, and hunts her in the final 15% of a stage | Emily's call |
| 2026-12-08 | Snowmen break a branch after 2 seconds of touch, and a strong push breaks a tree or a branch | Emily's call |
| 2026-12-08 | Terrain is its own milestone after stages and enemies; ice is cut first if time runs short | Emily agreed to the project manager's proposal |
| 2026-12-08 | Ricky & Blue stays at 100 damage taken | Emily's call: a game too forgiving to deal 100 damage in a run would need no healing and no health items |
| 2026-12-08 | Emily tests the balance herself by playing; simulated balance runs need a critical reason and her consent | Emily's call |
| 2026-12-08 | The game address takes `?speed=` (0.25 to 8) to run the whole game clock faster or slower for playtests | Emily's request: one global speed factor |
| 2026-12-08 | Chests look like wrapped Christmas presents | Emily's call |
| 2026-12-08 | Simulated balance runs use a step factor of 4 and run on all processor cores; each run still needs Emily's consent and gets a time limit | Emily's call, after three measured runs: the medians at 4 were within 3% of the medians at 1 |
| 2026-12-08 | The layout of a biome is a fixed function of the place: 160-unit cells, one solid in 75% of them, fewer branches in the forest | Project manager's starting numbers, for Emily to tune by play |
| 2026-12-09 | Trees and boulders both stop a dash | Emily's call; the project manager had let a dash pass over a boulder |
| 2026-12-09 | Trees and boulders stop what elves throw | Project manager's choice; Emily read it and did not object |
| 2026-12-09 | Simulated balance runs stay banned until Emily says otherwise, also at 2 seconds a run | Emily's call |
| 2026-12-09 | This document is committed to the public repo | Emily's call, after a list of the personal details in it |
| 2026-12-09 | Enemies do more damage, and defeated enemies often drop treats that fly to her from near by | Emily's call |
| 2026-12-09 | A snowman's touch takes 3 health a second, at most 4 enemies count at once, a treat drops in 1 of 5 defeats and gives 5 health, and the magnet reaches 40 units | Project manager's starting numbers, for Emily to tune by play |
| 2026-12-09 | The album lists only the items she has found, with a count of all 13 | Project manager's choice from the rule against placeholders in `DESIGN.md`; for Emily to confirm |
| 2026-12-09 | A defeated enemy drops a treat with a chance of 10% for each point of its full health, and at most 3 touching enemies count at once | Project manager's change after the review of the first numbers: healing fell as enemies got tougher. For Emily to tune by play |
| 2026-12-09 | The items are drawn with finer pixels than the rest of the game | Emily's call |
| 2026-12-09 | An item is 32 by 32 pixels, twice as fine as a character | Project manager's starting size, for Emily to confirm from the first four items |
| 2026-12-09 | The favicon and the icon of the app are the present sprite | Emily's call for the favicon |
| 2026-12-09 | The heart necklace is metal only, white and gold, and its heart is woven and open, not filled and not pink | Emily's call, from the real necklace |
| 2026-12-09 | The first four sprites show in the game and in the cutscene before the other sprites exist | Emily's call |
| 2026-12-09 | An item of 32 by 32 pixels is fine for now | Emily's call, from the first four items |
| 2026-12-09 | The item keeps the name "Merci chocolates". Its picture has no logo. | Emily's call: she likes the brand |
| 2026-12-09 | "Xmas Game" is a working title. Emily decides the name at the end. | Emily's call |
| 2026-12-09 | The Kaiserschmarrn comes in an open paper tray, not on a plate | Emily's call: she could not tell what the plate was |
| 2026-12-09 | The two cats of Ricky & Blue stay as drawn | Emily's call: they look almost the same |
| 2026-12-09 | The necklace sprite stays one open heart of gold. The real necklace is two-tone, and Emily stopped a redraw after its photo. | Emily's call |
