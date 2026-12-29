import { Vector3 } from 'three';
import { arenaHalfExtent } from './spawn';
import { resolveCollision, roleBeats, rolePredator } from './rules';
import { BOT_SPEEDS, CHASE_ACCELERATION, CHASE_DETECTION_RANGE } from '../config';
import type { Character, GameConfig, Role } from '../types';

export class PhysicsWorld {
  readonly characters: Character[];
  private readonly contacts = new Set<string>();
  private readonly half: number;
  private readonly chaseAcceleration: number;
  private readonly botBaseSpeed: number;
  private readonly goalRole: Role;
  private readonly shiftCooldown: number;
  private cooldownRemaining = 0;
  private shiftsLeft: number;
  private terminated = false;

  constructor(characters: Character[], config: GameConfig) {
    this.characters = characters;
    this.goalRole = config.playerRole;
    this.shiftCooldown = config.shiftCooldown;
    this.shiftsLeft = config.shiftLimit;
    this.half = arenaHalfExtent(config.arenaSize);
    this.chaseAcceleration = CHASE_ACCELERATION[config.chaseIntensity];
    this.botBaseSpeed = BOT_SPEEDS[config.botSpeed];
  }

  get shiftCooldownRemaining(): number {
    return this.cooldownRemaining;
  }

  get shiftsRemaining(): number {
    return this.shiftsLeft;
  }

  shiftPlayer(role: Role): boolean {
    const player = this.characters.find((character) => character.isPlayer);
    if (!player || this.terminated || this.cooldownRemaining > 0 || this.shiftsLeft === 0 || player.role === role) {
      return false;
    }
    this.setPlayerForm(player, role);
    this.cooldownRemaining = this.shiftCooldown;
    this.shiftsLeft--;
    return true;
  }

  private setPlayerForm(player: Character, role: Role): void {
    player.role = role;

    // Anyone already touching the player must be matched against the new form.
    for (const key of this.contacts) {
      if (key.split(':').includes(String(player.id))) this.contacts.delete(key);
    }
  }

  private tickShiftTimer(dt: number): void {
    if (this.cooldownRemaining === 0) return;
    const remaining = this.cooldownRemaining - dt;
    this.cooldownRemaining = remaining > 1e-9 ? remaining : 0;
    if (this.cooldownRemaining > 0) return;

    const player = this.characters.find((character) => character.isPlayer);
    if (player) this.setPlayerForm(player, this.goalRole);
  }

  step(dt: number, onPlayerLoss: () => void, onWin: () => void): void {
    if (this.terminated) return;

    this.tickShiftTimer(dt);

    for (const character of this.characters) {
      if (!character.isPlayer) this.applyPreyChasing(character, dt);
      character.position.addScaledVector(character.velocity, dt);
      this.resolveWall(character);
    }

    const pairs: Array<[Character, Character]> = [];
    for (let i = 0; i < this.characters.length; i++) {
      for (let j = i + 1; j < this.characters.length; j++) {
        pairs.push([this.characters[i], this.characters[j]]);
      }
    }
    pairs.sort((a, b) => `${a[0].id}:${a[1].id}`.localeCompare(`${b[0].id}:${b[1].id}`));

    const touching = new Set<string>();
    for (const [a, b] of pairs) {
      if (this.terminated) break;
      if (this.resolveContact(a, b)) {
        const key = pairKey(a, b);
        touching.add(key);
        if (!this.contacts.has(key)) {
          this.contacts.add(key);
          const originalA = a.role;
          const originalB = b.role;
          const [newA, newB] = resolveCollision(a.role, b.role);
          a.role = newA;
          b.role = newB;

          if (!a.isPlayer && !b.isPlayer) continue;
          if (b.isPlayer && originalA !== originalB && originalB !== newB) {
            this.terminate(onPlayerLoss);
          } else if (a.isPlayer && originalA !== originalB && originalA !== newA) {
            this.terminate(onPlayerLoss);
          }
        }
      }
    }

    for (const key of this.contacts) {
      if (!touching.has(key)) this.contacts.delete(key);
    }

    for (const character of this.characters) this.resolveWall(character);
    if (!this.terminated) {
      const botsMatch = this.characters
        .filter((character) => !character.isPlayer)
        .every((character) => character.role === this.goalRole);
      if (botsMatch) {
        this.terminated = true;
        onWin();
      }
    }
  }

  private terminate(onLoss: () => void): void {
    if (this.terminated) return;
    this.terminated = true;
    onLoss();
  }

  private resolveContact(a: Character, b: Character): boolean {
    const dx = b.position.x - a.position.x;
    const dy = b.position.y - a.position.y;
    const dz = b.position.z - a.position.z;
    const radius = a.radius + b.radius;
    const distanceSquared = dx * dx + dy * dy + dz * dz;
    if (distanceSquared > radius * radius) return false;

    let distance = Math.sqrt(distanceSquared);
    let normal: Vector3;
    if (distance < 1e-8) {
      normal = new Vector3(1, 0, 0);
      distance = 0;
    } else {
      normal = new Vector3(dx / distance, dy / distance, dz / distance);
    }

    const penetration = radius - distance;
    if (penetration > 0) {
      const correction = Math.max(penetration - 0.001, 0) * 0.5;
      a.position.addScaledVector(normal, -correction);
      b.position.addScaledVector(normal, correction);
    }

    const relativeX = b.velocity.x - a.velocity.x;
    const relativeY = b.velocity.y - a.velocity.y;
    const relativeZ = b.velocity.z - a.velocity.z;
    const normalSpeed =
      relativeX * normal.x + relativeY * normal.y + relativeZ * normal.z;
    if (normalSpeed < 0) {
      const impulse = -normalSpeed;
      a.velocity.x -= impulse * normal.x;
      a.velocity.y -= impulse * normal.y;
      a.velocity.z -= impulse * normal.z;
      b.velocity.x += impulse * normal.x;
      b.velocity.y += impulse * normal.y;
      b.velocity.z += impulse * normal.z;
    }
    return true;
  }

  private resolveWall(character: Character): void {
    const bound = this.half - character.radius;
    for (const axis of ['x', 'y', 'z'] as const) {
      if (character.position[axis] > bound) {
        character.position[axis] = bound;
        if (character.velocity[axis] > 0) character.velocity[axis] *= -1;
      } else if (character.position[axis] < -bound) {
        character.position[axis] = -bound;
        if (character.velocity[axis] < 0) character.velocity[axis] *= -1;
      }
    }
  }

  private applyPreyChasing(character: Character, dt: number): void {
    const preyRole = roleBeats(character.role);
    const predatorRole = rolePredator(character.role);
    let nearestPrey: Character | null = null;
    let nearestPredator: Character | null = null;
    let preyDistance = CHASE_DETECTION_RANGE;
    let predatorDistance = CHASE_DETECTION_RANGE;

    for (const other of this.characters) {
      if (other === character) continue;
      const distance = character.position.distanceTo(other.position);
      if (distance >= CHASE_DETECTION_RANGE) continue;

      if (other.role === preyRole && distance < preyDistance) {
        nearestPrey = other;
        preyDistance = distance;
      }
      if (other.role === predatorRole && distance < predatorDistance) {
        nearestPredator = other;
        predatorDistance = distance;
      }
    }

    const steering = new Vector3();
    if (nearestPrey) {
      steering.subVectors(nearestPrey.position, character.position);
      if (steering.lengthSq() > 1e-8) steering.normalize();
    }
    if (nearestPredator) {
      const escape = new Vector3().subVectors(character.position, nearestPredator.position);
      if (escape.lengthSq() > 1e-8) {
        escape.normalize();
        steering.add(escape.multiplyScalar(1.15));
      }
    }
    if (steering.lengthSq() < 1e-8) return;

    steering.normalize().multiplyScalar(this.botBaseSpeed);
    const blend = 1 - Math.exp(-this.chaseAcceleration * dt);
    character.velocity.lerp(steering, blend);
  }
}

function pairKey(a: Character, b: Character): string {
  const low = Math.min(a.id, b.id);
  const high = Math.max(a.id, b.id);
  return `${low}:${high}`;
}
