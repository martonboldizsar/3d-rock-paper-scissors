import type { Vector3 } from 'three';

export type Role = 'rock' | 'paper' | 'scissors';
export type ArenaSize = 'small' | 'medium' | 'big';
export type SpeedLevel = 1 | 2 | 3 | 4 | 5;

export type MatchState =
  | 'menu'
  | 'starting'
  | 'playing'
  | 'paused'
  | 'won'
  | 'lost';

export interface GameConfig {
  playerRole: Role;
  botCount: number;
  arenaSize: ArenaSize;
  playerSpeed: SpeedLevel;
  botSpeed: SpeedLevel;
  chaseIntensity: SpeedLevel;
  shiftCooldown: number;
  shiftLimit: number;
}

export interface Character {
  id: number;
  isPlayer: boolean;
  role: Role;
  position: Vector3;
  velocity: Vector3;
  radius: number;
}
