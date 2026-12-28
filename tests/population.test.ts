import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { countMatchingBots, getPopulation } from '../src/game/population';
import type { Character } from '../src/types';

describe('population', () => {
  it('counts every character and matching bots only', () => {
    const characters: Character[] = [
      { id: 0, isPlayer: true, role: 'rock', position: new Vector3(), velocity: new Vector3(), radius: 1 },
      { id: 1, isPlayer: false, role: 'rock', position: new Vector3(), velocity: new Vector3(), radius: 1 },
      { id: 2, isPlayer: false, role: 'paper', position: new Vector3(), velocity: new Vector3(), radius: 1 },
    ];
    expect(getPopulation(characters)).toEqual({ rock: 2, paper: 1, scissors: 0 });
    expect(countMatchingBots(characters, 'rock')).toBe(1);
  });
});
