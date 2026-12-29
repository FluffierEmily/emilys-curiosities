// All balance numbers. One world unit is one base pixel.
import type { BoulderKind } from './types.ts';

/** Longest side of the largest view the engine may show, in world units. */
export const MAX_VIEW_LONG = 400;
/** Shortest side of the largest view the engine may show, in world units. */
export const MAX_VIEW_SHORT = 200;
/** Distance from her at which snowmen appear. Outside the largest view in any orientation. */
export const SPAWN_RADIUS = 236;

/** Longest step `step` simulates; larger dt values are clamped. */
export const MAX_STEP = 0.1;

/** Player collision radius. */
export const PLAYER_RADIUS = 5;
/** Player speed at full input, units per second. */
export const PLAYER_SPEED = 60;
/** Player starting and maximum health. */
export const PLAYER_MAX_HEALTH = 100;

/** Seconds between snowballs. */
export const FIRE_INTERVAL = 0.5;
/** Snowballs only target enemies this close to the player. */
export const FIRE_RANGE = 90;
/** Snowball speed, units per second. */
export const SNOWBALL_SPEED = 160;
/** Snowball collision radius. */
export const SNOWBALL_RADIUS = 2;
/** Damage dealt by one snowball. */
export const SNOWBALL_DAMAGE = 1;
/** Seconds before a missed snowball disappears. */
export const SNOWBALL_LIFETIME = 1.5;

/** Snowman collision radius. */
export const SNOWMAN_RADIUS = 6;
/** Snowman health at time zero. */
export const SNOWMAN_BASE_HEALTH = 2;
/** Extra snowman health per second of survival time. */
export const SNOWMAN_HEALTH_PER_SECOND = 0.01;
/** Snowman speed at time zero, units per second. */
export const SNOWMAN_BASE_SPEED = 16;
/** Extra snowman speed per second of survival time. */
export const SNOWMAN_SPEED_PER_SECOND = 0.04;
/** Snowman speed ceiling, units per second. */
export const SNOWMAN_MAX_SPEED = 50;
/** Health lost per second for each snowman touching the player. */
export const SNOWMAN_CONTACT_DPS = 3;
/** Most enemies whose touch counts at the same time; the rest touch for free. */
export const CONTACT_LIMIT = 3;

/** Extra snowman health per second squared of survival time. */
export const SNOWMAN_HEALTH_PER_SECOND_SQUARED = 0.0002;
/** Spawns per second at time zero. */
export const SPAWN_RATE_BASE = 0.3;
/** Extra spawns per second for each second of survival time. */
export const SPAWN_RATE_PER_SECOND = 0.008;
/** Extra spawns per second for each second squared of survival time. */
export const SPAWN_RATE_PER_SECOND_SQUARED = 0.00008;
/** Most live snowmen at time zero. */
export const ENEMY_CAP_BASE = 25;
/** Extra live snowmen allowed per second of survival time. */
export const ENEMY_CAP_PER_SECOND = 0.06;
/** Extra live snowmen allowed per second squared of survival time. */
export const ENEMY_CAP_PER_SECOND_SQUARED = 0.00035;
/** Hard ceiling on live snowmen. */
export const MAX_ENEMIES = 200;
/** Times a snowman draws a new angle on the ring when another snowman holds the spot. */
export const SPAWN_RING_TRIES = 4;
/** Snowmen farther than this from her return to the spawn ring, in units. */
export const DESPAWN_RADIUS = 550;
/** Push-apart passes per step. */
export const SEPARATION_PASSES = 24;
/** Overlap, in units, that the push-apart pass ignores. */
export const SEPARATION_TOLERANCE = 0.3;
/** Extra distance, in units, within which snowmen count as a close pair. */
export const SEPARATION_PAIR_MARGIN = 8;
/** Push-apart strength; above 1 resolves crowds in fewer passes. */
export const SEPARATION_STIFFNESS = 1.4;

/** Seconds a snowman flashes after a snowball hits it. */
export const HIT_FLASH = 0.12;

/** Distance of one dash, in units. */
export const DASH_DISTANCE = 36;
/** Seconds one dash lasts. She takes no contact damage in this time. */
export const DASH_DURATION = 0.15;
/** Dashes she can hold at the start. */
export const DASH_MAX_CHARGES = 1;
/** Seconds for a spent dash charge to return. */
export const DASH_RECHARGE = 3;

/** Seconds to fill the curl charge from 0 to 1. */
export const CURL_CHARGE_TIME = 1.2;
/** Share of contact damage that a curled-up she takes. */
export const CURL_DAMAGE_TAKEN = 0.25;
/** Seconds that an enemy is dazed each time that it hits her while she is curled up: a random time between these. */
export const STUN_MIN = 3;
export const STUN_MAX = 5;
/** Reach of the push after an empty curl, in units. */
export const CURL_BURST_RADIUS_MIN = 18;
/** Reach of the push after a full curl, in units. */
export const CURL_BURST_RADIUS_MAX = 50;
/** Distance a snowman at her side is pushed after an empty curl, in units. */
export const CURL_BURST_FORCE_MIN = 8;
/** Distance a snowman at her side is pushed after a full curl, in units. */
export const CURL_BURST_FORCE_MAX = 28;
/** Seconds that `burstTimer` runs after a curl, for drawing the push. */
export const CURL_BURST_DURATION = 0.3;

/** Seconds from the start, and from each chest, to the next chest: the shortest. */
export const CHEST_INTERVAL_MIN = 20;
/** Seconds to the next chest: the longest. */
export const CHEST_INTERVAL_MAX = 30;
/** Nearest distance from her at which a chest appears, in units. */
export const CHEST_DISTANCE_MIN = 200;
/** Farthest distance from her at which a chest appears, in units. */
export const CHEST_DISTANCE_MAX = 400;
/** Most chests that exist at the same time. */
export const CHEST_LIMIT = 3;
/** At the limit, a chest farther from her than this may be removed for a new one, in units. */
export const CHEST_REMOVE_DISTANCE = 600;
/** Chest collision radius. */
export const CHEST_RADIUS = 8;
/** Reach of the ring round a frozen present, in units. It thaws while she is inside. */
export const THAW_RADIUS = 36;
/** Seconds that the first frozen present of a stage takes to thaw. */
export const THAW_TIME = 4;
/** Seconds that each present she has thawed in the stage adds to the next ones. */
export const THAW_TIME_STEP = 2;
/** On the lake, thin ice stays this far from the middle of a frozen present, in units. */
export const THAW_SAFE_GROUND = 16;
/** She wakes a shrine when she stays this near to it, in units, for this many seconds. */
export const SHRINE_RADIUS = 16;
export const SHRINE_WAKE = 1.2;
/** Seconds that the barrier of the survival shrine holds, and its reach in units. */
export const SHRINE_SECONDS = 20;
export const BARRIER_RADIUS = 88;
/** Enemies a second that come through the barrier at the start, and how many more at its end. */
export const SHRINE_SPAWN_RATE = 0.7;
export const SHRINE_SPAWN_GROWTH = 1.1;
/** A hunter of the battle shrine has so many times the health, damage, speed, and rate of attack. */
export const ELITE_SHARE = 2;
/** Its body and its drawing are larger by this. */
export const ELITE_SIZE = 1.35;

/** A full blast of the curl hurts a boss as much as so many snowballs. */
export const BLAST_BOSS_HITS = 10;
/** Seconds between the notice of a boss and its landing, and how far above her it lands. */
export const BOSS_WARN = 2.6;
export const BOSS_DISTANCE = 88;
/** Trees and branches this near to its landing break. */
export const BOSS_CLEARS = 130;
/** Every boss is larger than every other enemy, also than a hunter of a shrine. */
export const BOSS_RADIUS = { stag: 19, clock: 21, dragon: 16, kraken: 23, truck: 21 } as const;
/** The fixed part of its health: in the first stage, and the power with which it grows with the stage. */
export const BOSS_HEALTH = 170;
export const BOSS_HEALTH_GROWTH = 2.1;
/** The part that follows her: the seconds that her snowballs would need if all of them hit. */
export const BOSS_SECONDS = 38;
/** Seconds between two attacks, and the share of it after half of its health. */
export const BOSS_PAUSE = { stag: 1.3, clock: 1.1, dragon: 1.4, kraken: 1.5, truck: 1.4 } as const;
export const BOSS_HURRY = 0.8;
/** Seconds in which it stands open at half of its health, and what a snowball does to it then. */
export const BOSS_STAGGER = 2.6;
export const BOSS_OPEN = 1.5;
/** Seconds from its fall to the portal, and the hearts it leaves. */
export const BOSS_FALL = 1.8;
export const BOSS_TREATS = 6;
/** Farther than this it catches up, so many times as fast. */
export const BOSS_FAR = 170;
export const BOSS_CATCH_UP = 2.5;
/** Damage of a hit, before the lap and the last power of the enemies. */
export const BOSS_HEAVY_DAMAGE = 16;
export const BOSS_BEAM_DAMAGE = 10;
export const BOSS_TOUCH_DAMAGE = 6;
export const BULLET_DAMAGE = 7;
export const POOL_DAMAGE = 5;
/** Seconds after a hit in which the boss can't hit her again. */
export const BOSS_GRACE = 0.5;
/** Share of the enemies that still come during the fight, and the most of them. */
export const BOSS_SPAWN_SHARE = 0.15;
export const BOSS_ENEMY_CAP = 6;
export const BULLET_RADIUS = 3;
/** Share of her own radius that a bullet has to reach. Her sprite is wider than what can be hit. */
export const BULLET_FORGIVES = 0.55;
export const BULLET_LIFE = 4;
export const BULLET_LIMIT = 260;
/** Seconds that a bullet hangs in the air when time stops. */
export const BULLET_HOLD = 1;
export const BURST_SPEED = 62;
export const BURST_BULLET = { ice: 'icicle', light: 'tick', stamp: 'letter', tentacle: 'drop', ink: 'ink', fire: 'spark', run: 'spark' } as const;
/** Seconds that a strike shows. */
export const STRIKE_SHOWS = 0.28;
export const WAVE_SPEED = 115;
/** Half the width of the ring of a wave. */
export const WAVE_BAND = 4;
/** Units a second by which the whirlpool pulls her. */
export const WHIRL_PULL = 26;

/** Chance that a chest gives a common item. */
export const CHEST_COMMON_CHANCE = 0.7;
/** Chance that a chest gives a rare item. A legendary takes the rest. */
export const CHEST_RARE_CHANCE = 0.25;

/** Chance of a treat for each point of the full health of a defeated enemy; the chance is at most 1. */
export const TREAT_CHANCE_PER_HEALTH = 0.1;
/** Health that a treat gives. */
export const TREAT_HEAL = 5;
/** Most treats on the field at once; a defeat drops none while the field is full. */
export const TREAT_LIMIT = 30;
/** Distance from her, in units, inside which a treat flies to her while her health is below the maximum. */
export const TREAT_MAGNET_REACH = 40;
/** Speed of a treat in the magnet, in units a second. */
export const TREAT_MAGNET_SPEED = 160;
/** Seconds before a treat disappears. */
export const TREAT_LIFE = 30;
/** Treat collision radius. */
export const TREAT_RADIUS = 4;

/** Mocha: move speed share added by each copy. */
export const MOCHA_SPEED = 0.15;
/** Mate: move speed share added by each copy. */
export const MATE_SPEED = 0.25;
/** Sprouts: maximum health, and the health she heals, for each copy. */
export const SPROUTS_HEALTH = 25;
/** Merci chocolates: damage share added by each copy. */
export const MERCI_DAMAGE = 0.25;
/** Potato-carrot salad: fire rate share added by each copy. */
export const SALAD_FIRE_RATE = 0.2;
/** Weights: units that a snowball pushes its target back, for each copy. */
export const WEIGHTS_KNOCKBACK = 6;
/** Kaiserschmarrn: damage share added by each copy. */
export const KAISERSCHMARRN_DAMAGE = 1;
/** Moro de guandules: fire rate share added by each copy. */
export const MORO_FIRE_RATE = 0.5;
/** Christmas PJs: health regained per second by each copy. */
export const PJS_REGEN = 1;
/** Air fryer: seconds that a hit enemy burns, and the damage a second for each copy, as a share of a snowball's. */
export const BURN_TIME = 3;
export const BURN_DAMAGE = 0.6;
/** Women's razor: seconds that a hit enemy bleeds, and the damage a second for each copy, as a share of a snowball's. */
export const BLEED_TIME = 5;
export const BLEED_DAMAGE = 0.4;
/** Lint roller: degrees between two snowballs of one throw. */
export const LINT_ROLLER_ANGLE = 10;
/** Heated blanket: damage that each copy takes off each hit of an enemy. */
export const HEATED_BLANKET_ARMOR = 3;
/** Ricky & Blue: share of its maximum health that a full charge of the curl blast takes from each snowman in reach. Less charge takes this times the square of the charge. */
export const BLAST_DAMAGE = 0.6;
/** Ricky & Blue: share that each copy adds to the blast reach. */
export const BLAST_REACH_PER_COPY = 0.25;
/** Ricky & Blue: share that the first copy adds to the blast force. */
export const BLAST_FORCE_BONUS = 0.5;
/** Ricky & Blue: she gets a copy each time her damage taken passes another multiple of this. */
export const RICKY_BLUE_DAMAGE_STEP = 100;

/** Snowmen this close to her at a revive are pushed back, in units. */
export const REVIVE_RADIUS = 40;
/** Distance that a revive pushes those snowmen back, in units. */
export const REVIVE_PUSH = 40;
/** Seconds after a revive in which she takes no damage. */
export const REVIVE_PROTECTION = 1;

/** Seconds of stage time until the portal opens. */
export const STAGE_DURATION = 180;
/** Stage times at which all enemies get stronger: 2:00, 1:00, and 0:30 left on the countdown. */
export const ENEMY_POWER_TIMES = [60, 120, 150] as const;
/** First power: walking speed, times this. The speed ceilings stay. */
export const ENEMY_POWER_SPEED = 1.25;
/** Second power: health of the enemies alive and of the new ones, times this. */
export const ENEMY_POWER_HEALTH = 1.25;
/** Third power: damage of a touch, a shot, a leap, and a form, times this. */
export const ENEMY_POWER_DAMAGE = 1.2;
/** Most health a second that all touching enemies take together, before lap scaling. */
export const CONTACT_MAX_DPS = 10;
/** Portal collision radius. It is smaller than the drawing, so that she steps over the rim before she goes in. */
export const PORTAL_RADIUS = 16;
/** Seconds without damage after she arrives in a new stage. */
export const PORTAL_PROTECTION = 2;
/** Seconds of difficulty clock that each finished stage adds. */
export const STAGE_DIFFICULTY_STEP = 60;
/** Share that enemy health and damage grow by for each lap after the first. */
export const LAP_SCALING = 0.25;

/** Gingerbread speed, as a share of the snowman speed. */
export const GINGERBREAD_SPEED = 1.15;
/** Gingerbread speed ceiling, units per second. */
export const GINGERBREAD_MAX_SPEED = 57;
/** Gingerbread health, as a share of the snowman health. */
export const GINGERBREAD_HEALTH = 0.6;
/** Gingerbread touch damage, as a share of the snowman touch damage. */
export const GINGERBREAD_CONTACT = 0.75;
/** Elf speed, as a share of the snowman speed. */
export const ELF_SPEED = 0.9;
/** Elf health, as a share of the snowman health. */
export const ELF_HEALTH = 0.5;
/** An elf walks until it is this far from her, in units. */
export const ELF_STAND_DISTANCE = 80;
/** Seconds between the throws of an elf. */
export const ELF_THROW_INTERVAL = 3;
/** Most elves alive at the same time; the next one spawns as a snowman. */
export const ELF_MAX = 6;
/** Shot speed, units per second. */
export const SHOT_SPEED = 80;
/** Seconds before a shot that misses disappears. */
export const SHOT_LIFETIME = 2.5;
/** Shot collision radius. */
export const SHOT_RADIUS = 2;
/** Damage of one shot, before lap scaling. */
export const SHOT_DAMAGE = 8;

/** Chance that a new enemy is a gingerbread, an elf, or a dagger elf in each biome. A snowman takes the rest. */
export const BIOME_MIX = {
  forest: { gingerbread: 0.2, elf: 0.1, daggerElf: 0 },
  lake: { gingerbread: 0.25, elf: 0.2, daggerElf: 0 },
  dresden: { gingerbread: 0.3, elf: 0.25, daggerElf: 0 },
  sandyHook: { gingerbread: 0.2, elf: 0, daggerElf: 0.3 },
  suburb: { gingerbread: 0.3, elf: 0.3, daggerElf: 0 },
} as const;

/** Dagger elf speed, units per second, at every time of the run. A little faster than she walks. */
export const DAGGER_SPEED = 66;
/** Dagger elf health, as a share of the snowman health. */
export const DAGGER_HEALTH = 0.5;
/** Most dagger elves alive at the same time; the next one spawns as a snowman. */
export const DAGGER_MAX = 5;
/** Most dagger elves that raise their daggers or stab at the same time; the others wait where they stopped. */
export const DAGGER_BUSY_MAX = 2;
/** A dagger elf stops this far from her, centre to centre, in units, and raises its daggers. */
export const DAGGER_STAND_DISTANCE = 16;
/** Seconds that it holds the daggers up before the stab. The aim is fixed when they go up. */
export const DAGGER_READY_TIME = 0.45;
/** Length of the lunge of a stab, in units, and the seconds that it takes. */
export const DAGGER_LUNGE = 24;
export const DAGGER_STAB_TIME = 0.12;
/** Units that the blades reach past its body. */
export const DAGGER_REACH = 3;
/** Seconds that it rests after a stab. */
export const DAGGER_REST_TIME = 1.2;
/** Damage of a stab that lands, before lap scaling. */
export const DAGGER_DAMAGE = 5;

/** Deer collision radius. */
export const DEER_RADIUS = 6;
/** A deer runs when she or an enemy is this near, in units. */
export const DEER_FLEE_RANGE = 55;
/** Speed of a running deer, units per second. */
export const DEER_SPEED = 95;
/** Seconds that a deer runs after it last saw something near. */
export const DEER_RUN_TIME = 1.2;

/** Wolf speed, units per second, at every time of the run. */
export const WOLF_SPEED = 70;
/** A wolf stops this far from her, in units, and gets ready. */
export const WOLF_STAND_DISTANCE = 40;
/** Seconds that a wolf stands and gets ready before the leap. */
export const WOLF_READY_TIME = 1;
/** The aim is fixed this many seconds before the leap. */
export const WOLF_AIM_LEAD = 0.3;
/** Length of a leap, in units. */
export const WOLF_LEAP_DISTANCE = 80;
/** Seconds that a leap takes. */
export const WOLF_LEAP_TIME = 0.25;
/** Seconds that a wolf rests after a leap. */
export const WOLF_REST_TIME = 1.2;
/** Damage of a leap that touches her, before lap scaling. */
export const WOLF_DAMAGE = 12;
/** Wolf health, as a share of the snowman health. */
export const WOLF_HEALTH = 1.5;
/** Chance that a new enemy is a wolf, in every biome. It comes out of the snowman share. */
export const WOLF_SHARE = 0.04;
/** No wolf spawns before this many seconds of the run. */
export const WOLF_FIRST_TIME = 45;
/** Most wolves alive at the same time; the next one spawns as a snowman. */
export const WOLF_MAX = 4;
/** Most wolves that get ready or leap at the same time; a third waits where it stopped. */
export const WOLF_BUSY_MAX = 2;

/** Stage times at which the hunters of the map come, one at each: 2:30, 1:30, and 0:45 left on the countdown. Between the enemy powers. */
export const HUNTER_TIMES = [30, 90, 135] as const;
/** Chance that the snake, the cat, or Krampus follows the hunter of the map at its time. */
export const HUNTER_EXTRA_CHANCE = 0.12;
/** Seconds between the warning and the arrival. */
export const HUNTER_WARN = 2;
/** Hunter health, as a share of the snowman health. */
export const HUNTER_HEALTH = {
  tinselSnake: 2, yuleCat: 4, krampus: 6,
  rollingWreath: 2, nutcracker: 4, oldFir: 6,
  icePike: 2, fluShot: 3, iceResurfacer: 5,
  finalNotice: 2, rubberStamp: 4, moravianStar: 5,
  gullThief: 1.5, captainKidd: 4, lightKeeper: 5,
  jumperCables: 2, mechanic: 4, lemon: 6,
} as const;
/** Hunter collision radius. */
export const HUNTER_RADIUS = {
  tinselSnake: 6, yuleCat: 8, krampus: 9,
  rollingWreath: 7, nutcracker: 7, oldFir: 8,
  icePike: 7, fluShot: 6, iceResurfacer: 10,
  finalNotice: 6, rubberStamp: 8, moravianStar: 8,
  gullThief: 6, captainKidd: 7, lightKeeper: 7,
  jumperCables: 6, mechanic: 7, lemon: 10,
} as const;
/** Farther from her than this, in units, a hunter starts to sprint, so that she can't just walk away from it. */
export const HUNTER_SPRINT_DISTANCE = 110;
/** It sprints until it is this near, so near that its attack still reaches her when she walks straight away. */
export const HUNTER_SPRINT_END = {
  tinselSnake: 0, yuleCat: 30, krampus: 40,
  rollingWreath: 40, nutcracker: 60, oldFir: 60,
  icePike: 30, fluShot: 35, iceResurfacer: 60,
  finalNotice: 60, rubberStamp: 40, moravianStar: 80,
  gullThief: 35, captainKidd: 60, lightKeeper: 65,
  jumperCables: 25, mechanic: 65, lemon: 40,
} as const;
/** A hunter that has come no closer for this many seconds, and is farther than this, starts again on the spawn ring. */
export const HUNTER_LOST_TIME = 5;
export const HUNTER_LOST_DISTANCE = 100;
/** Speed of the sprint, as a share of her walking speed. */
export const HUNTER_SPRINT = 1.3;

/** Tinsel snake speed on its way toward her, as a share of her walking speed. */
export const SNAKE_SPEED = 1.05;
/** Widest angle that it swings off its way, in radians, and how fast it swings, in radians a second. */
export const SNAKE_SWING = 0.9;
export const SNAKE_SWING_RATE = 5;
/** Seconds that it stays wrapped round her, and the share of her walking speed in that time. */
export const SNAKE_WRAP_TIME = 2;
export const SNAKE_SLOW = 0.6;
/** Damage of a wrap, before lap scaling. */
export const SNAKE_DAMAGE = 3;
/** Seconds that it rests after a wrap. */
export const SNAKE_REST_TIME = 2;

/** Yule Cat speed, as a share of her walking speed. */
export const CAT_SPEED = 0.9;
/** It stops this far from her, in units, and crouches. */
export const CAT_STAND_DISTANCE = 60;
/** Seconds that it crouches. The aim is fixed `CAT_AIM_LEAD` seconds before the pounce. */
export const CAT_READY_TIME = 0.8;
export const CAT_AIM_LEAD = 0.25;
/** Length of a pounce at her first walking speed, in units, and the seconds that it takes. */
export const CAT_POUNCE_DISTANCE = 90;
export const CAT_POUNCE_TIME = 0.3;
/** Damage of a pounce that touches her, before lap scaling. */
export const CAT_DAMAGE = 12;
/** Seconds that it rests after a pounce. */
export const CAT_REST_TIME = 1.5;
/** Seconds that it sniffs at her when she is curled up, then the seconds and the speed at which it wanders off. */
export const CAT_SNIFF_TIME = 0.8;
export const CAT_WANDER_TIME = 6;
export const CAT_WANDER_SPEED = 25;
/** Seconds that it takes to go up in a jump, or down. For the drawing. */
export const CAT_LIFT_TIME = 0.15;

/** Krampus speed, as a share of her walking speed. */
export const KRAMPUS_SPEED = 0.95;
/** Krampus touch damage, as a share of the snowman touch damage. */
export const KRAMPUS_CONTACT = 2;
/** Seconds until his first chain, and between two chains. */
export const KRAMPUS_CHAIN_FIRST = 2;
export const KRAMPUS_CHAIN_INTERVAL = 5;
/** He throws when she is this near, in units: less than half the short side of the view, so that he is on the screen. */
export const KRAMPUS_CHAIN_RANGE = 80;
/** Seconds that he swings the chain first. The aim is fixed when he starts. */
export const KRAMPUS_READY_TIME = 0.7;
/** Length of the chain and its speed at her first walking speed, in units and units per second, and the radius of its hook. */
export const KRAMPUS_CHAIN_LENGTH = 130;
export const KRAMPUS_CHAIN_SPEED = 260;
export const KRAMPUS_CHAIN_RADIUS = 3;
/** Damage of the hook, before lap scaling. */
export const KRAMPUS_CHAIN_DAMAGE = 6;
/** Speed at which the chain pulls her, units per second, and the longest pull, in seconds. */
export const KRAMPUS_PULL_SPEED = 150;
export const KRAMPUS_PULL_TIME = 1;
/** Seconds that he rests after a chain. */
export const KRAMPUS_REST_TIME = 0.8;

// The hunters of the maps. Speeds are shares of her walking speed. Ranges are units, times are seconds,
// and damage is before lap scaling. A length and the speed of a thrown thing are for her first walking
// speed, and they grow with hers.

/** The wreath gets ready at `range`, and rolls at `speed` units a second with little steering. */
export const WREATH = { walk: 1.1, range: 65, ready: 0.45, speed: 135, time: 1.4, steer: 0.4, damage: 9, rest: 0.7 } as const;
/** The nutcracker runs down after `wound` seconds near her, and takes `weak` times the damage while it rests. */
export const NUTCRACKER = { speed: 1.15, damage: 7, interval: 1.2, wound: 8, rest: 3, weak: 3 } as const;
/** The fir stands still when she looks at it from within `range`. `sight` is the cosine of half her view. */
export const FIR = { speed: 1.3, range: 150, sight: 0.35, damage: 14, rest: 2.5 } as const;
/** The pike takes `weak` times the damage while it lies on the ice. */
export const PIKE = { speed: 1.1, range: 45, ready: 0.9, radius: 16, damage: 10, rest: 2.5, weak: 2 } as const;
/** The syringe fixes its aim `aimLead` seconds before each jab. */
export const FLU_SHOT = { speed: 0.95, range: 65, ready: 0.5, aimLead: 0.22, length: 95, time: 0.28, jabs: 3, damage: 6, rest: 2.8 } as const;
/** The machine turns `turn` radians a second. `front` is the cosine of half the angle that its plow covers. */
export const RESURFACER = { speed: 1.1, turn: 1.3, damage: 8, interval: 2, front: 0.4 } as const;
/** The letter gets faster by `growth` each second. */
export const NOTICE = { speed: 0.75, growth: 0.2, fastest: 1.8, damage: 8, rest: 1.5 } as const;
export const STAMP = { speed: 0.95, range: 65, ready: 0.8, radii: [15, 20, 26], damage: 8, rest: 2.2 } as const;
/** The star keeps `stand` units away. */
export const STAR = { speed: 1.05, stand: 75, range: 115, interval: 1.6, ready: 0.6, rays: 10, boltSpeed: 140, boltLife: 1.7, damage: 7, rest: 0.8 } as const;
/** The gull keeps a stolen dash for `keep` seconds, and circles her at `orbit`. */
export const GULL = { speed: 1.15, range: 60, ready: 0.5, length: 105, time: 0.4, damage: 4, rest: 1.5, keep: 7, orbit: 75 } as const;
/** Captain Kidd fires `shots` balls, one each `gap` seconds. A ball falls for `fall` seconds. */
export const KIDD = { speed: 0.95, stand: 80, range: 125, shots: 3, gap: 0.5, fall: 1, radius: 14, damage: 6, rest: 2.2 } as const;
/** The beam starts `start` radians beside her and turns `turn` radians a second. It turns back for her only when
 * she is less than `back` radians behind it. `spread` is its half width for each unit of length. */
export const KEEPER = { speed: 1.05, range: 90, walk: 0.7, near: 60, start: 1, ready: 0.7, time: 3.2, turn: 1.4, back: 0.3, length: 160, spread: 0.09, damage: 4, interval: 0.5, rest: 2 } as const;
/** The cables hold her from `range` until she is farther than `length`, and shock her after `time` seconds. */
export const CABLES = { speed: 1.1, range: 45, drag: 0.85, length: 72, time: 1.3, damage: 10, rest: 2 } as const;
export const WRENCH = { speed: 0.95, stand: 60, range: 95, interval: 1, ready: 0.6, length: 150, time: 0.65, damage: 7 } as const;
/** The lemon drives as the wreath does, and drops a puddle each `leak` seconds. */
export const LEMON = { walk: 1.05, range: 80, ready: 0.8, speed: 145, time: 1.5, steer: 0.5, damage: 13, rest: 1.8, leak: 0.22, puddle: 12, puddleLife: 5 } as const;
/** Radius of a ray of the star and of the wrench, for her. */
export const BOLT_RADIUS = 3;

/** An elf throws only while it is this close to her, in units. */
export const ELF_THROW_RANGE = 120;

/** Shortest seconds between ticking clocks (frozen lake). */
export const CLOCK_INTERVAL_MIN = 12;
/** Longest seconds between ticking clocks. */
export const CLOCK_INTERVAL_MAX = 18;
/** A clock lands within this distance of her, in units. */
export const CLOCK_DROP_RANGE = 40;
/** Seconds that a clock ticks before it bursts. */
export const CLOCK_WARN = 3;
/** Radius of the warning circle and of the burst, in units. */
export const CLOCK_RADIUS = 28;
/** Damage of a burst to her and to every enemy inside; hers grows with the lap. */
export const CLOCK_DAMAGE = 20;

/** Shortest seconds between swarms of claim forms (Dresden). */
export const FORMS_INTERVAL_MIN = 20;
/** Longest seconds between swarms of claim forms. */
export const FORMS_INTERVAL_MAX = 30;
/** Forms in one swarm. */
export const FORM_COUNT = 8;
/** Width of the spawn-ring arc that a swarm spreads over, in radians. */
export const FORM_ARC = 0.8;
/** Form speed, units per second; it does not grow with the clock. */
export const FORM_SPEED = 75;
/** Form health before lap scaling. */
export const FORM_HEALTH = 1;
/** Damage of a form that touches her; it is then gone. */
export const FORM_DAMAGE = 3;
/** Form collision radius. */
export const FORM_RADIUS = 4;

/** Shortest seconds between nail patches (suburb). */
export const NAILS_INTERVAL_MIN = 10;
/** Longest seconds between nail patches. */
export const NAILS_INTERVAL_MAX = 15;
/** Nails in one patch. */
export const NAIL_COUNT = 6;
/** Radius of a nail patch, in units. */
export const NAIL_PATCH_RADIUS = 30;
/** Nearest distance of a patch ahead of her, in units. */
export const NAIL_AHEAD_MIN = 40;
/** Farthest distance of a patch ahead of her, in units. */
export const NAIL_AHEAD_MAX = 80;
/** Nail collision radius. */
export const NAIL_RADIUS = 3;
/** Damage when she steps on a nail. */
export const NAIL_DAMAGE = 20;
/** Seconds that a nail lies. */
export const NAIL_LIFE = 30;

/** Shortest seconds between puddles of AC fluid. */
export const PUDDLE_INTERVAL_MIN = 15;
/** Longest seconds between puddles. */
export const PUDDLE_INTERVAL_MAX = 20;
/** Radius of a puddle, in units. */
export const PUDDLE_RADIUS = 22;
/** Nearest distance of a puddle from her, in units. */
export const PUDDLE_DISTANCE_MIN = 30;
/** Farthest distance of a puddle from her, in units. */
export const PUDDLE_DISTANCE_MAX = 70;
/** Seconds that a puddle lies. */
export const PUDDLE_LIFE = 12;
/** Share of her walking speed inside a puddle. A dash is not slowed. */
export const PUDDLE_SLOW = 0.6;

/** Radius of a corrosion cloud, in units. */
export const CLOUD_RADIUS = 18;
/** Seconds that a cloud lasts. */
export const CLOUD_LIFE = 5;
/** Health per second that a cloud takes while she stands in it. */
export const CLOUD_DPS = 10;

/** Shortest seconds between reckless cars. */
export const CAR_INTERVAL_MIN = 25;
/** Longest seconds between reckless cars. */
export const CAR_INTERVAL_MAX = 35;
/** Seconds that the line shows before the car drives. */
export const CAR_WARN = 2;
/** Car collision radius. */
export const CAR_RADIUS = 9;
/** Car speed, units per second. */
export const CAR_SPEED = 260;
/** Distance from her to each end of the line, in units. */
export const CAR_HALF_LENGTH = 300;
/** Damage of a car to her (grows with the lap) and to each enemy it touches. */
export const CAR_DAMAGE = 20;

/** A car picks among the roads that pass within this many units of her. */
export const CAR_ROAD_RANGE = 400;

/** Length of one wagon of a tram, along its line, in units. */
export const TRAM_LENGTH = 60;
/** Width of a tram, across its line, in units. */
export const TRAM_WIDTH = 14;
/** Fewest and most wagons of a tram. Each pass draws the number. */
export const TRAM_WAGONS_MIN = 3;
export const TRAM_WAGONS_MAX = 5;
/** Space between two wagons, in units. Less than her width, so that nobody stands in it. */
export const TRAM_GAP = 3;
/** Tram speed, units per second. */
export const TRAM_SPEED = 70;
/** Seconds that a tram waits after a pass before it comes again. */
export const TRAM_PAUSE = 20;
/** The first wagon starts this far before the place on the line nearest her, and the last one ends this far past it. */
export const TRAM_RANGE = 500;

/** Snowballs that set a pump off. */
export const PUMP_HITS = 3;
/** A blast sets off the pumps within this many units of its pump. */
export const PUMP_CHAIN = 50;
/** Seconds between a blast and the blast that it sets off. */
export const PUMP_CHAIN_DELAY = 0.15;
/** Radius of a blast. It kills every enemy that it touches. */
export const PUMP_BLAST_RADIUS = 70;
/** Health that a blast takes from her when she is in it. */
export const PUMP_BLAST_DAMAGE = 20;
/** Seconds after a blast hurts her in which no blast hurts her. */
export const PUMP_HURT_GAP = 1;

// Obstacles: the fixed layout of each biome (milestone T).

/** Radius of the base of a tall solid, a low solid, and a branch. */
export const TALL_RADIUS = 6;
export const LOW_RADIUS = 9;
export const BRANCH_RADIUS = 4;
/**
 * Each kind of boulder: the radius of its base, and how far its drawing reaches above the centre
 * of the base. The largest radius may be 24: the generator of a level finds neighbours that near.
 */
export const BOULDERS: Record<BoulderKind, { radius: number; height: number }> = {
  stone: { radius: LOW_RADIUS, height: 14 },
  boulder: { radius: 13, height: 25 },
  slab: { radius: 16, height: 22 },
  spire: { radius: 10, height: 38 },
  split: { radius: 17, height: 32 },
  pile: { radius: 19, height: 36 },
  giant: { radius: 24, height: 50 },
};
/** Enemies farther than this from her walk through obstacles. */
export const OBSTACLE_SIM_RANGE = 320;
/** Snowballs that can't pierce, which break a branch on the last. */
export const BRANCH_SNOWBALL_HITS = 3;
/** Seconds of touch by enemies, in all, that break a branch. */
export const BRANCH_TOUCH_SECONDS = 2;
/** A curl push with this charge or more is strong. Weights make every push strong. */
export const STRONG_PUSH_CHARGE = 0.8;
/** Snowballs of damage that a strong push does to an enemy that breaks an obstacle. */
export const STRONG_PUSH_SNOWBALLS = 2;
/** Fewest units between the edge of a chest, a portal, or a treat and the edge of an obstacle. */
export const OBSTACLE_GAP = 2;
/** Width of the drawing of a tall solid, and how far it reaches above the base. */
export const TALL_DRAW_WIDTH = 19;
export const TALL_DRAW_HEIGHT = 26;
/** An enemy that is this near the edge of a branch, in units, touches it. */
export const BRANCH_TOUCH_SLACK = 0.5;

// Hail (forest and lake only).
/** Health a second that a gust of hail takes from her and from every enemy inside. */
export const HAIL_DPS = 10;
/** Seconds of the shadow before a gust. It does nothing. */
export const HAIL_WARN = 2;
/** Seconds that a gust lasts after the shadow. */
export const HAIL_LIFE_MIN = 5;
export const HAIL_LIFE_MAX = 7;
/** Radius of a gust, in units. A view with a shorter half side than the biggest gust caps it. */
export const HAIL_RADIUS_MIN = 30;
export const HAIL_RADIUS_MAX = 90;
/** Half the width and half the height around her in which a gust lands when the input names no view. */
export const HAIL_VIEW_HALF = 90;
/** Seconds between gusts at the start of a stage, and at stage time `HAIL_INTERVAL_END_TIME`. */
export const HAIL_INTERVAL_START = 4;
export const HAIL_INTERVAL_END = 2;
export const HAIL_INTERVAL_END_TIME = 153;
/** From this stage time (85% of the stage) the hunt starts: one shadow at a time on her, on top of the random gusts. */
export const HAIL_HUNT_START = 153;
export const HAIL_HUNT_RADIUS = 30;

// Ice (lake only).
/** Seconds from a stop to full speed on ice, and from full speed to a stop with no input. */
export const ICE_ACCEL_TIME = 0.6;
export const ICE_STOP_TIME = 0.9;
/** A dash on ice is a slide: its start speed, how long it lasts, and its fade is linear. */
export const SLIDE_SPEED = 216;
export const SLIDE_TIME = 1;
/** Most degrees a second that the input turns a slide. */
export const SLIDE_STEER_DEGREES = 60;
/** Seconds at the start of a slide in which she takes no damage. */
export const SLIDE_SAFE_TIME = 0.15;
/** Longest stretch, in units, that a slide moves without a test against the obstacles and the snow. */
export const SLIDE_STEP = 2;

// Sizes of the buildings that the levels use. Full width and depth of a base, and the rise of the drawing.
export const SEMPEROPER_W = 120;
export const SEMPEROPER_D = 40;
export const SEMPEROPER_RISE = 70;
export const COLONIAL_W = 48;
export const COLONIAL_D = 30;
export const COLONIAL_RISE = 40;
export const RANCH_W = 68;
export const RANCH_D = 26;
export const RANCH_RISE = 22;
export const GROCERY_W = 150;
export const GROCERY_D = 48;
export const GROCERY_RISE = 36;

// Thin ice (lake only).
/** Health of a cell of thin ice. */
export const ICE_HEALTH = 100;
/** Health a second that a thin cell under her loses. */
export const ICE_DRAIN = 600;
/** Share of the drain while she is curled up: whole ice holds for a full charge, and breaks after 1.4 to 2.1 seconds of a held curl. */
export const ICE_CURL_DRAIN = 0.17;
/** Units from her centre within which a pixel of thin ice drains: full under the centre, none at the radius. */
export const ICE_DRAIN_RADIUS = 9;
/** Seconds from 0 health until the cell falls apart. */
export const ICE_BREAK_SECONDS = 0.4;
/** Her health lost when the ice breaks under her. */
export const ICE_FALL_DAMAGE = 20;
/** Seconds that she takes no damage after a fall through the ice. */
export const ICE_FALL_SAFE = 1;
