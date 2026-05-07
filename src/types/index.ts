export type CatVariant = 'CALICO' | 'BLACK' | 'GRAY';

export type CatAction = 'IDLE' | 'WALK' | 'SLEEP' | 'CHASE' | 'RUN' | 'AT_CURSOR';

export type Direction = 'LEFT' | 'RIGHT';

export type CatMode = 'flee' | 'follow';

export interface Position {
  x: number;
  y: number;
}

export interface CatSettings {
  variant: CatVariant;
  speedMultiplier: number;
  enabled: boolean;
  catMode: CatMode;
}

export const DEFAULT_SETTINGS: CatSettings = {
  variant: 'CALICO',
  speedMultiplier: 1.0,
  enabled: true,
  catMode: 'flee',
};

export const BASE_SPEED: Record<CatAction, number> = {
  IDLE: 0,
  WALK: 60,
  SLEEP: 0,
  CHASE: 160,
  RUN: 240,
  AT_CURSOR: 0,
};

export const WALL_MARGIN = 20;
export const FOLLOW_TRIGGER_DIST = 450;
export const FOLLOW_SPEED = 240;
export const FLEE_TRIGGER_DIST = 100;
export const FLEE_STOP_DIST = 200;
export const FLEE_SPEED = 120;
export const FLEE_DIR_LERP = 0.18;
export const CAT_SIZE = 60;
export const AT_CURSOR_EXIT_DIST = 60;

export const STATE_TIMEOUTS = {
  IDLE_TO_WALK_MIN: 3000,
  IDLE_TO_WALK_MAX: 8000,
  IDLE_TO_SLEEP: 15000,
  RUN_TO_WALK: 1500,
} as const;
