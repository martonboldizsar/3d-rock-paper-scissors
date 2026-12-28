export interface ModalActions {
  continueMatch?: () => void;
  restart?: () => void;
  returnToMenu: () => void;
  playAgain?: () => void;
}

export class MatchModal {
  constructor(private readonly root: HTMLElement) {}

  showPaused(actions: ModalActions): void {
    this.root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-card">
          <p class="eyebrow">Match stopped</p>
          <h2 id="modal-title">Paused</h2>
          <button id="continue-button" class="primary-button">Continue</button>
          <button id="restart-button" class="secondary-button">Restart match</button>
          <button id="menu-button" class="secondary-button">Return to menu</button>
        </div>
      </div>
    `;
    this.root.querySelector('#continue-button')?.addEventListener('click', () => actions.continueMatch?.());
    this.root.querySelector('#restart-button')?.addEventListener('click', () => actions.restart?.());
    this.root.querySelector('#menu-button')?.addEventListener('click', () => actions.returnToMenu());
  }

  showResult(
    won: boolean,
    originalRole: string,
    explanation: string,
    counts: string,
    elapsed: number,
    actions: ModalActions,
  ): void {
    this.root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-card">
          <p class="eyebrow">${won ? 'Arena cleared' : 'Form converted'}</p>
          <h2 id="modal-title">${won ? 'Victory' : 'Defeat'}</h2>
          <p><strong>Original form:</strong> ${originalRole}</p>
          <p>${explanation}</p>
          <p>${counts}</p>
          <p><small>Active play time: ${elapsed.toFixed(1)} seconds</small></p>
          <button id="again-button" class="primary-button">Play again</button>
          <button id="menu-button" class="secondary-button">Return to menu</button>
        </div>
      </div>
    `;
    this.root.querySelector('#again-button')?.addEventListener('click', () => actions.playAgain?.());
    this.root.querySelector('#menu-button')?.addEventListener('click', () => actions.returnToMenu());
  }

  clear(): void {
    this.root.innerHTML = '';
  }

  showCaptureError(message: string): void {
    const error = this.root.querySelector('.modal-card');
    if (error && !error.querySelector('.capture-error')) {
      const paragraph = document.createElement('p');
      paragraph.className = 'capture-error form-error';
      paragraph.textContent = message;
      error.insertBefore(paragraph, error.querySelector('#continue-button'));
    }
  }
}
