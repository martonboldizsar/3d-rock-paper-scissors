import * as THREE from 'three';
import type { Role } from '../types';

const shared = {
  rock: new THREE.MeshStandardMaterial({ color: 0xd86f32, roughness: 0.82, flatShading: true }),
  paper: new THREE.MeshStandardMaterial({ color: 0x43c7c9, roughness: 0.45, side: THREE.DoubleSide }),
  scissors: new THREE.MeshStandardMaterial({ color: 0x9b82d9, roughness: 0.28, metalness: 0.45 }),
};

export function createCharacterModel(role: Role, isPlayer: boolean): THREE.Group {
  const group = new THREE.Group();
  if (role === 'rock') {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), shared.rock);
    mesh.scale.set(1.05, 0.82, 1);
    group.add(mesh);
  } else if (role === 'paper') {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.12), shared.paper);
    sheet.rotation.z = Math.PI * 0.08;
    group.add(sheet);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.14), shared.paper);
    fold.rotation.z = -Math.PI * 0.08;
    fold.position.z = 0.04;
    group.add(fold);
  } else {
    for (const side of [-1, 1]) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.8, 4), shared.scissors);
      blade.scale.z = 0.18;
      blade.position.set(side * 0.35, 0.55, 0);
      blade.rotation.z = side * -0.48;
      group.add(blade);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 8, 16), shared.scissors);
      handle.position.set(side * 0.38, -0.62, 0);
      group.add(handle);
    }
    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), shared.scissors);
    pivot.position.set(0, -0.05, 0.1);
    group.add(pivot);
  }

  if (isPlayer) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.28, 0.055, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  return group;
}
