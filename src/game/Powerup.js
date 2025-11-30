import { POWERUP_TYPES, POWERUP_FALL_SPEED } from '../config/constants.js';

export class Powerup {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.width = 20;
    this.height = 20;
    this.vy = POWERUP_FALL_SPEED;
  }

  update(deltaTime = 16.67) {
    // Powerups fall at a constant speed, using moveScale similar to player
    const moveScale = 0.0015;
    this.y += this.vy * moveScale * deltaTime;
  }

  isOffScreen(canvasHeight) {
    return this.y > canvasHeight + 20;
  }

  render(ctx) {
    ctx.save();
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const emoji = this.getEmoji();
    ctx.fillText(emoji, this.x, this.y);

    ctx.restore();
  }

  getEmoji() {
    switch (this.type) {
      case POWERUP_TYPES.BEAN:
        return '🫘';
      case POWERUP_TYPES.HEART:
        return '❤️';
      case POWERUP_TYPES.SPECIAL:
        return '✨';
      default:
        return '🫘';
    }
  }
}
