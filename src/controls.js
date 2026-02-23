export class Controls {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      space: false
    };

    this.callbacks = {
      onLeftFlipper: null,
      onRightFlipper: null,
      onLaunch: null
    };

    this.setupEventListeners();
  }

  setupEventListeners() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  handleKeyDown(e) {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        if (!this.keys.left) {
          this.keys.left = true;
          this.callbacks.onLeftFlipper?.(true);
        }
        break;
      case 'ArrowRight':
      case 'KeyD':
        if (!this.keys.right) {
          this.keys.right = true;
          this.callbacks.onRightFlipper?.(true);
        }
        break;
      case 'Space':
        if (!this.keys.space) {
          this.keys.space = true;
          this.callbacks.onLaunch?.();
        }
        e.preventDefault();
        break;
    }
  }

  handleKeyUp(e) {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.keys.left = false;
        this.callbacks.onLeftFlipper?.(false);
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keys.right = false;
        this.callbacks.onRightFlipper?.(false);
        break;
      case 'Space':
        this.keys.space = false;
        break;
    }
  }

  onLeftFlipper(callback) {
    this.callbacks.onLeftFlipper = callback;
  }

  onRightFlipper(callback) {
    this.callbacks.onRightFlipper = callback;
  }

  onLaunch(callback) {
    this.callbacks.onLaunch = callback;
  }

  isLeftPressed() {
    return this.keys.left;
  }

  isRightPressed() {
    return this.keys.right;
  }
}
