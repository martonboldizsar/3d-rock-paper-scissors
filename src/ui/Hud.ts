import { ROLE_NAMES } from '../config';
import { countMatchingBots, getPopulation } from '../game/population';
import { rolePredator } from '../game/rules';
import type { Character, Role } from '../types';

export class Hud {
  private lastSignature = '';

  private visible = false;
  private shiftRemaining = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly timerRoot: HTMLElement,
  ) {
    timerRoot.innerHTML = `
      <strong></strong><span></span>
      <div class="shift-timer-track"><div class="shift-timer-bar"></div></div>
    `;
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.root.hidden = !visible;
    this.timerRoot.hidden = !visible || this.shiftRemaining <= 0;
  }

  private updateTimer(originalRole: Role, remaining: number, duration: number): void {
    this.shiftRemaining = remaining;
    this.timerRoot.hidden = !this.visible || remaining <= 0;
    if (remaining <= 0) return;

    this.timerRoot.classList.toggle('ending', remaining <= 3);
    this.timerRoot.querySelector('strong')!.textContent = String(Math.ceil(remaining));
    this.timerRoot.querySelector('span')!.textContent = `Back to ${ROLE_NAMES[originalRole]}`;
    this.timerRoot.querySelector<HTMLElement>('.shift-timer-bar')!.style.width =
      `${(remaining / duration) * 100}%`;
  }

  update(
    characters: Character[],
    originalRole: Role,
    shiftCooldown: number,
    shiftDuration: number,
    shiftsLeft: number,
  ): void {
    this.updateTimer(originalRole, shiftCooldown, shiftDuration);
    const counts = getPopulation(characters);
    const matching = countMatchingBots(characters, originalRole);
    const botCount = characters.length - 1;
    const player = characters.find((character) => character.isPlayer)!;
    const wait = Math.ceil(shiftCooldown);
    const signature = `${counts.rock}:${counts.paper}:${counts.scissors}:${matching}:${botCount}:${originalRole}:${player.role}:${wait}:${shiftsLeft}`;
    const shiftStatus = wait > 0 ? `${wait}s` : shiftsLeft > 0 ? 'Ready' : 'Used up';
    if (signature === this.lastSignature) return;
    this.lastSignature = signature;

    this.root.innerHTML = `
      <div><strong>Rock ${counts.rock}</strong> · <strong>Paper ${counts.paper}</strong> · <strong>Scissors ${counts.scissors}</strong><br><small>All characters (including you)</small></div>
      <div><strong>Goal: all bots ${ROLE_NAMES[originalRole]}</strong><br><strong>${matching} / ${botCount}</strong></div>
      <div><strong>You: ${ROLE_NAMES[player.role]}</strong> · <strong>Avoid: ${ROLE_NAMES[rolePredator(player.role)]}</strong> · <strong>Shift form: ${shiftStatus}</strong> · <strong>Shifts left: ${shiftsLeft}</strong><br><small>1 Rock · 2 Paper · 3 Scissors · WASD Move · Space Up · Shift Down · Mouse Look · P Pause · Esc Stop &amp; release mouse</small></div>
    `;
  }
}
