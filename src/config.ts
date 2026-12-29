import type { ArenaSize, GameConfig, Role, SpeedLevel } from './types';

export const DEFAULT_CONFIG: GameConfig = {
  playerRole: 'rock',
  botCount: 32,
  arenaSize: 'medium',
  playerSpeed: 3,
  botSpeed: 3,
  chaseIntensity: 3,
  shiftCooldown: 8,
  shiftLimit: 5,
};

export const SHIFT_COOLDOWN_MIN = 1;
export const SHIFT_COOLDOWN_MAX = 30;
export const SHIFT_LIMIT_MIN = 1;
export const SHIFT_LIMIT_MAX = 20;

export const SHIFT_KEYS: Record<string, Role> = {
  Digit1: 'rock',
  Digit2: 'paper',
  Digit3: 'scissors',
  Numpad1: 'rock',
  Numpad2: 'paper',
  Numpad3: 'scissors',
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
  const shiftCooldown = candidate.shiftCooldown;
  if (
    typeof shiftCooldown !== 'number'
    || !Number.isInteger(shiftCooldown)
    || shiftCooldown < SHIFT_COOLDOWN_MIN
    || shiftCooldown > SHIFT_COOLDOWN_MAX
  ) {
    throw new Error(
      `Shift cooldown must be a whole number from ${SHIFT_COOLDOWN_MIN} to ${SHIFT_COOLDOWN_MAX} seconds.`,
    );
  }

  const shiftLimit = candidate.shiftLimit;
  if (
    typeof shiftLimit !== 'number'
    || !Number.isInteger(shiftLimit)
    || shiftLimit < SHIFT_LIMIT_MIN
    || shiftLimit > SHIFT_LIMIT_MAX
  ) {
    throw new Error(
      `Form shifts must be a whole number from ${SHIFT_LIMIT_MIN} to ${SHIFT_LIMIT_MAX}.`,
    );
  }

  return {
    playerRole: candidate.playerRole as Role,
    botCount,
    arenaSize: candidate.arenaSize as ArenaSize,
    playerSpeed: candidate.playerSpeed as SpeedLevel,
    botSpeed: candidate.botSpeed as SpeedLevel,
    chaseIntensity: candidate.chaseIntensity as SpeedLevel,
    shiftCooldown,
    shiftLimit,
  };
}

function isValidSpeed(value: unknown): value is SpeedLevel {
  return typeof value === 'number'
    && Number.isInteger(value)
    && value >= 1
    && value <= 5;
}
