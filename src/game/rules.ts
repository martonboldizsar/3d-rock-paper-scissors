import type { Role } from '../types';

export function resolveCollision(a: Role, b: Role): [Role, Role] {
  if (a === b) return [a, b];

  if (
    (a === 'rock' && b === 'scissors')
    || (a === 'scissors' && b === 'paper')
    || (a === 'paper' && b === 'rock')
  ) {
    return [a, a];
  }

  return [b, b];
}

export function roleBeats(role: Role): Role {
  if (role === 'rock') return 'scissors';
  if (role === 'paper') return 'rock';
  return 'paper';
}

export function rolePredator(role: Role): Role {
  if (role === 'rock') return 'paper';
  if (role === 'paper') return 'scissors';
  return 'rock';
}
