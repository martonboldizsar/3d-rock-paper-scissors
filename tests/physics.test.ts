import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { PhysicsWorld } from '../src/game/PhysicsWorld';
import type { Character, GameConfig } from '../src/types';

function character(id: number, role: Character['role'], position: number[], isPlayer = false): Character {
  return {
    id,
    isPlayer,
    role,
    position: new Vector3(...position as [number, number, number]),
    velocity: new Vector3(),
    radius: 1,
  };
}

const config: GameConfig = {
  playerRole: 'rock',
  botCount: 2,
  arenaSize: 'small',
  playerSpeed: 3,
  botSpeed: 3,
  chaseIntensity: 3,
};

describe('physics', () => {
  it('chases prey and flees predators with role-neutral shared behavior', () => {
    const rock = character(1, 'rock', [0, 0, 0]);
    const scissors = character(2, 'scissors', [5, 0, 0]);
    const world = new PhysicsWorld([rock, scissors], config);
    world.step(1 / 120, () => {}, () => {});
    expect(rock.velocity.x).toBeGreaterThan(0);
    expect(scissors.velocity.x).toBeGreaterThan(0);

    const paper = character(3, 'paper', [4, 0, 0]);
    const fleeingRock = character(4, 'rock', [0, 0, 0]);
    const predatorWorld = new PhysicsWorld([fleeingRock, paper], config);
    predatorWorld.step(1 / 120, () => {}, () => {});
    expect(fleeingRock.velocity.x).toBeLessThan(0);
  });

  it('reflects all six wall planes', () => {
    const wallCharacter = character(1, 'rock', [17.2, 17.2, 17.2]);
    wallCharacter.velocity.set(5, 5, 5);
    const world = new PhysicsWorld([wallCharacter], config);
    world.step(0.01, () => {}, () => {});
    expect(wallCharacter.position.x).toBe(17);
    expect(wallCharacter.position.y).toBe(17);
    expect(wallCharacter.position.z).toBe(17);
    expect(wallCharacter.velocity.x).toBe(-5);
    expect(wallCharacter.velocity.y).toBe(-5);
    expect(wallCharacter.velocity.z).toBe(-5);
  });

  it('exchanges head-on equal-mass velocities and does not duplicate a matchup', () => {
    const a = character(1, 'rock', [0, 0, 0]);
    const b = character(2, 'rock', [1.5, 0, 0]);
    a.velocity.set(2, 0, 0);
    b.velocity.set(-2, 0, 0);
    const world = new PhysicsWorld([a, b], config);
    world.step(1 / 120, () => {}, () => {});
    expect(a.velocity.x).toBeCloseTo(-2);
    expect(b.velocity.x).toBeCloseTo(2);
    expect(a.role).toBe('rock');
    expect(b.role).toBe('rock');
  });

  it('converts a bot on a different-form contact', () => {
    const a = character(1, 'rock', [0, 0, 0]);
    const b = character(2, 'paper', [1.5, 0, 0]);
    const world = new PhysicsWorld([a, b], config);
    world.step(1 / 120, () => {}, () => {});
    expect(a.role).toBe('paper');
    expect(b.role).toBe('paper');
  });

  it('enters an immediate loss on player conversion', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'paper', [1.5, 0, 0]);
    let lossCount = 0;
    const world = new PhysicsWorld([player, bot], config);
    world.step(1 / 120, () => lossCount++, () => {});
    expect(lossCount).toBe(1);
    expect(player.role).toBe('paper');
  });

  it('wins once every bot matches the original player role', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'rock', [10, 10, 10]);
    let winCount = 0;
    const world = new PhysicsWorld([player, bot], config);
    world.step(1 / 120, () => {}, () => winCount++);
    expect(winCount).toBe(1);
  });
});
