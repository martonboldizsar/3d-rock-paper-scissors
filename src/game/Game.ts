import { FIXED_TIMESTEP, ROLE_NAMES, SHIFT_KEYS, validateConfig } from '../config';
import { roleBeats } from './rules';
import type { Character, GameConfig, MatchState } from '../types';
import { PhysicsWorld } from './PhysicsWorld';
import { PlayerController } from './PlayerController';
import { spawnCharacters } from './spawn';
import { Scene } from '../rendering/Scene';
import { Keyboard } from '../input/Keyboard';
import { PointerLock } from '../input/PointerLock';
import { Hud } from '../ui/Hud';
import { MatchModal } from '../ui/MatchModal';
import { getPopulation } from './population';

export class Game {
  private state: MatchState = 'menu';
  private config: GameConfig | null = null;
  private originalPlayerRole: Character['role'] | null = null;
  private characters: Character[] = [];
  private physics: PhysicsWorld | null = null;
  private playerController: PlayerController | null = null;
  private accumulator = 0;
  private previousTime = 0;
  private elapsedActive = 0;
  private pendingLockIntent: 'start' | 'resume' | null = null;
  private readonly keyboard: Keyboard;
  private readonly pointerLock: PointerLock;
  private readonly hud: Hud;
  private readonly modal: MatchModal;

  constructor(
    private readonly scene: Scene,
    private readonly menuRoot: HTMLElement,
  ) {
    const hudRoot = document.querySelector<HTMLElement>('#hud');
    const modalRoot = document.querySelector<HTMLElement>('#modal-root');
    const timerRoot = document.querySelector<HTMLElement>('#shift-timer');
    if (!hudRoot || !modalRoot || !timerRoot) throw new Error('Game overlay containers are missing.');
    this.hud = new Hud(hudRoot, timerRoot);
    this.modal = new MatchModal(modalRoot);
    this.pointerLock = new PointerLock(scene.renderer.domElement);
    this.keyboard = new Keyboard((code) => {
      if (code === 'KeyP' && this.state === 'playing') this.pause();
      if (code === 'Escape' && this.state === 'playing') this.pause();
      if (code in SHIFT_KEYS && this.state === 'playing') this.shiftForm(SHIFT_KEYS[code]);
    });

    this.pointerLock.onChange((owned) => {
      if (owned && (this.state === 'starting' || this.state === 'paused') && this.pendingLockIntent) {
        this.state = 'playing';
        this.modal.clear();
        this.menuRoot.hidden = true;
        this.hud.setVisible(true);
        this.accumulator = 0;
        this.previousTime = performance.now();
        this.keyboard.clear();
        this.pendingLockIntent = null;
      } else if (!owned && this.state === 'playing') {
        this.pause();
      }
    });
    this.pointerLock.onError(() => {
      if (this.state === 'starting' || this.state === 'paused') {
        this.modal.showCaptureError('Pointer lock was denied. Click Continue to retry.');
      }
    });
    window.addEventListener('blur', () => {
      if (this.state === 'playing') this.pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') this.pause();
    });
    document.addEventListener('mousemove', (event) => {
      if (this.state === 'playing' && this.pointerLock.isOwned() && this.playerController) {
        this.playerController.addMouseMovement(event.movementX, event.movementY);
      }
    });

    requestAnimationFrame(this.frame);
  }

  start(config: unknown): void {
    const snapshot = validateConfig(config);
    this.startMatch(snapshot);
  }

  replay(): void {
    if (!this.config) return;
    this.startMatch({ ...this.config });
  }

  returnToMenu(): void {
    this.state = 'menu';
    this.pendingLockIntent = null;
    this.pointerLock.release();
    this.keyboard.clear();
    this.modal.clear();
    this.hud.setVisible(false);
    this.scene.clearCharacters();
    this.characters = [];
    this.physics = null;
    this.playerController = null;
    this.accumulator = 0;
    this.elapsedActive = 0;
    this.menuRoot.hidden = false;
  }

  private startMatch(config: GameConfig): void {
    this.stopCurrentMatch();
    this.config = { ...config };
    this.originalPlayerRole = config.playerRole;
    this.characters = spawnCharacters(config);
    this.physics = new PhysicsWorld(this.characters, config);
    this.playerController = new PlayerController(config);
    this.elapsedActive = 0;
    this.accumulator = 0;
    this.scene.rebuildArena(config.arenaSize);
    this.scene.syncCharacters(this.characters);
    this.hud.update(this.characters, config.playerRole, 0, config.shiftCooldown, config.shiftLimit);
    this.hud.setVisible(true);
    this.menuRoot.hidden = true;
    this.state = 'starting';
    this.pendingLockIntent = 'start';
    this.modal.clear();
    this.requestCapture();
  }

  private stopCurrentMatch(): void {
    this.pointerLock.release();
    this.keyboard.clear();
    this.scene.clearCharacters();
  }

  private requestCapture(): void {
    this.pointerLock.request((message) => {
      this.modal.showPaused({
        continueMatch: () => this.continueMatch(),
        restart: () => this.replay(),
        returnToMenu: () => this.returnToMenu(),
      });
      this.modal.showCaptureError(message);
    });
  }

  private continueMatch(): void {
    if (this.state !== 'paused' && this.state !== 'starting') return;
    this.pendingLockIntent = this.state === 'starting' ? 'start' : 'resume';
    this.requestCapture();
  }

  private pause(): void {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.accumulator = 0;
    this.keyboard.clear();
    this.pointerLock.release();
    this.modal.showPaused({
      continueMatch: () => this.continueMatch(),
      restart: () => this.replay(),
      returnToMenu: () => this.returnToMenu(),
    });
  }

  private frame = (now: number): void => {
    if (this.previousTime === 0) this.previousTime = now;
    const delta = Math.min((now - this.previousTime) / 1000, 0.1);
    this.previousTime = now;

    if (this.state === 'playing') {
      this.accumulator += delta;
      let substeps = 0;
      while (this.accumulator >= FIXED_TIMESTEP && this.state === 'playing' && substeps < 12) {
        this.fixedStep(FIXED_TIMESTEP);
        this.accumulator -= FIXED_TIMESTEP;
        substeps++;
      }
      if (substeps === 12) this.accumulator = 0;
      this.updateCamera(delta);
    }

    this.scene.render();
    requestAnimationFrame(this.frame);
  };

  private fixedStep(dt: number): void {
    if (!this.physics || !this.playerController || !this.config || !this.originalPlayerRole) return;
    const player = this.characters.find((character) => character.isPlayer);
    if (!player) return;

    this.playerController.update(player, this.keyboard.held, dt);
    this.physics.step(
      dt,
      () => this.enterResult(false),
      () => this.enterResult(true),
    );
    this.elapsedActive += dt;
    this.refreshView();
  }

  private shiftForm(role: Character['role']): void {
    if (this.physics?.shiftPlayer(role)) this.refreshView();
  }

  private refreshView(): void {
    if (!this.physics || !this.config || !this.originalPlayerRole) return;
    this.scene.syncCharacters(this.characters);
    this.hud.update(
      this.characters,
      this.originalPlayerRole,
      this.physics.shiftCooldownRemaining,
      this.config.shiftCooldown,
      this.physics.shiftsRemaining,
    );
  }

  private updateCamera(dt: number): void {
    if (!this.playerController) return;
    const player = this.characters.find((character) => character.isPlayer);
    if (!player) return;
    const pose = this.playerController.getCameraPose(player.position);
    const blend = 1 - Math.exp(-12 * dt);
    this.scene.camera.position.lerp(pose.position, blend);
    this.scene.camera.lookAt(pose.target);
  }

  private enterResult(won: boolean): void {
    if (this.state !== 'playing') return;
    this.state = won ? 'won' : 'lost';
    this.accumulator = 0;
    this.keyboard.clear();
    this.pointerLock.release();
    const player = this.characters.find((character) => character.isPlayer);
    const counts = getPopulation(this.characters);
    const botCount = this.characters.length - 1;
    // On a loss the player already carries the winner's form.
    const explanation = won || !player
      ? `All ${botCount} bots converted to ${ROLE_NAMES[this.originalPlayerRole!]}.`
      : `${ROLE_NAMES[player.role]} defeated you while you were ${ROLE_NAMES[roleBeats(player.role)]}.`;
    this.modal.showResult(
      won,
      ROLE_NAMES[this.originalPlayerRole!],
      explanation,
      `Rock: ${counts.rock} · Paper: ${counts.paper} · Scissors: ${counts.scissors}`,
      this.elapsedActive,
      {
        playAgain: () => this.replay(),
        returnToMenu: () => this.returnToMenu(),
      },
    );
  }
}
