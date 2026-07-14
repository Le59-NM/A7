export const ARENA_W = 360;
export const ARENA_H = 600;

export const RIVER_Y = 300;
export const RIVER_HALF = 9;

export const BRIDGE_LEFT_X = 85;
export const BRIDGE_RIGHT_X = 275;
export const BRIDGE_HALF_W = 26;

// Deploy zone limits (own half only, matching real CR rules)
export const PLAYER_DEPLOY_MIN_Y = RIVER_Y + RIVER_HALF + 4;
export const PLAYER_DEPLOY_MAX_Y = ARENA_H - 16;
export const ENEMY_DEPLOY_MIN_Y = 16;
export const ENEMY_DEPLOY_MAX_Y = RIVER_Y - RIVER_HALF - 4;

export const DEPLOY_MIN_X = 16;
export const DEPLOY_MAX_X = ARENA_W - 16;

export const KING_X = ARENA_W / 2;
export const PLAYER_KING_Y = ARENA_H - 46;
export const ENEMY_KING_Y = 46;
export const PLAYER_PRINCESS_Y = ARENA_H - 132;
export const ENEMY_PRINCESS_Y = 132;
export const PRINCESS_LEFT_X = 78;
export const PRINCESS_RIGHT_X = ARENA_W - 78;

export const KING_TOWER_HP = 2400;
export const KING_TOWER_DAMAGE = 90;
export const KING_TOWER_RANGE = 140;
export const KING_TOWER_HIT_SPEED = 1.0;
export const KING_TOWER_RADIUS = 26;

export const PRINCESS_TOWER_HP = 1400;
export const PRINCESS_TOWER_DAMAGE = 90;
export const PRINCESS_TOWER_RANGE = 155;
export const PRINCESS_TOWER_HIT_SPEED = 0.8;
export const PRINCESS_TOWER_RADIUS = 22;

export const ELIXIR_MAX = 10;
export const ELIXIR_REGEN_SECONDS = 2.8;
export const MATCH_SECONDS = 180;
export const DOUBLE_ELIXIR_AT = 120; // last 60s of match

export const HAND_SIZE = 4;
