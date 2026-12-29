import type { ArenaSize, GameConfig, Role, SpeedLevel } from './types';

export const DEFAULT_CONFIG: GameConfig = {
  playerRole: 'rock',
  botCount: 32,
  arenaSize: 'medium',
  playerSpeed: 3,
  botSpeed: 3,
  chaseIntensity: 3,
};

export const ARENA_SIZES: Record<ArenaSize, number> = {
  small: 36,
  medium: 60,
  big: 90,
};

export const PLAYER_SPEEDS: Record<SpeedLevel, number> = {
  1: 4,
  2: 6,
  3: 9,
  4: 13,
  5: 18,
};

export const BOT_SPEEDS: Record<SpeedLevel, number> = {
  1: 3,
  2: 5,
  3: 8,
  4: 11,
  5: 15,
};

export const CHASE_ACCELERATION: Record<SpeedLevel, number> = {
  1: 2,
  2: 3.5,
  3: 5,
  4: 7,
  5: 9,
};

export const CHASE_DETECTION_RANGE = 22;

export const CHARACTER_RADIUS = 1;
export const FIXED_TIMESTEP = 1 / 120;
export const BOT_LIMIT = 120;

export const ROLE_NAMES: Record<Role, string> = {
  rock: 'Rock',
  paper: 'Paper',
  scissors: 'Scissors',
};

export function validateConfig(value: unknown): GameConfig {
  if (!value || typeof value !== 'object') {
    throw new Error('Game settings are invalid.');
  }

  const candidate = value as Record<string, unknown>;
  const roles: Role[] = ['rock', 'paper', 'scissors'];
  const sizes: ArenaSize[] = ['small', 'medium', 'big'];

  if (!roles.includes(candidate.playerRole as Role)) {
    throw new Error('Choose a valid player form.');
  }
  if (!sizes.includes(candidate.arenaSize as ArenaSize)) {
    throw new Error('Choose a valid arena size.');
  }

  const botCount = candidate.botCount;
  if (
    typeof botCount !== 'number'
    || !Number.isFinite(botCount)
    || !Number.isInteger(botCount)
    || botCount < 1
    || botCount > BOT_LIMIT
  ) {
    throw new Error(`Bot count must be a whole number from 1 to ${BOT_LIMIT}.`);
  }

  if (!isValidSpeed(candidate.playerSpeed)) {
    throw new Error('Player speed must be between 1 and 5.');
  }
  if (!isValidSpeed(candidate.botSpeed)) {
    throw new Error('Bot speed must be between 1 and 5.');
  }
  if (!isValidSpeed(candidate.chaseIntensity)) {
    throw new Error('Prey-chase intensity must be between 1 and 5.');
  }

  return {
    playerRole: candidate.playerRole as Role,
    botCount,
    arenaSize: candidate.arenaSize as ArenaSize,
    playerSpeed: candidate.playerSpeed as SpeedLevel,
    botSpeed: candidate.botSpeed as SpeedLevel,
    chaseIntensity: candidate.chaseIntensity as SpeedLevel,
  };
}

function isValidSpeed(value: unknown): value is SpeedLevel {
  return typeof value === 'number'
    && Number.isInteger(value)
    && value >= 1
    && value <= 5;
}
