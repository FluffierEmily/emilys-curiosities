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

A wave-based survivor fighter in the style of the "bullet heaven" genre (survivor-likes), with a stage-and-chest structure borrowed from roguelike shooters. Enemies arrive in endless, escalating waves. She thaws frozen presents to grow stronger. There are no bosses: each stage is about surviving. The run ends when she runs out of health.

This is a genre reference, not a recreation: all characters, art, enemies, and items are original.

Target run length: 10–15 minutes for a typical run, with a full build-up of power.

## Player character

Her, solo, as a pixel-art sprite: straight black hair, slightly tan skin, a white suit over a red shirt, black shoes, a red scarf, and the heart-shaped necklace Emily gave her: an open heart of woven metal in white and gold, with no other color. The red scarf is her signature item: it must stay readable at sprite size and can trail behind her when she moves or dashes. She shows in four directions: right, down, left, and up. On a diagonal she snaps to the closest one. Her legs, arms, and scarf move when she runs.

Her starting attack is snowballs, thrown at the nearest enemy.

She has a health bar. Enemies hit hard, and defeated enemies often drop healing treats: little glowing hearts that hover and beat. A treat near her flies to her like to a magnet. While her health is full, a treat stays where it is. Some items boost healing.

## Controls

Gestures on the whole screen, in portrait and in landscape. There are no buttons but the pause. One thumb is enough, and a second one can flick or hold while the first one runs:

- **Run:** slide a thumb, anywhere. The joystick shows under it.
- **Dash:** flick, anywhere. She dashes the way of the flick. Each dash uses a charge; charges refill over time. She starts with 1 charge. After a dash she keeps walking in the same direction until she moves another way or curls.
- **Curl:** hold a thumb still for a quarter of a second, anywhere. A red ring round her fills with the charge of the shrimp curl. Lift the thumb to finish it, or slide it away to finish it and run.
- **Firing:** she throws at the nearest enemy by herself. There is no aim.

Desktop (keyboard):

- **WASD:** move.
- **Space:** dash.
- **Shift:** hold to charge the curl, release to finish it.

## Power-ups and collectibles

Items stack. Effects and tiers below are first drafts; numbers come later in balancing.

| Item | Tier | Effect | Notes |
| --- | --- | --- | --- |
| Mocha (Christmas coffee-shop cup) | Common | Move speed | Draw a generic red holiday cup, no logo |
| Mate (glass tea cup with tea bag) | Rare | Move speed | A clear glass mug with a handle, yellow-green tea, and the string and tag of the tea bag over the rim |
| Homegrown sprouts in a sprouting jar | Common | Max health / defense | The jar leans upside down at an angle on a small stand to drain, with a mesh lid |
| Merci chocolates (gift box) | Common | Damage | A closed, flat gift box. The picture on the box shows chocolate sticks, fanned out. No logo and no letters. The name stays: she likes the brand. |
| Dominican potato-carrot salad | Common | Snowball fire rate | A bowl of creamy white salad with cubes of potato and of orange carrot |
| Weights | Common | Snowball knockback | One dumbbell of dark metal |
| Matcha latte | Rare | +1 dash charge | Iced, in a tall clear glass: layers of green matcha and white milk, ice cubes, and a straw |
| Kaiserschmarrn | Legendary | Damage | Draw it as at a Christmas market: in an open, disposable paper tray like the one of a currywurst |
| Moro de guandules in a caldero | Legendary | Snowball fire rate | An open silver caldero with two handles, full of yellow rice with pigeon peas and 2 olives |
| Dominican tostones bag | Rare | Snowballs pierce 1 more enemy | A sealed snack bag, like a bag of chips, with a picture of tostones on it. No logo and no letters. |
| Christmas PJs | Rare | Slow health regeneration | A top and pants, laid out, in red with white snowflakes |
| Air fryer | Rare | Snowballs set enemies on fire; each copy adds burn damage | A dark kitchen air fryer with its basket drawer and a warm glow |
| Women's razor | Rare | Snowballs make enemies bleed: slower than the burn, and it lasts longer; each copy adds bleed damage | A women's razor in pastel colors |
| Lint roller | Rare | +1 snowball for each throw, at a slightly offset angle. Every snowball has the same effects | A sticky roll with orange cat hairs on it |
| Heated blanket | Rare | Armor: each copy takes 3 damage off each hit of an enemy. Hazards go past it | A folded plum blanket with a lining of cream fleece, and a controller on a cord with an orange light |
| Heart necklace | Legendary | Revive once with full health | The necklace Emily gave her |
| Ricky & Blue (two curled-up orange cats) | Legendary | Explosive-knockback curl; stacks make the blast bigger | Not in the chest pool: see Shrimp curl. The two cats look almost the same. |

### Shrimp curl

Their cats, Ricky and Blue (both orange), get called "shrimps" when they curl up. She can curl up like a shrimp as a chargeable defensive move (see Controls).

An enemy that hits her while she is curled up is dazed for 3 to 5 seconds, each time. It stands still and hurts nobody, and stars circle over its head. Touches, stabs, leaps, and throws all count as hits.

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

The Christmas baddies (snowmen, gingerbread, elves, dagger elves, wolves) and the hunters are the only enemy types. Each biome reskins them and gives them that biome's peeve attacks. The winter forest and Sandy Hook use plain festive attacks.

**The wolf** is the fast one. It runs faster than she walks, stops near her, and gets ready for 1 second. Then it leaps at her in a straight line, and she has to step or dash out of the way. Only the leap hurts. After the leap it rests for a moment. Wolves are rare: at most 4 are alive at the same time.

**The dagger elf** runs only in Sandy Hook, in place of the elf that throws. It is a little faster than she walks. It runs up to her, raises two daggers for about half a second, and lunges to where she stood when they went up. Only the stab hurts, and a step aside or a dash dodges it. After the stab it rests for a little over a second. It has half the health of a snowman. At most 5 are alive at the same time, and at most 2 of them attack at once.

### Hunters

A hunter is an enemy that keeps up with her. There are three marks on the countdown, and each always brings the hunter that the map has for it, so she meets all three of the map before the portal opens. A hunter that she has not defeated by the next mark stays, and she has to handle both at the same time. With a chance of 12%, the hunter that comes on every map for this mark follows 2 seconds after that of the map. The marks lie between the times at which all enemies get stronger.

These can come on every map:

| Countdown | Hunter | How it chases her | How she beats it |
| --- | --- | --- | --- |
| 2:30 | **Tinsel Snake**, a living string of colored lights | It winds toward her a little faster than she walks, through branches. When it touches her, it wraps round her for 2 seconds. She loses a little health and walks at 60% of her speed. | A dash breaks the wrap at once. It has the health of 2 snowmen. |
| 1:30 | **Yule Cat**, the giant black cat of Icelandic folklore | It stalks her at 90% of her speed and jumps over trees, buildings, and water. It crouches for 0.8 seconds and pounces for 12 health. | When she is curled up as it lands, it sniffs at her, takes her for a cat, and wanders off for 6 seconds. |
| 0:45 | **Krampus**, with horns, a chain, and a basket on his back | He walks at 95% of her speed and smashes branches and trees. Every 5 seconds he throws his chain in a straight line. It pulls her to him, and his touch hurts twice as much as that of a snowman. | A building, a tree, or a boulder stops the chain, and a dash dodges it or breaks the pull. He leaves when the portal opens. |

Each map has three of its own. They follow what the map is about, and each has a move that no other enemy has:

| Map | Countdown | Hunter | How it hunts her | How she beats it |
| --- | --- | --- | --- | --- |
| Winter forest | 2:30 | **Rolling Wreath** | Rolls at her in a long line, far past her, and comes again | A step aside. A tree or a boulder stops it |
| | 1:30 | **Nutcracker** | Marches faster than she walks and bites | After 8 seconds its spring runs down. For 3 seconds it stands and takes 3 times the damage |
| | 0:45 | **The Old Fir** | Looks like a tree. It runs at her when she turns her back, through everything | It stands still while she faces it |
| Frozen lake | 2:30 | **Ice Pike** | Swims under the ice, where no snowball hits it, and bursts out where she will be | A turn. Then it lies on the ice and takes twice the damage |
| | 1:30 | **Flu Shot**, a flying syringe | Jabs three times in a row | Three steps aside. Then it sticks in the ground |
| | 0:45 | **Ice Machine**, driven by a snowman | Crushes trees, and its plow stops snowballs | It turns slowly: she hits it from behind. It sinks where the ice is broken, but then it leaves no present |
| Dresden | 2:30 | **Final Notice**, an envelope with wings | Flies faster the longer she leaves it | Every hit makes it slow again |
| | 1:30 | **Claim Denied**, a rubber stamp | Hops after her and stamps three circles, each larger than the last | A turn out of the circle |
| | 0:45 | **Moravian Star** | Floats at a distance and throws ten rays | The gaps between the rays, or a wall |
| Sandy Hook | 2:30 | **Gull Thief** | Steals a dash and flies round her with it for 7 seconds. No dash comes back in that time | She gets the dash back at once when she shoots it down |
| | 1:30 | **Captain Kidd**, a ghost | Three cannon balls fall where she will be | She changes her way |
| | 0:45 | **Light Keeper**, a ghost with a lantern | A beam turns after her | She goes near him and walks round him ahead of the beam. A wall or a tree stops it |
| New Jersey suburb | 2:30 | **Jumper Cables** | Clamp onto her from a distance and shock her after 1.3 seconds | A dash breaks the hold at once, and so does something solid between them |
| | 1:30 | **The Mechanic** | Throws a wrench that comes back to him | She dodges it twice |
| | 0:45 | **The Lemon**, a bad used car | Drives at her through trees and leaks puddles that slow her | A step aside |

- Each hunter off the screen has a red arrow of its own.
- A red arrow, a banner with the hint that beats it, and a sound announce a hunter 2 seconds before it arrives. The sound tells a light, a middle, and a heavy hunter apart.
- The first time that a kind of hunter comes into view, the run holds still and a card shows how to beat it: one small picture, with the attack in red dashes and her answer in blue, over two or three words. The dash and the curl also say how to do them. Each card comes once ever, and the save remembers it. For the first half second it can't be closed, so that a tap meant for the game does not lose it.
- Its speed is a share of her own walking speed with all her items. When it falls far behind, it sprints at 130% until it has caught up, and its pounce or chain reaches farther as she gets faster. So she can't just walk away from it. A hunter that water or walls hold back for 5 seconds starts again from the edge. The enemy power at 2:00 does not make it faster.
- A defeated hunter leaves a present.
- Every hunter leaves when the boss is announced, except one that a shrine called.
- Krampus does not come in the first stage of a run.

### Shrines

Each level has two shrines at fixed spots. She wakes one by standing on it for 1.2 seconds. An arrow shows one within 450 units. None wakes once the boss is announced.

- **Survival shrine:** a barrier of 88 units with a string of lights holds her in for 20 seconds, while enemies come through it faster and faster. The bulbs count down. Then she gets a **golden key**.
- **Battle shrine:** it calls a random hunter of the map, twice as strong: double health, damage, walking speed, and rate of attack, and a larger body. Its warnings last as long as ever. It leaves a **locked present**.
- A locked present takes one golden key and always holds a legendary item. Keys stay with her in the next stage, but presents do not.

### Bosses

At 0:00 the field empties, and the boss lands 2.6 seconds later on a marked spot. A few enemies still come. Hail, cars, and thin ice stop. Each boss is larger than every other enemy and has a health bar, three attacks, and a fourth after half of its health. At half it staggers for 2.6 seconds, and snowballs hurt it 1.5 times as much. It leaves six hearts.

| Stage | Boss | How it moves | Attacks (the last only in the second half) |
|---|---|---|---|
| Forest | Frosthorn, a stag | circles her | three runs that leave ice spikes; fans of icicles; spikes round her; three turning arms of northern lights |
| Lake | The Waiting Room, a clock | blinks to another hour round her | its hands sweep as light; twelve numerals fly at her in turn; rings with a gap that moves; time stops, and what hangs in the air turns to her |
| Dresden | The Fine Print, a paper dragon | flies in a figure of eight | letters in threes; DENIED stamps where she walks to; dives that shed letters; a coil round her |
| Sandy Hook | Old Barnacle, a kraken | dives and comes up near her | arms in a fan; ink that stays; a whirlpool that pulls; bubbles that follow |
| Suburb | Road Rage, a monster truck | drifts round her | rams with sparks; tires that curve; donuts with fire; high beams and a burning trail |

- What hurts a lot shows a red mark that fills first, and flashes white just before it strikes. A dash passes through all of it. After a hit the boss can't hurt her for 0.5 seconds.
- Its health lies between a fixed value of the stage and one that follows her power, so a strong build wins faster, but not at once.
- Only the head of the dragon touches her and can be hit.
- With reduced motion nothing shakes or sprays, and every warning stays.

### Difficulty curve

Gentle, so the cabin cutscene at the end of lap 1 is within reach. Spawn rate and enemy health rise steadily within each stage, and each new lap adds about 25% to enemy health and damage. These are tunable starting numbers.

As the countdown of a stage gets closer to zero, all enemies get stronger at the same time: faster with 2:00 left, tougher with 1:00 left, and harder hits with 0:30 left. The powers add up, and a new stage starts without them. A short banner at each of these marks says what is different from now on, such as "ENEMIES, NOW 25% FASTER".

The open portal has the loudest notice of the game, for 4 seconds: a purple flash, a glow at the edge of the screen that pulses, confetti, the largest letters, and a large arrow. It takes the place of any other banner at once. With reduced motion the glow and the arrow hold still, and there is no flash and no confetti.

## Biomes

Five stages loop in this order, from calm to hectic. Each one is drawn from scratch to get the vibe across. Don't trace or rebuild real map data or street layouts. There are two exceptions. Four landmarks of Dresden stand on the map, drawn from scratch so that she knows them at once. Sandy Hook approximates the outline of the real place, drawn by hand after the map.

1. **Winter forest**
2. **Frozen lake**
3. **Dresden old town:** a snowy baroque old town with the Frauenkirche, the Kreuzkirche, the crown gate of the Zwinger, and the Semperoper.
4. **Sandy Hook:** the long spit of sand on the New Jersey shore, in the snow: beaches, the old fort with its lighthouse, needle trees, and deer. She wades through the shallow water round it.
5. **New Jersey suburb:** a run-down suburb known for traffic accidents: roads, single-family homes, gas stations, and grocery stores. The hectic finale she escapes before the cabin.

## Terrain and weather

The field changes as she moves, so no biome is an empty plane. These numbers are starting points to tune in playtesting.

### Levels

Each biome is one level that is designed by hand, with intent. Nothing in a level is placed at random in a run. Emily reviews a picture of each map before it is built.

- A level is about 1200 by 1200 units. She crosses it in 20 seconds.
- A level wraps around. She leaves on one side and comes back in on the other, so there is no border and no wall at the edge.
- She arrives at a designed spot on open ground.
- She survives 3 minutes, as before. Then the boss of the stage lands near her. When it falls, the portal opens at a designed spot of the level, and the arrow leads her there.
- Every run and every lap uses the same level.
- What breaks stays gone for the rest of that stage. The full level is back on the next run, and when a later lap returns to the biome.

What each level contains:

| Level | Contents |
| --- | --- |
| Winter forest | A clearing where she starts, with dense Christmas trees round it and paths that lead out. A frozen river that winds, with a footbridge and two bridges of split trunks. Branches everywhere. A thicket with narrow paths. A log cabin with a woodpile. |
| Frozen lake | An island in the middle with a few trees. A pier with a boat frozen into the ice. Ice-fishing huts. Thin ice on about 70% of the ice, with thick ice round the safe places and in a few lanes between them. |
| Dresden old town | Cobblestone streets and plazas. The Altmarkt with the Christmas market and the Kreuzkirche. The Neumarkt with the Frauenkirche. The Zwinger with its crown gate, as large as the market plaza. The Semperoper. Two streets with tram rails. The Elbe with bridges. |
| Sandy Hook | The spit between the ocean and the bay, with north at the top. Shallow water all round it, sand bars, and islands. Fort Hancock with the lighthouse, Officers' Row, a barracks, a parade ground, and two gun batteries. The Coast Guard station on the hook. Horseshoe Cove with a boat. The Holly Forest with a trail. Spermaceti Cove with the life-saving station. A bridge to the hills of the Highlands. Deer in small groups. |
| New Jersey suburb | A big crossing with traffic lights. Curved roads with single-family homes. A cul-de-sac. A large gas station with six pumps that explode. A strip mall with a grocery store and a parking lot. A playground or small park. |

### Traces on the ground

The open ground of each map shows what happened there before she came. The traces are only a picture: nothing of them blocks, hurts, or hides her. Each one belongs to a story that starts or ends at a thing of the map, and none is there only to fill space. A dark line on the ice is always a crack, so the traces on the lake are light, and the wide thin ice has none.

| Level | Stories |
| --- | --- |
| Winter forest | Two people left snow angels and a heart in the clearing. The family of the cabin cut its tree and pulled it home. Friends made a fire in the circle of standing stones. A snowman left on its own, and the children ran. A fox hunted a rabbit. Deer came to the river to drink. |
| Frozen lake | The fishers pulled their sled from the pier to the huts, and swept a rink. Two skaters turned a figure of eight. A fox stole a fish and ate it on a skerry. |
| Dresden old town | Straw, fir sprigs, and confetti lie round the stalls. Candles lead from the crown gate to the portal, and others stand where singers stood at the Kreuzkirche. Families played on the far bank. |
| Sandy Hook | The tide left weed, shells, and horseshoe crabs. Two people and a dog walked the beach and drew a heart. A wreck lies in the shallows, and its planks came ashore. |
| New Jersey suburb | Chalk in the dead end, a snowball fight between two forts, a sled hill, a baseball diamond in the park, and oil and skid marks where the cars go. |

### Night

Dresden is at night, and the other maps are by day. The night is dim but not dark: moonlight lies on everything, and the windows, the lamps, the stalls, the Christmas trees, the garlands, and the trams light the rest. Shots, warnings, and pickups keep their full brightness.

### Obstacles

| Kind | Forest look | Blocks | Breaks from |
| --- | --- | --- | --- |
| Tall solid | Christmas tree | Her (also during a dash), snowmen, snowballs | A snowman that crashes into it from a strong push |
| Low solid | Boulder, in seven kinds | Her (also during a dash), snowmen, snowballs | Nothing |
| Destructible | Branch | Her, snowmen | Three snowballs, a dash into it, hail, a crash from a strong push, or a snowman that touches it for 2 seconds |

- Boulders come in seven kinds. The radius of the base is in brackets: a stone (9), a boulder (13), a flat slab (16), a standing stone (10), a split rock (17), a pile (19), and a giant (24), which is about five times as wide as she is. All act as a low solid. All but the stone turn half see-through while somebody stands behind them, as a tree does.
- The rock differs by biome: grey granite with moss in the forest, blue slate on the lake, and brown rock with weed at its foot in Sandy Hook. A circle of standing stones is in the lower left of the forest.
- Trees and boulders are sparse: about 2 or 3 on screen. Branches are common, and they come in scattered and concentrated batches. Each branch blocks on its own.
- Each biome reskins the three kinds. Dresden: lampposts, fountains, and market crates. The suburb: parked cars, mailboxes, and trash bags. Sandy Hook: needle trees, rocks, and driftwood. The lake keeps boulders and a few trees.
- Snowmen slide around the round base of an obstacle. There is no pathfinding.
- A tree or a boulder also stops what an elf throws, so she can take cover behind one.
- She throws at the nearest snowman that she has a clear throw at. Trees and boulders block the throw. Branches don't.
- A strong push is a curl charged to at least 80%, or any push once she holds the weights. A crash breaks a tree or a branch, and it hurts the snowman as much as two snowballs. A boulder only stops the snowman.
- A snowball that pierces breaks through a branch and flies on. Nothing pushes or moves an obstacle.
- Chests, portals, and healing treats never land inside or behind something solid.
- Things lower on the screen are drawn in front. A tree turns half see-through while she or a snowman stands behind it. Only the base of a tree blocks movement.

### Buildings and roads

Only in Dresden, in Sandy Hook, and in the suburb. The sizes and distances are starting points to tune in playtesting.

- A building is solid. Its base is a rectangle that blocks her (also during a dash), snowmen, snowballs, and what an elf throws. The building rises above its base and turns half see-through while she or a snowman stands behind it.
- Buildings stand far apart. She can always walk round one, and no group of buildings closes her in.
- A snowman that meets a wall slides along it to the corner that is nearer to her. There is still no pathfinding.
- **Dresden:** the Frauenkirche, the Kreuzkirche, the Semperoper, and the Zwinger each stand once in the level. The streets and plazas are cobblestone, and two streets have tram rails. Sidewalks of granite slabs with a curb line the streets, the plazas, and the river. The Zwinger is a yard as large as the market plaza, with galleries and pavilions round it, and with lawns and four fountains. She can walk in through its crown gate and between the buildings on the other sides. Inside the yard she is not safe, because snowmen come in the same ways.
- **Sandy Hook:** the lighthouse, the houses of the fort, and the gun batteries stand far apart. No cars drive on its roads.
- **The suburb:** homes stand along the roads, with back yards behind them. A home is a two-story colonial or a one-story ranch, and both look run-down. Each home has a lawn of its own, and few are healthy: a lawn is lush and mown, tired and yellow, patchy with bare earth, or dead. The yards have driveways, garden beds, fences, and small patches of snow, and each home has Christmas lights that no other home has, with a figure in front of it. A fence always closes off a whole yard: it runs from the home round the back yard to the home again, and never stands alone. Each fenced yard has two gates that stand open, so that nothing traps her there. Only the fences block her. Sidewalks with a curb line the streets, with stop lines where they meet, and crosswalks at the big crossing. The parking lot has marked spaces, islands, and entrances, and heaps of snow from the plow. A round path leads past the benches of the park, and trodden paths run from it to the side street and through the back yards to the dead end. Between the yards lies rough ground with dead grass under thin snow. Snow and grass run into each other with no straight line between them. No sign shows a brand, a letter, or an address.
- **A gas station:** the shop and the six pumps are solid. She walks under the roof over the pumps, and the roof turns see-through while she is under it.
- **A pump explodes** after three of her snowballs, when a car touches it, or when the pump next to it goes off. The blast kills every enemy that it hits and takes 20 of her health. A dash dodges it.
- **The tram** of Dresden drives along its rails. It has 3 to 5 wagons, and the number changes with each pass. It is a moving wall: it carries her and the snowmen aside and does no damage.
- **Roads curve.** A road is a path, and the cars follow it.
- **Roads:** the reckless cars drive on the roads. A road has no obstacles, so it is the fastest way and the most dangerous one. A yard is slower and safer from cars.
- Trees, lampposts, mailboxes, and the other obstacles do not stand inside a building or on a road. Chests, portals, and treats never land inside a building.

### Shallow water and deer

Only in Sandy Hook.

- She and the enemies walk through shallow water at full speed. Deep water is darker. It blocks them, as the river and the Elbe do, and there is always a way round it.
- Deer graze in small groups. They run from her and from the enemies. They hurt nobody, nothing hurts them, and they block nothing.

### Ice

Only in the frozen lake.

- The whole lake is ice, and she slides: she speeds up and slows down gradually. Patches of snow on about a third of the ground give grip.
- Snowmen walk normally.
- A dash on ice replaces her momentum with a fast slide. The slide fades over about one second and covers about three normal dashes. She can steer it slightly. When it is as slow as her walk, she walks on in the same direction. She is safe from damage only for the first 0.15 seconds. A patch of snow, a tree, or a boulder stops the slide.
- **Thin ice** covers about 70% of the ice. Thin ice under her takes damage over time and shows it as cracks that grow. It breaks very quickly, so she has to keep moving: when she stands, the ice is at 0 after a sixth of a second and falls apart about 0.4 seconds later. It holds when she walks over it once, and under a curl that she holds whole ice lasts for a full charge and breaks after 1.4 to 2.1 seconds. Thick ice, snow, and the pier never break.
- The game keeps the state of the ice in a map layer with one color code for each pixel of the level: never breaks, thin with its damage, about to fall, and broken. Cracks show pixel by pixel as the damage under her grows, and a hole is round and crumbles at its edge. The drawing of the ice reads the same layer.
- When the ice breaks under her, she loses 20 health and comes up on the nearest thick ice or snow, safe for 1 second. Broken ice is open water for the rest of the stage: it never freezes again, and it blocks her and the snowmen. Her dash crosses a hole when it lands on whole ground.
- Snowmen do not crack the ice. A snowman on ice that breaks falls in and is gone.

### Hail

Only in the winter forest and the frozen lake.

- A gust is a circle on the ground. It does not block movement. It drains 10 health per second while she stands in it. It hurts snowmen at the same rate, and a snowman that it defeats counts for her. Branches inside it break. The damage cut of the curl applies.
- A storm cloud warns for 2 seconds before a gust starts: a dark core grows from its middle and reaches the edge when the hail falls. A gust lasts 5 to 7 seconds. Gusts vary in size, from 6 to 18 times her width across, and none is wider than the view.
- Gusts fall often, at random places, and always inside the part of the level that she sees. They come more often through the stage: from one every 4 seconds to one every 2 seconds.
- In the final 15% of each stage, the hail hunts her: one gust at a time lands where she stands, and the next one follows as soon as the last one is gone. The random gusts go on.
- Hail stops when the boss is announced.

## Ending

After the final round, a cutscene shows the two of them (her and Emily) escaping the biomes on the island and relaxing in a remote log cabin: a cozy fireplace with a TV above it, and a couch. The two of them sit with their backs to the camera and look at the TV, her head on Emily's lap. Ricky and Blue lie curled up next to them. The cutscene plays once she survives all five biomes in her first lap, about 15 minutes in. It then unlocks in the album.

Emily's sprite, for the cutscene: long brunette hair in curling-iron curls, hazel eyes, a long neck, a slim build, fair skin, a delicate doll-like face, a long fitted red dress, and a white choker. The TV plays the logo animation of a made-up streaming service over and over, while Emily pats her wife's head and plays with her hair. After 2 seconds the words "Merry Christmas my dearest" and a heart come down slowly from the top. Then the buttons "Play next lap" and "End run" fade in, and the room plays on until she picks one.

The cutscene may use joint sprites that show the two of them in one drawing, for moments where they touch: holding hands, a hug, or cuddling under the blanket.

## Scoring and progression

- **Stages:** survive about 3 minutes and beat the boss, and a portal opens to the next stage. Five Christmas biomes repeat in a loop forever, and each lap is harder.
- **Map:** each stage is one designed level of about 1200 by 1200 units, about 6 screens wide. It wraps around: she leaves on one side and comes back in on the other. See "Levels" in "Terrain and weather".
- **Chests:** there is always at least one chest on the map, from the moment she arrives. When she opens the last one, the next appears at once. While chests wait, another appears every 20–30 seconds, up to 3. Each appears one or two screens away from her. An arrow at the screen edge points to it. A chest looks like a wrapped Christmas present: a box in wrapping paper with a ribbon and a bow.
- **Frozen presents:** a chest is frozen in a block of ice, with a string of Christmas lights round it, in a ring of 36 units. It thaws while she is inside the ring, and it opens when the ice is gone. The first one of a stage takes 4 seconds, and each one she has thawed adds 2 seconds to the next. When she leaves the ring, or curls up, the thawing stops, but what has thawed stays thawed. The lights come on one after another as it thaws, and they twinkle. With reduced motion they do not twinkle. On the lake they lie only where the ice does not break under her. The present of a hunter is not frozen.
- **Loot:** each chest gives one random item. A repeat of an item she already has, legendaries included, simply stacks. Items come in common, rare, and legendary tiers. The most meaningful relationship items are legendary.
- **Portals:** each stage's portal also drops one guaranteed legendary item.
- **HUD:** a countdown to the portal with a progress bar, her health, and her dashes. The items she holds show only in the pause menu, each with what her copies of it do together. When she picks up an item, its sprite shows. The bar sits right under the time that it belongs to, at the top.
- **Growth within a run:** chests only, with no experience or level-ups. Chests cost only the time to thaw them, and give items that stack, like roguelike-shooter items. The relationship items are these items.
- **Score:** survival time. Her best time is the headline number. Laps reached and enemies defeated show as small stats.
- **Between runs:** a memory album. Finding an item for the first time unlocks its page, which shows the item, its name, and its effect. There's no backstory text. The album also holds the intro note and, once earned, the cabin cutscene.

## Art and audio

Pixel art. The items have finer pixels than the rest of the game, so that small things such as a necklace or a plate of food can be read: an item is 32 by 32 pixels, and one of its pixels is half a pixel of a character.

Art pipeline: a subagent on the most capable available model draws the sprites as data in the codebase. It runs a self-checking loop: render each sprite to an image, look at it, grade it against a rubric (reads as the intended object at game scale, consistent palette and outline, matches the description in this doc), and redraw until the grade reaches at least 7/10. Emily reviews the results.

Effects: the screen shakes and flickers red when she loses more than 15 health in under 2 seconds. A pickup throws sparks, and power surges round her: a column of light on her and a shock wave over the ground, which hurts nobody. Confetti and stars fly round the banner of the item. The open portal is a whirlpool of violet light, 48 units wide, in pixels half as large as those of a character. Its glow pulses once in 2.2 seconds, and small sparks drift in from round it and wind into the middle. At a portal the run holds still for 0.65 seconds while a violet whirl grows out of the portal and pulls her in. It then opens on the new level, where she lands and the power of the gift surges. The hearts that heal her hover over their shadow, and glow with each beat. An enemy that burns has an animated flame, and one that bleeds loses drops and leaves a trail. The red never flashes more than 3 times a second, and a phone that asks for reduced motion gets no shake, no flicker, no shock wave, and no confetti, the hearts and the portal hold still, and at a portal the view only fades to violet and back.

Audio: retro sound effects only, with no music. A mute button.

## Presentation and gifting

No gate: the game is public at its unlisted URL. Personal details stay light: first names or nicknames only, with no surnames, addresses, or exact dates.

Gift moment: the first launch opens with a short personal note from Emily, then a Play button. The note is shown once and can be reread from the album. Before the first run, one screen shows the three controls in moving pictures: a thumb that slides, flicks, or holds still, and what she does. A computer shows the keys. The pause menu opens it again. Claude writes a first draft of the note; Emily rewrites it in her own voice before Christmas.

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
| 2026-12-09 | The look of nine items, in the notes of the item table | Emily's answers in an interview before they were drawn |
| 2026-12-09 | The Kaiserschmarrn stays as drawn in its paper tray | Emily's call |
| 2026-12-09 | Dresden gets three landmarks: the Frauenkirche, the crown gate of the Zwinger, and the Semperoper. This changes the rule against landmarks. | Emily's call |
| 2026-12-09 | The suburb gets roads, two kinds of single-family homes (colonial and ranch, run-down), gas stations, and grocery stores | Emily's call |
| 2026-12-09 | Buildings are solid. The yard of the Zwinger can be entered, and she walks under the roof of a gas station, which turns see-through. | Emily's call |
| 2026-12-09 | The reckless cars drive on the roads | Emily's call |
| 2026-12-09 | The yard of the Zwinger has an opening in every wall | Project manager's choice: with one gate, the yard would be a room that no snowman reaches. For Emily to confirm by play |
| 2026-12-09 | Concept change: no infinite maps. Each biome is one designed level of about 1200 by 1200 units that wraps around. The portal opens at a designed spot after the 3 minutes. | Emily's call |
| 2026-12-09 | The contents of the four levels, in "Levels" | Emily's answers in an interview |
| 2026-12-09 | Claude designs each level, and Emily approves a picture of its map before it is built | Emily's call |
| 2026-12-09 | The cutscene may use joint sprites of the two of them: holding hands, a hug, cuddling under the blanket | Emily's call |
| 2026-12-09 | The necklace sprite stays one open heart of gold. The real necklace is two-tone, and Emily stopped a redraw after its photo. | Emily's call |
| 2026-12-09 | The lake gets thin ice on 70% of its ice. It cracks under her and falls apart 2 seconds after it reaches 0. A color-coded map layer holds the state of the ice. | Emily found the lake barren |
| 2026-12-09 | Dresden gets cobblestone streets and plazas, tram rails, the Kreuzkirche, more market stalls, and a Zwinger as large as the market plaza | Emily's look at the first map |
| 2026-12-09 | The roads of the suburb curve. The gas station is larger, and its pumps explode. | Emily's look at the first map |
| 2026-12-09 | The forest gets many more branches and a river that winds | Emily's look at the first map |
| 2026-12-09 | Thin ice never freezes again. A pump blast kills every enemy that it hits. The tram drives as a moving wall with no damage. | Emily's call |
| 2026-12-09 | The ice shows its state pixel by pixel from a map layer, not in square cells | Emily's look at the first build |
| 2026-12-09 | A fourth enemy, the wolf: fast, it stops near her, gets ready for 1 second, and leaps. At most 4 at the same time. | Emily's call |
| 2026-12-26 | The timer counts down to the portal, with a progress bar. The survival time stays the score | Emily's call, after the release |
| 2026-12-26 | The sprite of an item shows at every pickup, and the items she holds show only in the pause menu for now | Emily's call, after the release |
| 2026-12-26 | Thin ice breaks very quickly, so that she is always on the move | Emily's call, after the release |
| 2026-12-26 | A dash keeps its momentum: she walks on in its direction until she changes it | Emily's call, after the release |
| 2026-12-26 | A tram has 3 to 5 wagons, each as long as the tram was before | Emily's call, after the release |
| 2026-12-26 | All enemies get stronger at several points of the countdown | Emily's call, after the release |
| 2026-12-26 | The buildings and the wolf get sprites that look 3D | Emily's call, after the release |
| 2026-12-26 | Hail comes often and lands only inside the view | Emily's call, after the release |
| 2026-12-26 | The powers are speed with 2:00 left, health with 1:00 left, and damage with 0:30 left. Random gusts go on during the hunt | Project manager's starting choice, for Emily to tune by play |
| 2026-12-26 | Three new rare items: the air fryer, the women's razor, and the lint roller | Emily's call. The tier of the razor is the project manager's choice, from "like the air fryer" |
| 2026-12-26 | 12 sprites of her for the directions, and effects for heavy hits, pickups, fire, and blood | Emily's call |
| 2026-12-26 | The ending shows the two of them from behind, her head on Emily's lap, with the TV above the fireplace | Emily's call |
| 2026-12-26 | The bar of the stage sits under the time. In landscape the banner of an item sits at the right, because it has no room above her | Project manager's choice, for Emily to confirm by play |
| 2026-12-26 | A fifth level, Sandy Hook in New Jersey, that approximates the real map. Shallow water is walkable. Deer, needle trees, and fast elves that attack with daggers | Emily's call |
| 2026-12-26 | Sandy Hook is the fourth stage, so that the suburb stays the finale before the cabin. Lap 1 takes about 3 minutes more, and the suburb starts one step of difficulty higher (60 seconds of the difficulty clock). The deer are harmless. The dagger elf replaces the elf that throws in this level. All numbers are starting points | Claude's starting choices, for Emily to confirm by play |
| 2026-12-27 | Three rare hunters that keep up with her: the Tinsel Snake at 2:30, the Yule Cat at 1:30, and Krampus at 0:45. The marks lie between the enemy powers, so that two spikes never meet | Emily's call. The numbers are starting points |
| 2026-12-27 | Three more hunters for each map, 15 in all, each with a move of its own | Emily's call. Which ones, their moves, and the numbers are Claude's starting choices, for Emily to tune by play. The chance at a mark stays 35%, so that hunters stay rare |
| 2026-12-28 | The run holds still for a card with a picture of how to beat a hunter, the first time each of the 18 comes into view | Emily's call. Once ever for each kind, and not once a run, is Claude's choice, so that it does not interrupt her again |
| 2026-12-28 | There is always at least one chest on the map, from the moment she spawns | Emily's call |
| 2026-12-28 | Every environmental hazard takes at least 10 health a second or 20 a hit: hail and corrosion clouds take 10 a second, and clocks, nails, cars, falls through the ice, and pump blasts take 20. The curl still cuts it | Emily's call. Claim forms count as enemies, because snowballs defeat them, and stay as they were: Claude's reading |
| 2026-12-28 | She shows in four directions only, each with a run, in place of the 12 sprites. On a diagonal she snaps to the closest one | Emily's call |
| 2026-12-28 | The banner of an item is always in the middle of the view. Confetti flies round it, and a power surge shows round her in place of the small sprite over her head | Emily's call. In landscape the banner may cover her while it shows |
| 2026-12-28 | The pause menu says what each item does, for all her copies of it together | Emily's call |
| 2026-12-28 | An animation of the passage through a portal | Emily's call. The whirl, and that the run holds still for its first half, are Claude's choice |
| 2026-12-28 | A short notice at each milestone of the countdown says what changes, and the open portal gets a very loud one | Emily's call. The words, the 4 seconds, and the effects are Claude's starting choice |
| 2026-12-28 | Thin ice breaks 50% faster, under a stand and under a held curl | Emily's call. It replaces the 2 to 3 seconds of a held curl |
| 2026-12-28 | A healing treat is a little glowing heart that hovers and beats, in place of the red and white candy | Emily's call. With reduced motion it holds still: Claude's choice |
| 2026-12-28 | A new item, the heated blanket: armor that takes a flat 3 damage off each hit, and nothing off a hazard | Emily's call. Claude's choices: it is rare, copies add up, a hit can go down to 0, it counts before the curl, and the hazards are those of the "environmental hazard" row above. The steady drain of an enemy that touches her is not a hit, so it stays as it was |
| 2026-12-28 | An enemy that hits her while she is curled up is dazed for 3 to 5 seconds each time, with an animation of confusion over its head | Emily's call. Claude's choices: the time is random in that range, the thrower of a shot is dazed too, a dazed enemy hurts nobody, a dazed gull steals no dash, and the Yule Cat is still fooled in place of a hit. With reduced motion the stars hold still |
| 2026-12-28 | The text of the HUD has four times as many pixels, at the same size | Emily's call. That it stays a pixel font is Claude's reading |
| 2026-12-28 | Boulders come in seven kinds, up to 48 units wide, with a solid look and finer pixels, in the forest, on the lake, and in Sandy Hook | Emily's call. The kinds, their places, and the circle of standing stones are Claude's choices |
| 2026-12-28 | The biggest gust of hail is now the smallest, and the biggest is 3 times that. The hail falls 2 seconds after its cloud shows, not 3. New drawings: a storm cloud that rolls, and stones that fall, break, and lie | Emily's call. The hunting gust grows to the new smallest size, and no gust is wider than the view: Claude's choices |
| 2026-12-28 | The nails of the suburb stand point up, like spikes: larger, in four shapes, with rust and a glint | Emily's call to improve the look of the spikes. The shapes and the glint are Claude's choice, and the reach and the damage stay the same. With reduced motion they do not glint |
| 2026-12-28 | The open ground of every map shows traces that tell what happened there | Emily's call: coherent stories, not random noise, and nothing that blocks her. The stories are Claude's choices |
| 2026-12-28 | Dresden is at night, lit by its windows, decorations, and lamps. Dim, but not pitch dark | Emily's call. That shots, warnings, and pickups keep their full brightness is Claude's choice |
| 2026-12-28 | The ending: a logo animation on the TV over and over, headpats and hair play, the greeting "Merry Christmas my dearest" with a heart, and a button "Play next lap" that fades in | Emily's call. Claude's choices: the logo is of a made-up service, "End run" stays beside the button in place of the "Keep going?" prompt, a tap jumps to the greeting, and the room plays on until she picks |
| 2026-12-29 | A new look for the portal: larger, in finer pixels, with a glow that pulses and sparkling particles that are slowly pulled in | Emily's call. Claude's choices: the whirlpool, its size of 48 units, and that its reach grows from 10 to 16 units, so that she steps over the rim before she goes in. With reduced motion it is a still picture |
| 2026-12-29 | Each mark of the countdown always brings its hunter of the map, so all three come before the portal opens. One that still lives holds back none, and she handles several at the same time | Emily's call. It replaces the 35% chance and the limit of one alive. Claude's choices: the snake, the cat, and Krampus stay rare and follow with a chance of 12%, about as often as before, and each hunter off the screen has its own arrow |
| 2026-12-29 | The aim is gone, by thumb and by mouse, and the whole screen steers her. A flick dashes the way it goes, and a thumb held still curls her, in place of the double tap and the curl button | Emily's call to drop the aim, and to use gestures in place of buttons. The two gestures, the joystick under the thumb, and the charge ring round her are Claude's suggestions, for Emily to judge by play. She can no longer throw at a branch or a pump on purpose: her throws hit them only on the way to an enemy |
| 2026-12-29 | A short screen before the first run shows the gestures in pictures, and a button in the pause menu opens it again | Emily's call. It takes the place of the two hint banners of the first run and of the lines in the pause menu. Claude's choices: it shows once to everyone, also to those who played before, and with reduced motion the pictures hold still |
| 2026-12-29 | Presents are frozen, and she thaws one by staying in the ring round it: 4 seconds, and 2 more for each one thawed in the stage | Emily's call, because a chest that is always on the map gave too many items. The ring looks like Christmas lights: Emily's call. Claude's choices: the size of the ring, that curling up stops the thawing, that the ice does not grow back, and that the present of a hunter is not frozen |
| 2026-12-29 | Each stage ends with a boss of its own, and the portal opens only when it falls. Two shrines on each map: one gives a golden key, the other calls a hunter twice as strong that leaves a locked present with a legendary item | Emily's call, with fights like souls-likes, bullet hells, and Risk of Rain 2, bosses larger than all other enemies, and pixel art in high resolution. Claude's choices: the five bosses, their attacks and numbers, the spots of the shrines, and that the warnings of a strong hunter are not shorter |
