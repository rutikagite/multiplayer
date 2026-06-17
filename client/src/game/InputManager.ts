export class InputManager {
  private keys: Record<string, boolean> = {};

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown(e: KeyboardEvent) {
    this.keys[e.code] = true;
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.code] = false;
  }

  // Touch Injection API
  public setTouchInput(action: 'up' | 'down' | 'left' | 'right' | 'boost', state: boolean) {
    switch (action) {
      case 'up': this.keys['ArrowUp'] = state; break;
      case 'down': this.keys['ArrowDown'] = state; break;
      case 'left': this.keys['ArrowLeft'] = state; break;
      case 'right': this.keys['ArrowRight'] = state; break;
      case 'boost': this.keys['Space'] = state; break;
    }
  }

  public isAccelerating(): boolean {
    return this.keys['ArrowUp'] || this.keys['KeyW'] || false;
  }

  public isBraking(): boolean {
    return this.keys['ArrowDown'] || this.keys['KeyS'] || false;
  }

  public isTurningLeft(): boolean {
    return this.keys['ArrowLeft'] || this.keys['KeyA'] || false;
  }

  public isTurningRight(): boolean {
    return this.keys['ArrowRight'] || this.keys['KeyD'] || false;
  }

  public isBoosting(): boolean {
    return this.keys['Space'] || false;
  }

  public destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }
}
