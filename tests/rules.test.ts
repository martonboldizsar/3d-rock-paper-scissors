import { describe, expect, it } from 'vitest';
import { resolveCollision } from '../src/game/rules';
import type { Role } from '../src/types';

describe('collision rules', () => {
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
