import { POWERUP_TYPES, POWERUP_FALL_SPEED } from '../config/constants.js';

export class Powerup {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.width = 24;
    this.height = 24;
    this.vy = POWERUP_FALL_SPEED;

    // Load sprite image
    this.image = new Image();
    this.image.src = this.getImageUrl();
  }

  getImageUrl() {
    switch (this.type) {
      case POWERUP_TYPES.BEAN:
        return 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab185728dea0662ee768a_bean_mid.png';
      case POWERUP_TYPES.HEART:
        return 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ebfd281116d8cba4c4514_heart.png';
      case POWERUP_TYPES.SPECIAL:
        return 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ec08dd1093ab75a5f61b2_powerup.png';
      default:
        return 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab185728dea0662ee768a_bean_mid.png';
    }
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

    // Draw sprite image with pixelated rendering
    if (this.image.complete) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        this.image,
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    }

    ctx.restore();
  }
}
