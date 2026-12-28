import * as THREE from 'three';
import { ARENA_SIZES } from '../config';
import type { ArenaSize } from '../types';

export class Arena {
  private readonly scene: THREE.Scene;
  private box: THREE.Mesh | null = null;
  private edges: THREE.LineSegments | null = null;
  private grid: THREE.GridHelper | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  rebuild(size: ArenaSize): number {
    if (this.box) {
      this.scene.remove(this.box);
      this.box.geometry.dispose();
      (this.box.material as THREE.Material).dispose();
    }
    if (this.edges) {
      this.scene.remove(this.edges);
      this.edges.geometry.dispose();
      (this.edges.material as THREE.Material).dispose();
    }
    if (this.grid) {
      this.scene.remove(this.grid);
      this.grid.geometry.dispose();
      (this.grid.material as THREE.Material).dispose();
    }

    const side = ARENA_SIZES[size];
    const geometry = new THREE.BoxGeometry(side, side, side);
    const material = new THREE.MeshBasicMaterial({
      color: 0x2c4766,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.box = new THREE.Mesh(geometry, material);
    this.scene.add(this.box);

    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x89a9c9, transparent: true, opacity: 0.55 });
    this.edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    this.scene.add(this.edges);

    this.grid = new THREE.GridHelper(side, 12, 0x5a7e9f, 0x30455d);
    this.grid.material = new THREE.LineBasicMaterial({ color: 0x4a6682, transparent: true, opacity: 0.22 });
    this.grid.position.y = -side / 2;
    this.scene.add(this.grid);
    return side;
  }
}
