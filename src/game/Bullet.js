export class Bullet {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.vx = config.vx || 0;
    this.vy = config.vy;
    this.damage = config.damage || 1;
    this.friendly = config.friendly;
    this.width = 4;
    this.height = 8;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
  }

  isOffScreen(canvasHeight) {
    return this.y < -10 || this.y > canvasHeight + 10;
  }

  render(ctx) {
    ctx.fillStyle = this.friendly ? '#7fd0ff' : '#ff4b6a';
    ctx.fillRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );

    // Glow effect
    if (this.friendly) {
      ctx.shadowColor = '#7fd0ff';
      ctx.shadowBlur = 5;
      ctx.fillRect(
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
      ctx.shadowBlur = 0;
    }
  }
}
