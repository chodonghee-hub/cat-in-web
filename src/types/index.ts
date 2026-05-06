export type CatVariant = 'CALICO' | 'BLACK' | 'GRAY';

export type CatAction = 'IDLE' | 'WALK' | 'SLEEP' | 'CHASE' | 'RUN';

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
  WALK: 80,
  SLEEP: 0,
  CHASE: 160,
  RUN: 240,
};

export const WALL_MARGIN = 60;
export const CHASE_TRIGGER_DIST = 150;
export const FOLLOW_TRIGGER_DIST = 350;
export const FOLLOW_SPEED = 70;
export const CAT_SIZE = 80;

export const STATE_TIMEOUTS = {
  IDLE_TO_WALK_MIN: 3000,
  IDLE_TO_WALK_MAX: 8000,
  IDLE_TO_SLEEP: 15000,
  RUN_TO_WALK: 1500,
} as const;
