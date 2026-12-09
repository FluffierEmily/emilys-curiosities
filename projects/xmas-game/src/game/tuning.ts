// All balance numbers. One world unit is one base pixel.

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
/** An aim vector must be longer than this to aim her throws. Shorter means no aim. */
export const AIM_DEADZONE = 0.2;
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
/** Nearest distance from her at which the portal opens, in units. */
export const PORTAL_DISTANCE_MIN = 200;
/** Farthest distance from her at which the portal opens, in units. */
export const PORTAL_DISTANCE_MAX = 300;
/** Portal collision radius. */
export const PORTAL_RADIUS = 10;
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

/** Chance that a new enemy is a gingerbread or an elf in each biome. A snowman takes the rest. */
export const BIOME_MIX = {
  forest: { gingerbread: 0.2, elf: 0.1 },
  lake: { gingerbread: 0.25, elf: 0.2 },
  dresden: { gingerbread: 0.3, elf: 0.25 },
  suburb: { gingerbread: 0.3, elf: 0.3 },
} as const;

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
export const CLOCK_DAMAGE = 12;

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
export const NAIL_DAMAGE = 4;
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
export const CLOUD_DPS = 4;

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
export const CAR_DAMAGE = 15;

// Obstacles: the fixed layout of each biome (milestone T).

/** Side of one layout cell, in units. */
export const CELL_SIZE = 160;
/** Share of the cells that hold one solid. */
export const SOLID_CHANCE = 0.75;
/** Fewest units between the centre of a solid and the edge of its cell. */
export const SOLID_EDGE = 20;
/** Share of tall solids among the solids, by biome. */
export const TALL_SHARE = {
  forest: 0.65,
  lake: 0.25,
  dresden: 0.5,
  suburb: 0.5,
};
/** Share of the cells that hold scattered branches, by biome. */
export const SCATTER_CHANCE = {
  forest: 0.3,
  lake: 0.3,
  dresden: 0.45,
  suburb: 0.45,
};
/** Fewest scattered branches in a cell, and the most by biome. */
export const SCATTER_MIN = 2;
export const SCATTER_MAX = {
  forest: 3,
  lake: 4,
  dresden: 4,
  suburb: 4,
};
/** Share of the cells that hold a concentrated batch of branches, by biome. */
export const BATCH_CHANCE = {
  forest: 0.12,
  lake: 0.1,
  dresden: 0.2,
  suburb: 0.2,
};
/** Fewest and most branches in a batch. */
export const BATCH_MIN = 5;
export const BATCH_MAX = 8;
/** Radius of the circle that a batch is packed inside, in units. */
export const BATCH_RADIUS = 14;
/** Radius of the base of a tall solid, a low solid, and a branch. */
export const TALL_RADIUS = 6;
export const LOW_RADIUS = 9;
export const BRANCH_RADIUS = 4;
/** Obstacles this near the place where she starts a stage are absent for the stage. */
export const CLEAR_START_RADIUS = 70;
/** Enemies farther than this from her walk through obstacles. */
export const OBSTACLE_SIM_RANGE = 320;
/** Round patches of snow in each cell of the lake, and their radius range. */
export const SNOW_PATCHES_PER_CELL = 2;
export const SNOW_RADIUS_MIN = 30;
export const SNOW_RADIUS_MAX = 45;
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
export const HAIL_DPS = 5;
/** Seconds of the shadow before a gust. It does nothing. */
export const HAIL_WARN = 3;
/** Seconds that a gust lasts after the shadow. */
export const HAIL_LIFE_MIN = 5;
export const HAIL_LIFE_MAX = 7;
/** Radius of a gust, in units. */
export const HAIL_RADIUS_MIN = 10;
export const HAIL_RADIUS_MAX = 30;
/** A random gust lands within this many units of her. */
export const HAIL_RANGE = 160;
/** Seconds between gusts at the start of a stage, and at stage time `HAIL_INTERVAL_END_TIME`. */
export const HAIL_INTERVAL_START = 20;
export const HAIL_INTERVAL_END = 8;
export const HAIL_INTERVAL_END_TIME = 153;
/** From this stage time (85% of the stage) the hunt starts: no random gust, one shadow on her. */
export const HAIL_HUNT_START = 153;
export const HAIL_HUNT_RADIUS = 20;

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

// Buildings and roads (Dresden and the suburb). Sizes are the full width and depth of a base.
/** Side of a Dresden district, in units. The home district is centred on her arrival. */
export const DISTRICT_SIZE = 640;
/** Units from the lower edge of a landmark's base up to the centre of its district. */
export const LANDMARK_BACK = 90;
export const FRAUENKIRCHE_W = 96;
export const FRAUENKIRCHE_D = 44;
export const FRAUENKIRCHE_RISE = 110;
export const SEMPEROPER_W = 120;
export const SEMPEROPER_D = 40;
export const SEMPEROPER_RISE = 70;
/** Inside size of the Zwinger yard. */
export const ZWINGER_YARD_W = 170;
export const ZWINGER_YARD_D = 120;
/** Thickness of a Zwinger wall, and how far its drawing rises. */
export const ZWINGER_WALL_THICK = 12;
export const ZWINGER_WALL_RISE = 34;
/** Width of the opening in the middle of the upper, left, and right wall. */
export const ZWINGER_OPENING = 36;
/** Width of one part of the crown gate, the passage between the two, and the gate's rise. */
export const ZWINGER_GATE_W = 20;
export const ZWINGER_GATE_PASSAGE = 28;
export const ZWINGER_GATE_RISE = 78;

/** Distance between the centre lines of two roads, in both directions: the side of a suburb block. */
export const BLOCK_SIZE = 360;
/** Width of a road. */
export const ROAD_WIDTH = 40;
/** Width of a lot, and how many lots stand on the upper and on the lower side of a block. */
export const LOT_WIDTH = 100;
export const LOTS_PER_SIDE = 3;
/** Units from the road edge to the near edge of a home or of the grocery store. */
export const HOME_SETBACK = 22;
export const COLONIAL_W = 48;
export const COLONIAL_D = 30;
export const COLONIAL_RISE = 40;
export const RANCH_W = 68;
export const RANCH_D = 26;
export const RANCH_RISE = 22;
/** Share of the homes that are a colonial, by the hash of the lot. */
export const COLONIAL_SHARE = 0.5;
/** Share of blocks with a gas station, and with a grocery store. The grocery store wins. */
export const GAS_BLOCK_SHARE = 1 / 4;
export const GROCERY_BLOCK_SHARE = 1 / 6;
export const GROCERY_W = 150;
export const GROCERY_D = 48;
export const GROCERY_RISE = 36;
/** Roof over the pumps: at the road edge, not solid. */
export const GAS_ROOF_W = 64;
export const GAS_ROOF_D = 40;
export const GAS_ROOF_RISE = 30;
/** One pump, how far its near edge is from the road edge, and the passage between the two. */
export const GAS_PUMP_W = 6;
export const GAS_PUMP_D = 10;
export const GAS_PUMP_BACK = 2;
export const GAS_PUMP_PASSAGE = 28;
export const GAS_PUMP_RISE = 14;
/** Shop behind the roof, and how far its near edge is behind the roof's far edge. */
export const GAS_SHOP_W = 40;
export const GAS_SHOP_D = 26;
export const GAS_SHOP_RISE = 24;
export const GAS_SHOP_BACK = 2;
/** Smallest gap between two solid parts, other than 0. */
export const MIN_PART_GAP = 28;
/** Parts and districts or blocks that the layout cache keeps before it is emptied. */
export const BUILDING_CACHE_LIMIT = 512;
