// Cache for projectile images
const projectileImageCache = new Map();

function getProjectileImage(url) {
  if (!projectileImageCache.has(url)) {
    const img = new Image();
    img.src = url;
    projectileImageCache.set(url, img);
  }
  return projectileImageCache.get(url);
}

export class Bullet {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.vx = config.vx || 0;
    this.vy = config.vy;
    this.damage = config.damage || 1;
    this.friendly = config.friendly;

    // Bullet sizes: Allow custom sizes for boss projectiles
    // Boss projectiles are larger and more visible (11px vs 6px regular enemy)
    if (config.width && config.height) {
      this.width = config.width;
      this.height = config.height;
    } else if (config.isBossProjectile) {
      this.width = 11;
      this.height = 11;
    } else {
      // Default sizes: player bullets 14px, enemy bullets 6px
      this.width = config.friendly ? 14 : 6;
      this.height = config.friendly ? 14 : 6;
    }

    this.color = config.color || (config.friendly ? '#7fd0ff' : '#ff4b6a');

    // Character-specific projectile sprite (for player and boss bullets)
    if (config.projectileUrl && config.friendly) {
      this.projectileImage = getProjectileImage(config.projectileUrl);
      this.hasSprite = true;
    } else if (config.sprite && !config.friendly) {
      // Boss/enemy bullets with sprites
      this.projectileImage = getProjectileImage(config.sprite);
      this.hasSprite = true;
    } else {
      this.hasSprite = false;
    }
  }

  update(deltaTime = 16.67) {
    // Bullets move faster than players for better arcade feel
    const moveScale = 0.0015; // ~5-7 pixels/frame for bullets
    this.x += this.vx * moveScale * deltaTime;
    this.y += this.vy * moveScale * deltaTime;
  }

  isOffScreen(canvasHeight) {
    return this.y < -20 || this.y > canvasHeight + 20;
  }

  render(ctx) {
    ctx.save();

    if (this.hasSprite && this.projectileImage && this.projectileImage.complete) {
      // Preserve aspect ratio for projectile sprites
      const imgWidth = this.projectileImage.naturalWidth || this.projectileImage.width;
      const imgHeight = this.projectileImage.naturalHeight || this.projectileImage.height;

      let renderWidth = this.width;
      let renderHeight = this.height;

      if (imgWidth > 0 && imgHeight > 0) {
        const aspectRatio = imgWidth / imgHeight;

        if (aspectRatio > 1) {
          // Wider than tall - fit to width
          renderHeight = this.width / aspectRatio;
        } else if (aspectRatio < 1) {
          // Taller than wide - fit to height
          renderWidth = this.height * aspectRatio;
        }
        // If aspectRatio === 1, keep square dimensions
      }

      // Render character-specific projectile sprite (friendly or enemy)
      ctx.shadowColor = this.friendly ? '#7fd0ff' : this.color;
      ctx.shadowBlur = 8;
      ctx.drawImage(
        this.projectileImage,
        this.x - renderWidth / 2,
        this.y - renderHeight / 2,
        renderWidth,
        renderHeight
      );
      ctx.shadowBlur = 0;
    } else {
      // Fallback: Render colored rectangle
      ctx.fillStyle = this.color;

      if (this.friendly) {
        ctx.shadowColor = '#7fd0ff';
        ctx.shadowBlur = 5;
      } else {
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 3;
      }

      ctx.fillRect(
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );

      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }
}
