import { CANVAS_WIDTH, BULLET_SPEED } from '../config/constants.js';

export class Enemy {
  constructor(x, y, type = 'basic', health = 1) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.type = type;
    this.health = health;
    this.maxHealth = health;
    this.vx = 1;
    this.vy = 0;
    this.lastFireTime = 0;
    this.fireRate = 2000 + Math.random() * 2000;
  }

  update(deltaTime) {
    this.x += this.vx;

    // Bounce off walls
    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
      this.y += 10; // Move down when bouncing
    }
  }

  canFire(currentTime) {
    return currentTime - this.lastFireTime > this.fireRate && Math.random() < 0.01;
  }

  fire(currentTime) {
    this.lastFireTime = currentTime;
    return {
      x: this.x,
      y: this.y + this.height / 2,
      vx: 0,
      vy: BULLET_SPEED / 2,
      damage: 1,
      friendly: false
    };
  }

  takeDamage(damage) {
    this.health -= damage;
    return this.health <= 0;
  }

  render(ctx) {
    // Enemy body
    ctx.fillStyle = this.getColor();
    ctx.fillRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );

    // Health bar for enemies with > 1 health
    if (this.maxHealth > 1) {
      const barWidth = this.width;
      const barHeight = 3;
      const healthPercent = this.health / this.maxHealth;

      ctx.fillStyle = '#202b56';
      ctx.fillRect(
        this.x - barWidth / 2,
        this.y - this.height / 2 - 6,
        barWidth,
        barHeight
      );

      ctx.fillStyle = '#ff4b6a';
      ctx.fillRect(
        this.x - barWidth / 2,
        this.y - this.height / 2 - 6,
        barWidth * healthPercent,
        barHeight
      );
    }
  }

  getColor() {
    if (this.type === 'boss') return '#ff4b6a';
    if (this.health > 2) return '#ffa36b';
    if (this.health > 1) return '#ff6b9d';
    return '#8fa0d6';
  }
}

export class Boss extends Enemy {
  constructor(x, y, level) {
    super(x, y, 'boss', 50 + level * 20);
    this.width = 64;
    this.height = 64;
    this.fireRate = 500;
    this.pattern = 0;
  }

  update(deltaTime) {
    this.pattern = (this.pattern + 1) % 300;

    // Complex movement pattern
    if (this.pattern < 100) {
      this.vx = 2;
    } else if (this.pattern < 200) {
      this.vx = -2;
    } else {
      this.vx = Math.sin(this.pattern / 20) * 3;
    }

    super.update(deltaTime);
  }

  fire(currentTime) {
    this.lastFireTime = currentTime;
    // Boss fires multiple bullets
    return [
      { x: this.x - 20, y: this.y + this.height / 2, vx: -1, vy: 3, damage: 1, friendly: false },
      { x: this.x, y: this.y + this.height / 2, vx: 0, vy: 4, damage: 1, friendly: false },
      { x: this.x + 20, y: this.y + this.height / 2, vx: 1, vy: 3, damage: 1, friendly: false }
    ];
  }

  render(ctx) {
    ctx.save();

    // Boss glow
    ctx.shadowColor = '#ff4b6a';
    ctx.shadowBlur = 15;

    ctx.fillStyle = '#ff4b6a';
    ctx.fillRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );

    // Boss health bar
    const barWidth = 80;
    const barHeight = 5;
    const healthPercent = this.health / this.maxHealth;

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#202b56';
    ctx.fillRect(
      this.x - barWidth / 2,
      this.y - this.height / 2 - 10,
      barWidth,
      barHeight
    );

    ctx.fillStyle = '#ffe38f';
    ctx.fillRect(
      this.x - barWidth / 2,
      this.y - this.height / 2 - 10,
      barWidth * healthPercent,
      barHeight
    );

    ctx.restore();
  }
}
