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
  shiftCooldown: 8,
  shiftLimit: 5,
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

  it('keeps a shifted form until the cooldown ends, then restores the original', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'paper', [15, 0, 0]);
    const world = new PhysicsWorld([player, bot], { ...config, shiftCooldown: 1 });

    expect(world.shiftPlayer('rock')).toBe(false);
    expect(world.shiftPlayer('scissors')).toBe(true);
    for (let i = 0; i < 119; i++) world.step(1 / 120, () => {}, () => {});
    expect(world.shiftPlayer('paper')).toBe(false);
    expect(player.role).toBe('scissors');
    world.step(1 / 120, () => {}, () => {});
    expect(player.role).toBe('rock');
    expect(world.shiftPlayer('paper')).toBe(true);
  });

  it('refuses shifts once the per-match limit is used up', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'paper', [15, 0, 0]);
    const world = new PhysicsWorld([player, bot], { ...config, shiftCooldown: 1, shiftLimit: 1 });

    expect(world.shiftPlayer('scissors')).toBe(true);
    for (let i = 0; i < 120; i++) world.step(1 / 120, () => {}, () => {});
    expect(player.role).toBe('rock');
    expect(world.shiftsRemaining).toBe(0);
    expect(world.shiftPlayer('paper')).toBe(false);
  });

  it('applies a shifted form to a bot already in contact', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'rock', [1.5, 0, 0]);
    const other = character(2, 'paper', [10, 10, 10]);
    const world = new PhysicsWorld([player, bot, other], config);
    world.step(1 / 120, () => {}, () => {});
    world.shiftPlayer('paper');
    // A tiny step keeps the bodies overlapping before the bot can drift away.
    world.step(1e-4, () => {}, () => {});
    expect(bot.role).toBe('paper');
  });

  it('wins only when bots match the original form, not the shifted one', () => {
    const player = character(0, 'rock', [0, 0, 0], true);
    const bot = character(1, 'paper', [10, 10, 10]);
    let wins = 0;
    const world = new PhysicsWorld([player, bot], config);
    world.shiftPlayer('paper');
    world.step(1 / 120, () => {}, () => wins++);
    expect(wins).toBe(0);
    bot.role = 'rock';
    world.step(1 / 120, () => {}, () => wins++);
    expect(wins).toBe(1);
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
