import { describe, expect, it } from 'vitest';
import { arenaHalfExtent, spawnCharacters } from '../src/game/spawn';
import type { GameConfig } from '../src/types';

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe('spawning', () => {
  const base: GameConfig = {
    playerRole: 'rock',
    botCount: 12,
    arenaSize: 'small',
    playerSpeed: 3,
    botSpeed: 3,
    chaseIntensity: 3,
    shiftCooldown: 8,
    shiftLimit: 5,
  };

  it('creates exactly N+1 entities', () => {
    expect(spawnCharacters(base, seeded(42))).toHaveLength(13);
  });

  it('is reproducible and keeps positions within radius-aware bounds', () => {
    const first = spawnCharacters(base, seeded(7));
    const second = spawnCharacters(base, seeded(7));
    expect(first.map((character) => character.position.toArray())).toEqual(
      second.map((character) => character.position.toArray()),
    );
    const bound = arenaHalfExtent(base.arenaSize) - 1;
    for (const character of first) {
      expect(Math.abs(character.position.x)).toBeLessThanOrEqual(bound);
      expect(Math.abs(character.position.y)).toBeLessThanOrEqual(bound);
      expect(Math.abs(character.position.z)).toBeLessThanOrEqual(bound);
    }
  });

  it('reports arena bounds consistently', () => {
    expect(arenaHalfExtent('small')).toBe(18);
    expect(arenaHalfExtent('medium')).toBe(30);
    expect(arenaHalfExtent('big')).toBe(45);
  });
});
