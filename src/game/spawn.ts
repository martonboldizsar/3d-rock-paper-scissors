import { Vector3 } from 'three';
import { BOT_SPEEDS, CHARACTER_RADIUS } from '../config';
import type { Character, GameConfig, Role } from '../types';

export function spawnCharacters(
  config: GameConfig,
  random: () => number = Math.random,
): Character[] {
  const half = arenaHalfExtent(config.arenaSize);
  const roles: Role[] = ['rock', 'paper', 'scissors'];
  const player: Character = {
    id: 0,
    isPlayer: true,
    role: config.playerRole,
    position: new Vector3(0, 0, 0),
    velocity: new Vector3(),
    radius: CHARACTER_RADIUS,
  };
  const characters = [player];

  for (let id = 1; id <= config.botCount; id++) {
    const position = findPosition(characters, half, random);
    if (!position) throw new Error(`Could not place bot ${id}. Try a smaller bot count or larger arena.`);
    const direction = randomDirection(random);
    const speed = BOT_SPEEDS[config.botSpeed];
    characters.push({
      id,
      isPlayer: false,
      role: roles[Math.floor(random() * roles.length) % roles.length],
      position,
      velocity: direction.multiplyScalar(speed),
      radius: CHARACTER_RADIUS,
    });
  }

  return characters;
}

export function arenaHalfExtent(size: 'small' | 'medium' | 'big'): number {
  if (size === 'small') return 18;
  if (size === 'big') return 45;
  return 30;
}

function findPosition(
  characters: Character[],
  half: number,
  random: () => number,
): Vector3 | null {
  const limit = 48 + characters.length * 4;
  const bound = half - CHARACTER_RADIUS - 0.25;

  for (let attempt = 0; attempt < limit; attempt++) {
    const position = new Vector3(
      randomRange(-bound, bound, random),
      randomRange(-bound, bound, random),
      randomRange(-bound, bound, random),
    );
    const safe = characters.every((character) => {
      const required = character.radius + CHARACTER_RADIUS + 0.5;
      if (character.isPlayer) {
        return position.distanceTo(character.position) >= 5;
      }
      return position.distanceTo(character.position) >= required;
    });
    if (safe) return position;
  }

  const step = 3.5;
  for (let x = -bound; x <= bound; x += step) {
    for (let y = -bound; y <= bound; y += step) {
      for (let z = -bound; z <= bound; z += step) {
        const position = new Vector3(x, y, z);
        if (characters.every((character) =>
          position.distanceTo(character.position) >= character.radius + CHARACTER_RADIUS + 0.25
        )) {
          return position;
        }
      }
    }
  }
  return null;
}

export function randomDirection(random: () => number = Math.random): Vector3 {
  const z = random() * 2 - 1;
  const angle = random() * Math.PI * 2;
  const radial = Math.sqrt(Math.max(0, 1 - z * z));
  return new Vector3(radial * Math.cos(angle), z, radial * Math.sin(angle)).normalize();
}

function randomRange(min: number, max: number, random: () => number): number {
  return min + (max - min) * random();
}
