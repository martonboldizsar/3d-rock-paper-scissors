import {
  BOT_LIMIT,
  ROLE_NAMES,
  SHIFT_COOLDOWN_MAX,
  SHIFT_COOLDOWN_MIN,
  SHIFT_LIMIT_MAX,
  SHIFT_LIMIT_MIN,
} from '../config';
import type { ArenaSize, GameConfig, Role, SpeedLevel } from '../types';

interface StartMenuOptions {
  initialConfig: GameConfig;
  onStart: (config: GameConfig) => void;
}

export class StartMenu {
  private readonly root: HTMLElement;
  private readonly options: StartMenuOptions;
  private config: GameConfig;

  constructor(root: HTMLElement, options: StartMenuOptions) {
    this.root = root;
    this.options = options;
    this.config = { ...options.initialConfig };
    this.render();
  }

  getConfig(): GameConfig {
    return { ...this.config };
  }

  setVisible(visible: boolean): void {
    this.root.hidden = !visible;
  }

  private render(): void {
    this.root.innerHTML = `
      <div class="menu-panel">
        <header class="menu-header">
          <p class="eyebrow">3D arena game</p>
          <h1 id="game-title">RPS: Zero Gravity</h1>
        </header>
        <form id="start-form" novalidate>
          <fieldset>
            <legend>Choose your form</legend>
            <div class="role-grid">
              ${(['rock', 'paper', 'scissors'] as Role[]).map((role) => `
                <label class="role-card ${this.config.playerRole === role ? 'selected' : ''}">
                  <input type="radio" name="playerRole" value="${role}" ${this.config.playerRole === role ? 'checked' : ''}>
                  <span class="role-symbol role-${role}" aria-hidden="true"></span>
                  <strong>${ROLE_NAMES[role]}</strong>
                </label>
              `).join('')}
            </div>
          </fieldset>

          <div class="settings-grid">
            <label class="setting">
              <span><strong>Number of bots</strong><output id="bot-count-output">${this.config.botCount}</output></span>
              <input id="bot-count" name="botCount" type="range" min="1" max="${BOT_LIMIT}" step="1" value="${this.config.botCount}">
            </label>

            <fieldset class="setting">
              <legend>Arena size</legend>
              <div class="segmented">
                ${(['small', 'medium', 'big'] as ArenaSize[]).map((size) => `
                  <label><input type="radio" name="arenaSize" value="${size}" ${this.config.arenaSize === size ? 'checked' : ''}><span>${size[0].toUpperCase() + size.slice(1)}</span></label>
                `).join('')}
              </div>
            </fieldset>

            ${this.speedControl('playerSpeed', 'Player speed')}
            ${this.speedControl('botSpeed', 'Bot speed')}
            ${this.speedControl('chaseIntensity', 'Prey-chase intensity')}

            <label class="setting">
              <span><strong>Form-shift cooldown</strong><output id="shift-cooldown-output">${this.config.shiftCooldown} s</output></span>
              <input id="shift-cooldown" name="shiftCooldown" type="range" min="${SHIFT_COOLDOWN_MIN}" max="${SHIFT_COOLDOWN_MAX}" step="1" value="${this.config.shiftCooldown}">
            </label>

            <label class="setting">
              <span><strong>Form shifts per match</strong><output id="shift-limit-output">${this.config.shiftLimit}</output></span>
              <input id="shift-limit" name="shiftLimit" type="range" min="${SHIFT_LIMIT_MIN}" max="${SHIFT_LIMIT_MAX}" step="1" value="${this.config.shiftLimit}">
            </label>
          </div>

          <p class="speed-note">1 = slowest · 5 = fastest</p>

          <details class="rules">
            <summary>Game rules</summary>
            <p>Choose Rock, Paper or Scissors. Rock beats Scissors, Scissors beats Paper, and Paper beats Rock. When two characters collide, the losing character becomes the winning form.</p>
            <p>Avoid the form that defeats yours. You win when every bot becomes your original form; you lose instantly if an opponent converts you. There is no gravity.</p>
            <p>Press 1 (Rock), 2 (Paper) or 3 (Scissors) to shift your own form. When the cooldown countdown ends, you return to your original form, which stays your goal. You have a limited number of shifts per match.</p>
            <p>Use WASD, Space and Shift to move, your mouse to look around, and P or Esc to pause.</p>
          </details>

          <p id="start-error" class="form-error" role="alert" aria-live="polite"></p>
          <button id="start-button" class="primary-button" type="submit">Start game</button>
        </form>
      </div>
    `;

    this.bind();
  }

  private speedControl(
    name: 'playerSpeed' | 'botSpeed' | 'chaseIntensity',
    label: string,
  ): string {
    const current = this.config[name];
    return `
      <fieldset class="setting">
        <legend>${label} <output id="${name}-output">${current}</output></legend>
        <div class="speed-grid">
          ${([1, 2, 3, 4, 5] as SpeedLevel[]).map((speed) => `
            <label><input type="radio" name="${name}" value="${speed}" ${current === speed ? 'checked' : ''}><span>${speed}</span></label>
          `).join('')}
        </div>
      </fieldset>
    `;
  }

  private bind(): void {
    this.root.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((input) => {
      input.addEventListener('change', () => this.readConfig());
    });

    this.root.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach((input) => {
      input.addEventListener('input', () => this.readConfig());
    });

    this.root.querySelector<HTMLFormElement>('#start-form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      try {
        this.readConfig();
        this.options.onStart({ ...this.config });
        this.root.querySelector('#start-error')!.textContent = '';
      } catch (error) {
        this.root.querySelector('#start-error')!.textContent =
          error instanceof Error ? error.message : 'Invalid game settings.';
      }
    });
  }

  private readConfig(): void {
    const form = this.root.querySelector<HTMLFormElement>('#start-form');
    if (!form) return;

    const data = new FormData(form);
    this.config = {
      playerRole: data.get('playerRole') as Role,
      botCount: Number(data.get('botCount')),
      arenaSize: data.get('arenaSize') as ArenaSize,
      playerSpeed: Number(data.get('playerSpeed')) as SpeedLevel,
      botSpeed: Number(data.get('botSpeed')) as SpeedLevel,
      chaseIntensity: Number(data.get('chaseIntensity')) as SpeedLevel,
      shiftCooldown: Number(data.get('shiftCooldown')),
      shiftLimit: Number(data.get('shiftLimit')),
    };

    this.root.querySelector('#bot-count-output')!.textContent = String(this.config.botCount);
    this.root.querySelector('#playerSpeed-output')!.textContent = String(this.config.playerSpeed);
    this.root.querySelector('#botSpeed-output')!.textContent = String(this.config.botSpeed);
    this.root.querySelector('#chaseIntensity-output')!.textContent = String(this.config.chaseIntensity);
    this.root.querySelector('#shift-cooldown-output')!.textContent = `${this.config.shiftCooldown} s`;
    this.root.querySelector('#shift-limit-output')!.textContent = String(this.config.shiftLimit);

    this.root.querySelectorAll('.role-card').forEach((card) => {
      const input = card.querySelector<HTMLInputElement>('input');
      card.classList.toggle('selected', input?.checked === true);
    });
  }
}
