import { Vector3 } from 'three';
import { PLAYER_SPEEDS } from '../config';
import type { Character, GameConfig } from '../types';

export class PlayerController {
  yaw = 0;
  pitch = 0;

  constructor(private readonly config: GameConfig) {}

  addMouseMovement(movementX: number, movementY: number): void {
    this.yaw -= movementX * 0.0025;
    this.pitch -= movementY * 0.0025;
    this.pitch = Math.max(-Math.PI * 0.44, Math.min(Math.PI * 0.44, this.pitch));
  }

  update(player: Character, keys: Set<string>, dt: number): void {
    const forward = new Vector3(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    ).normalize();
    const right = new Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
    const desired = new Vector3();

    if (keys.has('KeyW')) desired.add(forward);
    if (keys.has('KeyS')) desired.sub(forward);
    if (keys.has('KeyD')) desired.add(right);
    if (keys.has('KeyA')) desired.sub(right);
    if (keys.has('Space')) desired.y += 1;
    if (keys.has('ShiftLeft') || keys.has('ShiftRight')) desired.y -= 1;

    if (desired.lengthSq() > 0) desired.normalize();
    desired.multiplyScalar(PLAYER_SPEEDS[this.config.playerSpeed]);

    const response = keys.size === 0 ? 8 : 7;
    const blend = 1 - Math.exp(-response * dt);
    player.velocity.lerp(desired, blend);
  }

  getCameraPose(playerPosition: Vector3): { position: Vector3; target: Vector3 } {
    const forward = new Vector3(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    ).normalize();
    const position = playerPosition.clone().addScaledVector(forward, -8);
    position.y += 2;
    const target = playerPosition.clone().addScaledVector(forward, 3);
    return { position, target };
  }
}
