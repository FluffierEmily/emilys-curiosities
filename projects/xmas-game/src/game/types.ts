export type Phase = 'playing' | 'over';

/** The input for one step. The engine builds it, and `step` reads it. */
export interface Input {
  /** Movement. Length 0 to 1; `step` clamps longer vectors. */
  moveX: number;
  moveY: number;
  /** True in the one step where the dash was pressed. */
  dash: boolean;
  /** The way of that dash. Left out or a zero vector, she dashes along her facing. */
  dashX?: number;
  dashY?: number;
  /** True in every step while the curl is held. */
  curl: boolean;
  /** Half the width and half the height of the view round her, in units. Hail lands only inside it. */
  viewHalfW?: number;
  viewHalfH?: number;
}

interface Body {
  /** Stable id, unique within a run. */
  id: number;
  x: number;
  y: number;
  radius: number;
}

export interface Player extends Body {
  /** The direction in which she walks on after a dash with no input. A zero vector when she doesn't. */
  coastX: number;
  coastY: number;
  health: number;
  maxHealth: number;
  /** Unit vector of the last movement direction. */
  facingX: number;
  facingY: number;
  /** Seconds left of the hit flash; above 0 while taking damage. */
  hurtTimer: number;
  /** Dashes left. */
  dashCharges: number;
  /** The most dashes she can hold. */
  maxDashCharges: number;
  /** Seconds until the next dash charge returns. 0 when full. */
  dashRecharge: number;
  /** Seconds left of the dash in progress. 0 when she is not dashing. */
  dashTimer: number;
  /** True while she is curled up. */
  curled: boolean;
  /** Charge of the curl, 0 to 1. */
  curlCharge: number;
  /** Seconds left of the push after a curl. */
  burstTimer: number;
  /** Reach of the push after a curl, in units. 0 when no push is showing. */
  burstRadius: number;
  /** Unit vector of her last throw. */
  throwX: number;
  throwY: number;
  /** Her speed on the ice of the lake, units per second. 0 where she does not slide. */
  vx: number;
  vy: number;
  /** Seconds left of the slide after a dash on ice. 0 when she is not in one. */
  slideTimer: number;
  /** Seconds left in which she takes no damage after a dash or a slide began. */
  safeTimer: number;
}

/** The kinds of part that a building, or another solid of a level, is made of. */
export type PartKind =
  | 'frauenkirche'
  | 'kreuzkirche'
  /** A garden pavilion. */
  | 'pavilion'
  | 'semperoper'
  | 'zwingerGate'
  | 'zwingerWall'
  | 'colonial'
  | 'ranch'
  | 'grocery'
  | 'gasShop'
  | 'gasPump'
  | 'gasRoof'
  /** Sandy Hook: the lighthouse, a brick house of Officers' Row, and a gun battery of concrete. */
  | 'lighthouse'
  | 'officersHouse'
  | 'battery'
  /** Flat frozen water that blocks walking but not snowballs: the forest stream, the Elbe. Rise 0. */
  | 'water'
  /** The log cabin of the forest. */
  | 'cabin'
  /** A stack of split logs, against the cabin. */
  | 'woodpile'
  /** A fallen tree trunk that lies on the ground: low and long. */
  | 'log'
  /** An ice-fishing hut on the lake. */
  | 'iceHut'
  /** A rowing boat frozen into the ice. */
  | 'boat'
  /** A stall of a Christmas market. */
  | 'stall'
  /** A Christmas pyramid of the Dresden market. */
  | 'pyramid'
  /** A block of old-town houses in Dresden. */
  | 'townHouse'
  /** A smaller shop of the strip mall. */
  | 'shop'
  /** A fence of a back yard: a thin, low wall. */
  | 'fence'
  /** A gate in a fence that stands open: she walks through it. */
  | 'gate'
  /** A Christmas figure in a front yard: she walks past it. */
  | 'decor'
  /** The swing set of the playground. */
  | 'swingSet'
  /** A park bench. */
  | 'bench';

/** The kinds of ground. Ground never blocks; it is for the drawing and for the rules of a level. */
export type GroundKind =
  | 'snow'
  | 'path'
  | 'road'
  | 'square'
  | 'ice'
  | 'wood'
  /** The rims of the fountains, and old concrete. */
  | 'stone'
  | 'grass'
  | 'parking'
  /** Open water: it blocks walking, as the part of the kind `water` does. */
  | 'water'
  /** Water that she and the enemies wade through. It acts as dry ground. */
  | 'shallow'
  /** The sand of a beach. */
  | 'sand'
  /** Cobblestone paving. */
  | 'cobble'
  /** The slabs of a sidewalk. */
  | 'sidewalk'
  /** Tram rails along a line. */
  | 'tram'
  /** Ice that is thin: it cracks. */
  | 'thinIce'
  /** A winter lawn. */
  | 'lawn'
  | LawnKind
  /** The concrete of a driveway or a front walk. */
  | 'driveway'
  /** A garden bed. */
  | 'garden'
  /** The concrete sidewalk along a street of the suburb. */
  | 'pavement'
  /** Rough ground with dead grass that sticks out of thin snow. */
  | 'field';

/** The yards of the suburb, from the healthiest lawn to one that died. */
export type LawnKind = 'lushLawn' | 'tiredLawn' | 'patchyLawn' | 'deadLawn';

/** One rectangle of a building, with its sides along the axes. */
export interface Part {
  /** The same for the same part in every run. */
  id: string;
  kind: PartKind;
  /** The centre of the base. */
  x: number;
  y: number;
  /** Half the width and half the depth of the base. */
  halfW: number;
  halfH: number;
  /** How far the drawing reaches above the base, in units. */
  rise: number;
  /** False for the roof of a gas station and for the picture of the crown gate, which stands on two solid piers. */
  solid: boolean;
  /** Which of the looks of its kind it has. Only for the drawing. */
  style?: number;
}

/** The five stages of a lap, in order. */
export type Biome = 'forest' | 'lake' | 'dresden' | 'sandyHook' | 'suburb';

/**
 * The kinds of enemy. A gingerbread runs, an elf stands off and throws, a
 * form is one sheet of a claim-form swarm, and a dagger elf runs up to her and stabs.
 */
export type EnemyKind = 'snowman' | 'gingerbread' | 'elf' | 'form' | 'wolf' | 'daggerElf' | 'boss' | HunterKind;

/** The boss at the end of the stage of each biome. */
export type BossKind = 'stag' | 'clock' | 'dragon' | 'kraken' | 'truck';

/** The rare enemies that a mark of the countdown can bring. */
export type HunterKind = 'tinselSnake' | 'yuleCat' | 'krampus' | MapHunterKind;

/** The hunters that come only on one map: three for each biome. */
export type MapHunterKind =
  | 'rollingWreath' | 'nutcracker' | 'oldFir'
  | 'icePike' | 'fluShot' | 'iceResurfacer'
  | 'finalNotice' | 'rubberStamp' | 'moravianStar'
  | 'gullThief' | 'captainKidd' | 'lightKeeper'
  | 'jumperCables' | 'mechanic' | 'lemon';

/**
 * The states of a hunter. All of them stalk and rest. The snake wraps round her. The cat gets
 * ready, pounces, and, when she fooled it, sniffs at her and wanders off. Krampus gets ready,
 * throws his chain, and pulls her. The hunters of the maps get ready and act, each in its own way.
 */
export type HunterState = 'stalk' | 'ready' | 'act' | 'rest' | 'wrap' | 'pounce' | 'sniff' | 'wander' | 'chain' | 'pull';

/** A circle on the ground that a hunter strikes when its time is up. */
export interface HunterMark {
  x: number;
  y: number;
  radius: number;
  /** Seconds left, and the seconds that it had at the start. */
  time: number;
  full: number;
}

/** What a hunter throws: a ray of the star, or the wrench, which `returns` to him. */
export interface HunterBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Seconds left on its way out, or back. */
  life: number;
  damage: number;
  returns: boolean;
  /** True on its way back. */
  back: boolean;
  /** True once it has met her on this way. */
  hit: boolean;
}

/** What a hunter does and what its drawing needs. Other kinds leave `hunt` unset. */
export interface HunterPhase {
  state: HunterState;
  /** Seconds in the state. */
  time: number;
  /** The fixed direction of a pounce, of a chain, or of the way that the cat wanders off, a unit vector. */
  dirX: number;
  dirY: number;
  /** True once the direction of a pounce is fixed. */
  aimed: boolean;
  /** True once this pounce has hurt her, or she has dodged it. */
  hit: boolean;
  /** Units from Krampus to the end of his chain, or from the keeper to the end of his beam. 0 while it is not out. */
  reach: number;
  /** How far the cat is up in a jump, 0 to 1. For the drawing. */
  lift: number;
  /** True from where it falls far behind until it has caught up. */
  sprint: boolean;
  /** How many times as fast as others of its kind it walks. */
  pace: number;
  /** The nearest that it came since it last got closer, and the seconds since then. */
  nearest: number;
  lost: number;
  /** Seconds until Krampus may throw his chain again, or until the next bite, touch, or leak of another hunter. */
  wait: number;
  /** Counts for a hunter of a map: the jabs, stamps, or shots so far, the seconds of a spring or a letter, a stolen dash, or the way round of a beam. */
  count: number;
  marks: HunterMark[];
  bolts: HunterBolt[];
  /** Where she was in the last step, when it is `seen`, and how fast she moves, in units a second. */
  seen: boolean;
  herX: number;
  herY: number;
  velX: number;
  velY: number;
}

/** The states of a dagger elf: it runs, raises its daggers, stabs, and rests. */
export type StabState = 'run' | 'ready' | 'stab' | 'rest';

/** What a dagger elf does and what its drawing needs. Other kinds leave `stab` unset. */
export interface StabPhase {
  state: StabState;
  /** Seconds in the state; 0 while it runs. */
  time: number;
  /** The fixed direction of the stab, a unit vector. Valid while its daggers are up and while it stabs. */
  dirX: number;
  dirY: number;
  /** True once this stab has hurt her, or she has dodged it. */
  hit: boolean;
}

/** A deer. It grazes, and it runs from her and from the enemies. Nothing hurts it, and it hurts nobody. */
export interface Deer extends Body {
  /** Seconds left of its run. 0 while it grazes. */
  runTimer: number;
  /** The way it runs or last ran, a unit vector. */
  dirX: number;
  dirY: number;
}

/** The states of a wolf: it runs, gets ready, leaps, and rests. */
export type WolfState = 'run' | 'ready' | 'leap' | 'rest';

/** What a wolf does and what its drawing needs. Other kinds leave `wolf` unset. */
export interface WolfPhase {
  state: WolfState;
  /** Seconds in the state; 0 while it runs. */
  time: number;
  /** The fixed direction of the leap, a unit vector. Valid when `aimed` is true. */
  dirX: number;
  dirY: number;
  /** True from 0.3 seconds before the leap, when the direction is fixed. */
  aimed: boolean;
  /** True once this leap has hurt her. */
  hit: boolean;
}

/** Damage over time on an enemy, from a snowball that burns or cuts. */
export interface Wound {
  /** Seconds left. */
  time: number;
  /** Health that it takes each second. */
  dps: number;
}

/** Any enemy. The name is from the time when the snowman was the only kind. */
export interface Snowman extends Body {
  kind: EnemyKind;
  /** Seconds until an elf throws again. Other kinds leave it at 0. */
  throwTimer: number;
  /** A fraction of a point is possible, because damage has fractions. */
  health: number;
  maxHealth: number;
  /** Unit vector toward the player. */
  facingX: number;
  facingY: number;
  /** Seconds left of the hit flash. */
  hitTimer: number;
  /** After an inner corner of two walls: the way round, 1 or -1, in which it follows walls. */
  cornerWay?: number;
  /** The time of the run until which it keeps that way. */
  cornerUntil?: number;
  /** The state of a wolf. Unset on every other kind. */
  wolf?: WolfPhase;
  /** The state of a dagger elf. Unset on every other kind. */
  stab?: StabPhase;
  /** The state of a hunter. Unset on every other kind. */
  hunt?: HunterPhase;
  /** The burn of the air fryer and the bleed of the razor. Unset while it has none. */
  burn?: Wound;
  bleed?: Wound;
  /** Seconds left of the daze after it hit her curled up. Unset while it has none. */
  stun?: number;
  /** A hunter that a shrine called: twice as strong. */
  elite?: true;
  /** The state of a boss. Unset on every other kind. */
  boss?: BossPhase;
}

export interface Snowball extends Body {
  vx: number;
  vy: number;
  damage: number;
  /** Snowmen it can still pass through. */
  pierce: number;
  /** Ids of the snowmen it has hit, so that it never hits one twice. */
  hitIds: number[];
  /** Seconds left before it disappears. */
  life: number;
}

/** What a boss does and what its drawing needs. */
export interface BossPhase {
  kind: BossKind;
  /** It moves between two attacks, attacks, or stands open after half of its health. */
  state: 'move' | 'attack' | 'stagger';
  /** The attack that runs, and the last one before it. */
  attack: string;
  last: string;
  /** Seconds in the state now and in the step before. */
  time: number;
  before: number;
  /** 2 after half of its health. */
  level: 1 | 2;
  /** Which way round it turns this time. */
  side: 1 | -1;
  /** The fixed direction of a run. */
  dirX: number;
  dirY: number;
  /** Its heading, in radians. */
  angle: number;
  /** Where it goes to when it blinks or dives. */
  toX: number;
  toY: number;
  /** Not on the field: no snowball hits it. */
  hidden: boolean;
  /** 1 while a whirlpool turns, and how fast it pulls her in this step. */
  pull: number;
  pullBy: number;
  /** She is in the safe part of a dash. */
  dodged: boolean;
  /** Where she was, and how fast she walks. */
  herX: number;
  herY: number;
  herVX: number;
  herVY: number;
}

export type BulletKind = 'icicle' | 'ornament' | 'tick' | 'numeral' | 'letter' | 'ink' | 'drop' | 'bubble' | 'spark' | 'tire';

/** What a boss throws. */
export interface Bullet extends Body {
  kind: BulletKind;
  vx: number;
  vy: number;
  /** Change of its speed a second, its curve in radians a second, and how fast it turns to her. */
  speedUp: number;
  turn: number;
  homing: number;
  life: number;
  age: number;
  /** Seconds in which it hangs still. Then it flies at her with `aimSpeed`, when that is set. */
  wait: number;
  aimSpeed: number;
  /** The age at which it stops in the air. 0 for never. */
  stopAt: number;
  damage: number;
}

export type HazardLook = 'ice' | 'light' | 'stamp' | 'tentacle' | 'ink' | 'fire' | 'run';

/** What a boss marks on the ground: a circle, a line, a ring that runs outward, or a pool that stays. */
export interface Hazard extends Body {
  kind: 'circle' | 'beam' | 'wave' | 'pool';
  look: HazardLook;
  /** Seconds left of its warning, and all of them. */
  warn: number;
  full: number;
  /** Seconds left after the warning. */
  life: number;
  angle: number;
  length: number;
  /** Radians a second, and units a second. */
  spin: number;
  grow: number;
  damage: number;
  struck: boolean;
  /** A wave hits her once. */
  hit: boolean;
  /** Bullets that fly out of it. */
  burst: number;
  /** It goes with the boss. */
  owned: boolean;
}

/** The boss of the stage, from its announcement on. */
export interface BossFight {
  kind: BossKind;
  state: 'coming' | 'fight' | 'beaten';
  /** Seconds until it lands, or until the portal opens. */
  time: number;
  x: number;
  y: number;
}

export type ShrineKind = 'survival' | 'battle';

/** A place where she can ask for a fight. */
export interface Shrine extends Body {
  kind: ShrineKind;
  state: 'idle' | 'active' | 'done';
  /** Seconds that she has stood on it, or that it has been awake. */
  time: number;
  /** Enemies that the survival shrine still owes. */
  owed: number;
}

export interface Chest extends Body {
  /** It opens with a golden key, and holds a legendary item. */
  locked?: true;
  /** She stands at it without a key. */
  refused?: boolean;
  /** Share of its ice that is left, 1 to 0. A present without it opens at a touch. */
  ice?: number;
}

/**
 * The three kinds of obstacle. Each biome draws them its own way: a tall solid is a tree,
 * a lamppost, or a parked car; a low solid is a boulder, a fountain, or a mailbox; a
 * branch is a branch, a market crate, or a trash bag.
 */
export type ObstacleKind = 'tall' | 'low' | 'branch';

/** What an obstacle looks like when it is not the usual thing of its kind in the biome. It acts as its kind. */
export type ObstacleLook = 'tree' | 'trafficLight';

/** The sizes and forms of a boulder. It is a low solid, and each kind has a base of its own (`BOULDERS` in `tuning.ts`). */
export type BoulderKind = 'stone' | 'boulder' | 'slab' | 'spire' | 'split' | 'pile' | 'giant';

/**
 * One obstacle of a biome's fixed layout. The layout is a pure function of the biome and
 * the place, so an obstacle is not stored in the state. Its id is the same in every run.
 */
export interface Obstacle {
  id: string;
  kind: ObstacleKind;
  /** The centre of its round base. */
  x: number;
  y: number;
  /** The radius of the base. Only the base blocks. */
  radius: number;
  look?: ObstacleLook;
  boulder?: BoulderKind;
}

/** A round patch of snow on the ice of the lake. She does not slide on it. */
export interface SnowPatch {
  x: number;
  y: number;
  radius: number;
}

/** What a branch has taken so far. A branch with no entry is untouched. */
export interface BranchWear {
  /** Snowballs that stopped at it. */
  hits: number;
  /** Seconds that enemies have touched it. */
  touch: number;
}

/** The way out of a stage. It opens when the stage time is up, and it stays where it opened. */
export type Portal = Body;

/** Something that an elf threw at her. The biome decides the kind. */
export interface Shot extends Body {
  kind: 'ornament' | 'clipboard' | 'letter' | 'battery';
  /** The id of the elf that threw it. */
  from?: number;
  vx: number;
  vy: number;
  damage: number;
  /** Seconds left before it disappears. */
  life: number;
}

/**
 * A round area on the ground. A clock ticks and then bursts once. A puddle
 * slows her. A cloud drains health. A nail hurts once and is gone. A gust of
 * hail drains health, and its warning is a storm cloud.
 */
export interface Zone extends Body {
  kind: 'clock' | 'puddle' | 'cloud' | 'nail' | 'hail';
  /** True for the shadow and the gust of the hail hunt, which lie on her. */
  hunt?: boolean;
  /** Seconds of warning left. The zone does nothing while this is above 0. */
  warn: number;
  /** Seconds left after the warning before it disappears. */
  life: number;
}

/** A reckless car. It shows its line for `warn` seconds, then drives from one end to the other. */
export interface Car extends Body {
  /** Seconds of warning left. The car stands at `fromX`, `fromY` while this is above 0. */
  warn: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  vx: number;
  vy: number;
  /** The stretch of road that it drives, as x, y, x, y, ... Made once, when it is warned. */
  path: number[];
  /** Distance driven along `path`. */
  along: number;
  /** Ids of the bodies it has hit (0 is her), so that it hits each once. */
  hitIds: number[];
}

/** A path that repeats: points with their distances, and how far one period moves the end from the start. */
export interface Route {
  /** x, y, x, y, ... */
  pts: number[];
  /** Distance along the path to each point. */
  cum: number[];
  length: number;
  /** The last point minus the first: the shift of each following period. 0 for a closed loop. */
  dispX: number;
  dispY: number;
}

/** One wagon of a tram: its centre and the unit direction of its long side. */
export interface TramWagon {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

/** The tram of a street: moving rectangles that block her and the snowmen and do no damage. */
export interface Tram {
  id: number;
  /** The centre. */
  x: number;
  y: number;
  /** The unit direction of the long side. */
  dx: number;
  dy: number;
  /** The wagons, first one first. `x`, `y`, `dx`, and `dy` of the tram are those of the first. */
  wagons: TramWagon[];
  /** False while it waits between passes: it blocks nothing then. */
  active: boolean;
  route: Route;
  /** Distance driven along `route`, from the start of the line. */
  along: number;
  /** The place on the line nearest her when the pass began. The pass ends 500 units beyond it. */
  target: number;
  /** The copy of the level that it drives in. */
  offX: number;
  offY: number;
  /** Seconds until the next pass. */
  wait: number;
}

/** A pump of a gas station. It has one state for all copies of the level. */
export interface Pump {
  /** The id of its part. */
  id: string;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  /** Snowballs that ended at it. */
  hits: number;
  gone: boolean;
  /** Seconds until it goes off, or -1 when it is not lit. */
  fuse: number;
  /** Where its blast is drawn, at the copy of the level that lit it. */
  blastX: number;
  blastY: number;
}

/** Seconds until each attack of a biome comes next. Attacks of other biomes sleep. */
export interface AttackTimers {
  clock: number;
  forms: number;
  nails: number;
  puddle: number;
  car: number;
  /** Seconds until the next random gust of hail. */
  hail: number;
}

export interface Treat extends Body {
  /** Health that it gives. */
  heal: number;
  /** Seconds left before it disappears. */
  life: number;
}

export type ItemId =
  | 'mocha'
  | 'mate'
  | 'sprouts'
  | 'merci'
  | 'salad'
  | 'weights'
  | 'matcha'
  | 'kaiserschmarrn'
  | 'moro'
  | 'tostones'
  | 'pjs'
  | 'airFryer'
  | 'razor'
  | 'lintRoller'
  | 'heatedBlanket'
  | 'necklace'
  | 'rickyBlue';

/** The numbers that items change. `step` reads these, not the tuning constants. */
export interface Stats {
  /** Her walking speed, units per second. */
  moveSpeed: number;
  maxHealth: number;
  /** Damage of one snowball. */
  damage: number;
  /** Seconds between snowballs. */
  fireInterval: number;
  /** Units that a snowball pushes its target back. */
  knockback: number;
  /** Extra snowmen that a snowball passes through. */
  pierce: number;
  /** Health she regains each second. */
  regen: number;
  /** The most dashes she can hold. */
  dashCharges: number;
  /** Revives left. */
  revivesLeft: number;
  /** Copies of Ricky & Blue. At 1 or more the curl release is a blast. */
  blastLevel: number;
  /** Damage a second of the burn and of the bleed that a snowball leaves, as shares of its damage. 0 for none. */
  burn: number;
  bleed: number;
  /** Snowballs that each throw adds to the first. */
  extraBalls: number;
  /** Damage that she takes off each hit of an enemy. A hazard goes past it. */
  armor: number;
}

/** What happened in the last step. */
export type GameEvent =
  | { type: 'chestSpawned'; id: number; x: number; y: number }
  | { type: 'itemFound'; item: ItemId }
  | { type: 'treatDropped'; id: number; x: number; y: number }
  | { type: 'healed'; amount: number }
  | { type: 'revived' }
  | { type: 'blast'; radius: number }
  | { type: 'portalOpened'; x: number; y: number }
  | { type: 'fellThroughIce'; x: number; y: number }
  | { type: 'enemySank'; x: number; y: number }
  | { type: 'stageStarted'; biome: Biome; lap: number; item: ItemId }
  | { type: 'lapCompleted'; lap: number }
  | { type: 'clockBurst'; x: number; y: number; radius: number }
  | { type: 'carWarned'; id: number }
  | { type: 'tramComing'; x: number; y: number }
  | { type: 'pumpBlast'; x: number; y: number; radius: number }
  | { type: 'obstacleBroken'; id: string; kind: ObstacleKind; x: number; y: number }
  | { type: 'threw' }
  | { type: 'enemyDefeated'; kind: EnemyKind }
  | { type: 'hurt'; amount: number }
  | { type: 'dashed' }
  | { type: 'curlStarted' }
  | { type: 'curlReleased' }
  | { type: 'gustStarted' }
  | { type: 'iceGivingWay' }
  /** All enemies got stronger: 1 faster, 2 tougher, 3 hit harder. */
  | { type: 'enemiesPowered'; level: 1 | 2 | 3 }
  | { type: 'leapReady' }
  | { type: 'leaped' }
  /** A dagger elf stabs. */
  | { type: 'stabbed' }
  /** A hunter arrives in `HUNTER_WARN` seconds. */
  | { type: 'hunterComing'; kind: HunterKind; elite?: true }
  /** A heavy hunter is gone, because the portal opened. */
  | { type: 'hunterLeft'; x: number; y: number }
  /** The tinsel snake wraps round her. */
  | { type: 'wrapped' }
  /** The Yule Cat takes her for a cat. */
  | { type: 'catFooled' }
  | { type: 'chainReady' }
  | { type: 'chainThrown' }
  /** A hunter of a map strikes a circle on the ground. */
  | { type: 'hunterStrike'; x: number; y: number; radius: number }
  | { type: 'cannon' }
  /** The gull takes a dash, or loses it again. */
  | { type: 'dashStolen' }
  | { type: 'dashReturned' }
  /** The jumper cables hold her, and then shock her. */
  | { type: 'clamped' }
  | { type: 'shocked' }
  | { type: 'shrineWoke'; kind: ShrineKind; x: number; y: number }
  | { type: 'keyFound'; x: number; y: number }
  /** She stands at a locked present with no key. */
  | { type: 'keyMissing' }
  | { type: 'bossComing'; kind: BossKind }
  | { type: 'bossArrived'; kind: BossKind; x: number; y: number }
  /** It is about to do its largest attack. */
  | { type: 'bossRoar' }
  | { type: 'bossBlink'; x: number; y: number; toX: number; toY: number }
  | { type: 'bossStrike'; look: HazardLook; x: number; y: number; radius: number; big: boolean }
  | { type: 'bossStaggered'; x: number; y: number }
  | { type: 'bossBeaten'; kind: BossKind; x: number; y: number };

export interface GameState {
  phase: Phase;
  /** Survival time in seconds. */
  time: number;
  /** Enemies defeated. */
  defeated: number;
  player: Player;
  enemies: Snowman[];
  snowballs: Snowball[];
  /** Seeded random number generator state. */
  rng: number;
  /** Seconds until the next snowball may fire. */
  fireTimer: number;
  /** Spawns owed; whole numbers spawn an enemy. */
  spawnBudget: number;
  /** Snowmen spawned so far. */
  spawned: number;
  /** Current snowman walking speed, units per second. */
  enemySpeed: number;
  nextId: number;
  /** Chests that wait for her. */
  chests: Chest[];
  /** Healing treats on the ground. */
  treats: Treat[];
  /** How many copies of each item she holds. */
  items: Record<ItemId, number>;
  stats: Stats;
  /** What happened in the last step. `step` clears it at its start. */
  events: GameEvent[];
  /** Total damage that she has taken in the run. */
  damageTaken: number;
  /** Frozen presents that she has thawed in this stage. Each makes the next ones slower. */
  thawed: number;
  /** Seconds until the next chest. */
  chestTimer: number;
  /** Damage taken at which the next Ricky & Blue copy drops. */
  nextRickyBlue: number;
  /** Seconds left in which she takes no damage, after a revive or a portal. */
  protectionTimer: number;
  /** The biome of this stage. */
  biome: Biome;
  /** The lap, from 1. A lap is five stages. */
  lap: number;
  /** Stages that she has finished in the run. */
  stage: number;
  /** Seconds in this stage. Spawn rate and enemy health grow with it. */
  stageTime: number;
  /** Powers that all enemies have in this stage, 0 to 3. A new stage starts at 0. */
  enemyPower: 0 | 1 | 2 | 3;
  /** The marks of `HUNTER_TIMES` that this stage has passed. */
  hunterMarks: number;
  /** The hunter that is on its way: the seconds left, and its angle on the spawn ring. */
  hunterComing: { kind: HunterKind; time: number; angle: number; elite?: true } | null;
  /** The open portal of this stage, or null before it opens. */
  portal: Portal | null;
  /** What the elves have thrown. */
  shots: Shot[];
  /** Clocks, puddles, clouds, and nails on the ground. */
  zones: Zone[];
  /** Reckless cars, warned or driving. */
  cars: Car[];
  /** The trams of the street, empty outside Dresden. */
  trams: Tram[];
  /** The pumps of the gas station, empty outside the suburb. */
  pumps: Pump[];
  /** The deer of the level, empty where it has none. */
  deer: Deer[];
  /** Ids of the parts that are gone (a pump that went off). Empty most of the time. */
  goneParts: Set<string>;
  /** Seconds until a blast may hurt her again. */
  pumpHurtTimer: number;
  /** Seconds until the next attack of the biome. */
  attackTimers: AttackTimers;
  /** The shrines of the level. */
  shrines: Shrine[];
  /** Golden keys that she holds. They stay hers in the next stage. */
  keys: number;
  /** The boss of this stage, or null before it is announced. */
  boss: BossFight | null;
  /** What the boss threw, and its marks on the ground. */
  bullets: Bullet[];
  hazards: Hazard[];
  /** Seconds in which the boss can't hit her again. */
  bossGrace: number;
  /** Ids of the obstacles that broke in this stage. A new stage empties it. */
  broken: string[];
  /** What each damaged branch has taken in this stage, by obstacle id. */
  wear: Record<string, BranchWear>;
  /** Where she started this stage. The terrain no longer reads it; the drawing keys its cache on it. */
  clearX: number;
  clearY: number;
  /** The thin ice of the lake. Null in every other biome. */
  ice: IceLayer | null;
}

/**
 * The state of the ice of the lake: one byte for each unit of the level, 1200 by 1200, at the
 * position modulo 1200. 0 not looked at yet, 1 never breaks, 2 to 201 thin ice with its damage
 * (2 whole, 201 at 0), 202 to 254 at 0 and counting down, 255 broken (open water).
 */
export interface IceLayer {
  codes: Uint8Array;
  /** For a thin pixel, its damage in codes (a fraction). For a pixel that counts down, the seconds counted. */
  damage: Float32Array;
  /** The indexes of the pixels that count down: the first `breaking` entries. It doubles when full. */
  breakList: Int32Array;
  breaking: number;
  /**
   * The boxes of the pixels whose code changed in the last step: `changedCount` boxes (at most 8)
   * of 4 numbers each (left, top, right, bottom), in level coordinates 0 to 1199, both ends in.
   * No box crosses an edge of the tile. The next step resets them.
   */
  changed: Int16Array;
  changedCount: number;
}
