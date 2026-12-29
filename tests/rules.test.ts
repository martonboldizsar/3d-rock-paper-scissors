import { describe, expect, it } from 'vitest';
import { resolveCollision, roleBeats, rolePredator } from '../src/game/rules';
import type { Role } from '../src/types';

describe('collision rules', () => {
  it('uses identical predator and prey mappings for every role', () => {
    expect(roleBeats('rock')).toBe('scissors');
    expect(rolePredator('rock')).toBe('paper');
    expect(roleBeats('paper')).toBe('rock');
    expect(rolePredator('paper')).toBe('scissors');
    expect(roleBeats('scissors')).toBe('paper');
    expect(rolePredator('scissors')).toBe('rock');
  });
  it('handles all nine ordered pair combinations', () => {
    const roles: Role[] = ['rock', 'paper', 'scissors'];
    const expected: Record<string, [Role, Role]> = {
      'rock-rock': ['rock', 'rock'],
      'rock-paper': ['paper', 'paper'],
      'rock-scissors': ['rock', 'rock'],
      'paper-rock': ['paper', 'paper'],
      'paper-paper': ['paper', 'paper'],
      'paper-scissors': ['scissors', 'scissors'],
      'scissors-rock': ['rock', 'rock'],
      'scissors-paper': ['scissors', 'scissors'],
      'scissors-scissors': ['scissors', 'scissors'],
    };
    for (const a of roles) {
      for (const b of roles) {
        expect(resolveCollision(a, b)).toEqual(expected[`${a}-${b}`]);
      }
    }
  });
});
