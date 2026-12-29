import { SHIFT_KEYS } from '../config';

export class Keyboard {
  readonly held = new Set<string>();
  private readonly down = new Set<string>();

  constructor(onAction: (code: string) => void) {
    window.addEventListener('keydown', (event) => {
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyP', 'Escape'].includes(event.code)) {
        event.preventDefault();
      }
      if (event.code === 'KeyP' || event.code === 'Escape' || event.code in SHIFT_KEYS) {
        if (!this.down.has(event.code)) onAction(event.code);
      }
      this.down.add(event.code);
      this.held.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.down.delete(event.code);
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => this.clear());
  }

  clear(): void {
    this.held.clear();
    this.down.clear();
  }
}
