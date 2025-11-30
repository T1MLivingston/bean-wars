/**
 * Special Abilities System for Bean Wars
 * Each character has a unique special ability activated with the E key or double-tap joystick
 */

import { Bullet } from './Bullet.js';
import { createExplosion } from './Particle.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/constants.js';

/**
 * Special Ability Registry
 * Maps special ability IDs to their implementations
 */
export const SPECIAL_ABILITIES = {
  // === CLOAKS ABILITIES ===

  /**
   * Blood Fan Barrage (Bat - c_151)
   * For 5 seconds, every shot becomes a 5-way red laser spread
   */
  blood_fan: {
    duration: 5000,
    activate(player, gameEngine) {
      this.originalFire = player.fire.bind(player);
      player.fire = (currentTime) => {
        const centerBullet = this.originalFire(currentTime);
        const bullets = [];

        // Create 5-way spread
        const angles = [-30, -15, 0, 15, 30];
        angles.forEach(angle => {
          const radians = (angle * Math.PI) / 180;
          const speed = player.character.bulletSpeed || 280;
          bullets.push({
            x: centerBullet.x,
            y: centerBullet.y,
            vx: Math.sin(radians) * speed * 0.3,
            vy: -Math.cos(radians) * speed,
            damage: 1,
            friendly: true,
            projectileUrl: player.character.projectile,
            color: '#ff0000' // Red lasers
          });
        });

        return bullets;
      };
    },
    deactivate(player, gameEngine) {
      if (this.originalFire) {
        player.fire = this.originalFire;
        this.originalFire = null;
      }
    }
  },

  /**
   * One Slice (Scythe - c_6968)
   * Screen-wide horizontal flash attack for 3 seconds
   * Creates a slicing wave that damages all enemies in its path
   */
  one_slice: {
    duration: 3000,
    activate(player, gameEngine) {
      this.sliceY = player.y - 50;
      this.sliceActive = true;
      this.sliceSpeed = -400; // Move upward fast

      // Create visual effect
      this.sliceParticles = [];
      for (let i = 0; i < 20; i++) {
        this.sliceParticles.push(...createExplosion(
          Math.random() * CANVAS_WIDTH,
          this.sliceY,
          3,
          '#00ffff'
        ));
      }
      gameEngine.particles.push(...this.sliceParticles);
    },
    update(player, gameEngine, deltaTime) {
      if (!this.sliceActive) return;

      this.sliceY += (this.sliceSpeed * deltaTime) / 1000;

      // Damage all enemies at this Y position
      gameEngine.enemies.forEach(enemy => {
        if (Math.abs(enemy.y - this.sliceY) < 30) {
          const killed = enemy.takeDamage(2);
          if (killed) {
            player.addScore(enemy.type === 'boss' ? 500 : 100);
            gameEngine.particles.push(...createExplosion(enemy.x, enemy.y, 15, '#ff6b9d'));
            const idx = gameEngine.enemies.indexOf(enemy);
            if (idx > -1) gameEngine.enemies.splice(idx, 1);
          }
        }
      });

      // Deactivate if off screen
      if (this.sliceY < -50) {
        this.sliceActive = false;
      }
    },
    render(ctx, player, gameEngine) {
      if (!this.sliceActive) return;

      ctx.save();
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(0, this.sliceY);
      ctx.lineTo(CANVAS_WIDTH, this.sliceY);
      ctx.stroke();
      ctx.restore();
    },
    deactivate(player, gameEngine) {
      this.sliceActive = false;
    }
  },

  /**
   * Time Bubble (Archer-Eyepatch - c_9420)
   * Creates a slow aura around the player that slows enemies for 6 seconds
   */
  time_bubble: {
    duration: 6000,
    activate(player, gameEngine) {
      this.bubbleRadius = 150;
      this.originalEnemySpeeds = new Map();

      // Store and slow all enemies
      gameEngine.enemies.forEach(enemy => {
        this.originalEnemySpeeds.set(enemy, {
          vx: enemy.vx,
          vy: enemy.vy,
          speed: enemy.speed
        });
        enemy.vx *= 0.3;
        enemy.vy *= 0.3;
        if (enemy.speed) enemy.speed *= 0.3;
      });
    },
    update(player, gameEngine, deltaTime) {
      // Apply slow to any new enemies that spawn
      gameEngine.enemies.forEach(enemy => {
        if (!this.originalEnemySpeeds.has(enemy)) {
          this.originalEnemySpeeds.set(enemy, {
            vx: enemy.vx,
            vy: enemy.vy,
            speed: enemy.speed
          });
          enemy.vx *= 0.3;
          enemy.vy *= 0.3;
          if (enemy.speed) enemy.speed *= 0.3;
        }
      });
    },
    render(ctx, player, gameEngine) {
      ctx.save();
      ctx.strokeStyle = '#9370db';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#9370db';
      ctx.shadowBlur = 15;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(player.x, player.y, this.bubbleRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
    deactivate(player, gameEngine) {
      // Restore enemy speeds
      this.originalEnemySpeeds.forEach((speeds, enemy) => {
        enemy.vx = speeds.vx;
        enemy.vy = speeds.vy;
        if (speeds.speed) enemy.speed = speeds.speed;
      });
      this.originalEnemySpeeds.clear();
    }
  },

  /**
   * Steam Overclock (Cheetah - c_9936)
   * Rapid fire + steam particle trails for 5 seconds
   */
  steam_overclock: {
    duration: 5000,
    activate(player, gameEngine) {
      this.originalFireRate = player.fireRate;
      player.fireRate = player.fireRate * 0.3; // 3x fire rate (lower = faster)
      this.steamTimer = 0;
    },
    update(player, gameEngine, deltaTime) {
      // Create steam trail particles
      this.steamTimer += deltaTime;
      if (this.steamTimer > 50) { // Every 50ms
        gameEngine.particles.push(...createExplosion(
          player.x + (Math.random() - 0.5) * 20,
          player.y + player.height / 2,
          2,
          '#e0e0e0'
        ));
        this.steamTimer = 0;
      }
    },
    deactivate(player, gameEngine) {
      player.fireRate = this.originalFireRate;
    }
  },

  /**
   * Crema Beam (Archer-Fire - c_11111)
   * Continuous piercing beam for 4 seconds
   */
  crema_beam: {
    duration: 4000,
    activate(player, gameEngine) {
      this.beamActive = true;
      this.beamWidth = 8;
      this.damageTimer = 0;
    },
    update(player, gameEngine, deltaTime) {
      if (!this.beamActive) return;

      this.damageTimer += deltaTime;

      // Damage enemies in beam path every 100ms
      if (this.damageTimer > 100) {
        gameEngine.enemies.forEach(enemy => {
          // Check if enemy is in beam path (vertical line from player)
          if (Math.abs(enemy.x - player.x) < this.beamWidth + enemy.width / 2 &&
              enemy.y < player.y) {
            const killed = enemy.takeDamage(1);
            if (killed) {
              player.addScore(enemy.type === 'boss' ? 500 : 100);
              gameEngine.particles.push(...createExplosion(enemy.x, enemy.y, 15, '#ff6b9d'));
              const idx = gameEngine.enemies.indexOf(enemy);
              if (idx > -1) gameEngine.enemies.splice(idx, 1);
            }
          }
        });
        this.damageTimer = 0;
      }
    },
    render(ctx, player, gameEngine) {
      if (!this.beamActive) return;

      ctx.save();
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 25;
      ctx.globalAlpha = 0.8;
      ctx.fillRect(
        player.x - this.beamWidth / 2,
        0,
        this.beamWidth,
        player.y - player.height / 2
      );
      ctx.restore();
    },
    deactivate(player, gameEngine) {
      this.beamActive = false;
    }
  },

  /**
   * Café Refill (Forest Wolf - c_16543)
   * Heal 1 heart + 2x bean point value for 6 seconds
   */
  cafe_refill: {
    duration: 6000,
    activate(player, gameEngine) {
      // Heal 1 heart
      player.addLife();

      // Store original bean collection
      this.originalBeanPoints = gameEngine.constructor.prototype.collectPowerup || null;
    },
    update(player, gameEngine, deltaTime) {
      // Bean powerups are worth 2x during this period
      // This is handled by checking if special is active when collecting beans
    },
    deactivate(player, gameEngine) {
      // Restore normal bean points
    }
  },

  // === MIGOS ABILITIES ===

  /**
   * 3D Glitch (White Shag - n_17763)
   * Spawn 2 hologram clones that mirror your movements for 5 seconds
   */
  '3d_glitch': {
    duration: 5000,
    activate(player, gameEngine) {
      this.clones = [
        { offsetX: -40, offsetY: 0, alpha: 0.6 },
        { offsetX: 40, offsetY: 0, alpha: 0.6 }
      ];

      // Clones fire too
      this.originalFire = player.fire.bind(player);
      player.fire = (currentTime) => {
        const bullets = [];
        const centerBullet = this.originalFire(currentTime);
        bullets.push(centerBullet);

        // Clone bullets
        this.clones.forEach(clone => {
          bullets.push({
            x: player.x + clone.offsetX,
            y: player.y + clone.offsetY,
            vx: centerBullet.vx,
            vy: centerBullet.vy,
            damage: centerBullet.damage,
            friendly: true,
            projectileUrl: player.character.projectile
          });
        });

        return bullets;
      };
    },
    render(ctx, player, gameEngine) {
      // Render clones
      this.clones.forEach(clone => {
        ctx.save();
        ctx.globalAlpha = clone.alpha;
        if (player.image && player.image.complete) {
          ctx.drawImage(
            player.image,
            player.x + clone.offsetX - player.width / 2,
            player.y + clone.offsetY - player.height / 2,
            player.width,
            player.height
          );
        }
        ctx.restore();
      });
    },
    deactivate(player, gameEngine) {
      if (this.originalFire) {
        player.fire = this.originalFire;
        this.originalFire = null;
      }
      this.clones = [];
    }
  },

  /**
   * Raid Overdrive (Pigtails - n_1826)
   * Fire rate x2 + dash ability (faster movement) for 5 seconds
   */
  raid_overdrive: {
    duration: 5000,
    activate(player, gameEngine) {
      this.originalFireRate = player.fireRate;
      this.originalSpeed = player.speed;

      player.fireRate = player.fireRate * 0.5; // 2x fire rate
      player.speed = player.speed * 1.8; // 1.8x speed
    },
    update(player, gameEngine, deltaTime) {
      // Create dash trail particles
      if (Math.abs(player.vx) > 0 || Math.abs(player.vy) > 0) {
        gameEngine.particles.push(...createExplosion(
          player.x,
          player.y,
          1,
          player.character.particleColor || '#ff69b4'
        ));
      }
    },
    deactivate(player, gameEngine) {
      player.fireRate = this.originalFireRate;
      player.speed = this.originalSpeed;
    }
  },

  /**
   * Chain Mines (Ginger - n_4269)
   * Stats doubled + temporary shield for 6 seconds
   */
  chain_mines: {
    duration: 6000,
    activate(player, gameEngine) {
      this.originalFireRate = player.fireRate;
      this.originalSpeed = player.speed;
      this.shieldActive = true;

      player.fireRate = player.fireRate * 0.5; // 2x fire rate
      player.speed = player.speed * 2; // 2x speed

      // Shield prevents damage
      this.originalTakeDamage = player.takeDamage.bind(player);
      player.takeDamage = () => false; // Invulnerable
    },
    render(ctx, player, gameEngine) {
      if (!this.shieldActive) return;

      ctx.save();
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#00ff00';
      ctx.shadowBlur = 15;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.width / 2 + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
    deactivate(player, gameEngine) {
      player.fireRate = this.originalFireRate;
      player.speed = this.originalSpeed;
      player.takeDamage = this.originalTakeDamage;
      this.shieldActive = false;
    }
  },

  /**
   * Croc Shield (Croc - n_4574)
   * Invulnerability + contact damage to enemies for 4 seconds
   */
  croc_shield: {
    duration: 4000,
    activate(player, gameEngine) {
      this.shieldActive = true;

      // Invulnerability
      this.originalTakeDamage = player.takeDamage.bind(player);
      player.takeDamage = () => false;
    },
    update(player, gameEngine, deltaTime) {
      // Contact damage to enemies
      gameEngine.enemies.forEach(enemy => {
        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < (player.width + enemy.width) / 2 + 20) {
          const killed = enemy.takeDamage(3);
          if (killed) {
            player.addScore(enemy.type === 'boss' ? 500 : 100);
            gameEngine.particles.push(...createExplosion(enemy.x, enemy.y, 15, '#ff6b9d'));
            const idx = gameEngine.enemies.indexOf(enemy);
            if (idx > -1) gameEngine.enemies.splice(idx, 1);
          }
        }
      });
    },
    render(ctx, player, gameEngine) {
      if (!this.shieldActive) return;

      ctx.save();
      ctx.strokeStyle = '#32cd32';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#32cd32';
      ctx.shadowBlur = 20;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.width / 2 + 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    },
    deactivate(player, gameEngine) {
      player.takeDamage = this.originalTakeDamage;
      this.shieldActive = false;
    }
  },

  /**
   * Frost Flurry (Snowman - n_7220)
   * Triple-shot spread for 5 seconds
   */
  frost_flurry: {
    duration: 5000,
    activate(player, gameEngine) {
      this.originalFire = player.fire.bind(player);
      player.fire = (currentTime) => {
        const centerBullet = this.originalFire(currentTime);
        const bullets = [];

        // Create 3-way spread
        const angles = [-20, 0, 20];
        angles.forEach(angle => {
          const radians = (angle * Math.PI) / 180;
          const speed = player.character.bulletSpeed || 280;
          bullets.push({
            x: centerBullet.x,
            y: centerBullet.y,
            vx: Math.sin(radians) * speed * 0.3,
            vy: -Math.cos(radians) * speed,
            damage: 1,
            friendly: true,
            projectileUrl: player.character.projectile,
            color: '#87ceeb' // Sky blue
          });
        });

        return bullets;
      };
    },
    deactivate(player, gameEngine) {
      if (this.originalFire) {
        player.fire = this.originalFire;
        this.originalFire = null;
      }
    }
  },

  /**
   * Chomp Dash (Frog - n_8008)
   * Dash ability (increased speed) + heal on kill for 5 seconds
   */
  chomp_dash: {
    duration: 5000,
    activate(player, gameEngine) {
      this.originalSpeed = player.speed;
      player.speed = player.speed * 2.5; // 2.5x speed for dash
      this.healOnKill = true;
    },
    update(player, gameEngine, deltaTime) {
      // Heal on kill is handled by checking if special is active when enemy dies
      // We'll add this to the game engine collision logic
    },
    deactivate(player, gameEngine) {
      player.speed = this.originalSpeed;
      this.healOnKill = false;
    }
  }
};

/**
 * Get special ability by ID
 */
export function getSpecialAbility(specialId) {
  return SPECIAL_ABILITIES[specialId];
}

/**
 * Check if a special ability exists
 */
export function hasSpecialAbility(specialId) {
  return specialId in SPECIAL_ABILITIES;
}
