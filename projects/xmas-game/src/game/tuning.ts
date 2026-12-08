// All balance numbers. One world unit is one base pixel.

/** Visible width in world units. */
export const VIEW_WIDTH = 180;
/** Visible height in world units. */
export const VIEW_HEIGHT = 320;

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
export const FIRE_RANGE = 150;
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
export const SNOWMAN_CONTACT_DPS = 1.2;

/** Extra snowman health per second squared of survival time. */
export const SNOWMAN_HEALTH_PER_SECOND_SQUARED = 0.0002;
/** Spawns per second at time zero. */
export const SPAWN_RATE_BASE = 0.3;
/** Extra spawns per second for each second of survival time. */
export const SPAWN_RATE_PER_SECOND = 0.012;
/** Extra spawns per second for each second squared of survival time. */
export const SPAWN_RATE_PER_SECOND_SQUARED = 0.0001;
/** Most live snowmen at time zero. */
export const ENEMY_CAP_BASE = 25;
/** Extra live snowmen allowed per second of survival time. */
export const ENEMY_CAP_PER_SECOND = 0.2;
/** Hard ceiling on live snowmen. */
export const MAX_ENEMIES = 200;
/** Extra distance beyond the view corner where enemies appear. */
export const SPAWN_MARGIN = 12;

/** Snowmen farther than this many view diagonals from her return to the spawn ring. */
export const DESPAWN_DIAGONALS = 1.5;
/** Push-apart passes per step. */
export const SEPARATION_PASSES = 16;
/** Overlap, in units, that the push-apart pass ignores. */
export const SEPARATION_TOLERANCE = 0.3;
/** Extra distance, in units, within which snowmen count as a close pair. */
export const SEPARATION_PAIR_MARGIN = 8;
/** Push-apart strength; above 1 resolves crowds in fewer passes. */
export const SEPARATION_STIFFNESS = 1.4;
