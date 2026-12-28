import { ROLE_NAMES } from '../config';
import { countMatchingBots, getPopulation } from '../game/population';
import type { Character, Role } from '../types';

export class Hud {
  private lastSignature = '';

  constructor(private readonly root: HTMLElement) {}

  setVisible(visible: boolean): void {
    this.root.hidden = !visible;
  }

  update(characters: Character[], originalRole: Role): void {
    const counts = getPopulation(characters);
    const matching = countMatchingBots(characters, originalRole);
    const botCount = characters.length - 1;
    const signature = `${counts.rock}:${counts.paper}:${counts.scissors}:${matching}:${characters.find((character) => character.isPlayer)?.role ?? ''}`;
    if (signature === this.lastSignature) return;
    this.lastSignature = signature;

    const player = characters.find((character) => character.isPlayer)!;
    const avoid = player.role === 'rock' ? 'Paper' : player.role === 'paper' ? 'Scissors' : 'Rock';
    this.root.innerHTML = `
      <div><strong>Rock ${counts.rock}</strong> · <strong>Paper ${counts.paper}</strong> · <strong>Scissors ${counts.scissors}</strong><br><small>All characters (including you)</small></div>
      <div><strong>Bots matching your form: ${matching} / ${botCount}</strong></div>
      <div><strong>You: ${ROLE_NAMES[originalRole]}</strong> · <strong>Avoid: ${avoid}</strong><br><small>WASD Move · Space Up · Shift Down · Mouse Look · P Pause · Esc Stop &amp; release mouse</small></div>
    `;
  }
}
