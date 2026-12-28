import * as THREE from 'three';
import type { Character } from '../types';
import { Arena } from './Arena';
import { createCharacterModel } from './CharacterModels';

export class Scene {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly threeScene = new THREE.Scene();
  readonly arena: Arena;
  private readonly mounts: HTMLElement;
  private readonly meshes = new Map<number, THREE.Group>();
  private roles = new Map<number, string>();

  constructor(mount: HTMLElement) {
    this.mounts = mount;
    this.threeScene.background = new THREE.Color(0x090d18);
    this.threeScene.fog = new THREE.Fog(0x090d18, 55, 180);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 300);
    this.arena = new Arena(this.threeScene);

    const hemi = new THREE.HemisphereLight(0xaedcff, 0x161020, 1.35);
    this.threeScene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(25, 35, 20);
    this.threeScene.add(key);
    const rim = new THREE.DirectionalLight(0x7abaff, 1);
    rim.position.set(-30, -15, -25);
    this.threeScene.add(rim);

    window.addEventListener('resize', this.resize);
    this.resize();
  }

  rebuildArena(size: 'small' | 'medium' | 'big'): void {
    this.arena.rebuild(size);
  }

  syncCharacters(characters: Character[]): void {
    for (const character of characters) {
      let group = this.meshes.get(character.id);
      if (!group || this.roles.get(character.id) !== character.role) {
        if (group) this.threeScene.remove(group);
        group = createCharacterModel(character.role, character.isPlayer);
        this.meshes.set(character.id, group);
        this.roles.set(character.id, character.role);
        this.threeScene.add(group);
      }
      group.position.copy(character.position);
      if (!character.isPlayer) {
        group.rotation.x += 0.012;
        group.rotation.y += 0.018;
      }
    }
  }

  clearCharacters(): void {
    for (const group of this.meshes.values()) this.threeScene.remove(group);
    this.meshes.clear();
    this.roles.clear();
  }

  render(): void {
    this.renderer.render(this.threeScene, this.camera);
  }

  private resize = (): void => {
    const width = this.mounts.clientWidth;
    const height = this.mounts.clientHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  };
}
