export class PointerLock {
  constructor(
    private readonly canvas: HTMLCanvasElement,
  ) {}

  request(onFailure: (message: string) => void): void {
    try {
      const result = (
        this.canvas as unknown as { requestPointerLock(): Promise<void> | void }
      ).requestPointerLock();
      if (result && typeof result.catch === 'function') {
        result.catch(() => onFailure('Mouse capture was denied. Try again or use a normal browser tab.'));
      }
    } catch {
      onFailure('Mouse capture could not start. Try again or use a normal browser tab.');
    }
  }

  isOwned(): boolean {
    return document.pointerLockElement === this.canvas;
  }

  release(): void {
    if (this.isOwned()) document.exitPointerLock();
  }

  onChange(onChange: (owned: boolean) => void): () => void {
    const handler = () => onChange(this.isOwned());
    document.addEventListener('pointerlockchange', handler);
    return () => document.removeEventListener('pointerlockchange', handler);
  }

  onError(onError: () => void): () => void {
    document.addEventListener('pointerlockerror', onError);
    return () => document.removeEventListener('pointerlockerror', onError);
  }
}
