import { CANVAS_WIDTH, CANVAS_HEIGHT, BULLET_SPEED, ENEMY_TYPES, ENEMY_HORIZONTAL_SPEED } from '../config/constants.js';

export class Enemy {
  constructor(x, y, typeId = 'basic', levelMultiplier = 1) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;

    // Get enemy type configuration
    const typeKey = Object.keys(ENEMY_TYPES).find(
      key => ENEMY_TYPES[key].id === typeId
    );
    this.typeConfig = typeKey ? ENEMY_TYPES[typeKey] : ENEMY_TYPES.BASIC;

    this.type = this.typeConfig.id;
    this.health = Math.floor(this.typeConfig.health * levelMultiplier);
    this.maxHealth = this.health;
    this.baseSpeed = this.typeConfig.speed;
    this.vx = this.baseSpeed;
    this.vy = 0;

    // Staggered firing: randomize initial fire time to prevent synchronized shooting
    this.lastFireTime = -Math.random() * this.typeConfig.fireRate;
    this.fireRate = this.typeConfig.fireRate;
    this.points = this.typeConfig.points;
    this.behavior = this.typeConfig.behavior;

    // Load sprite image if available
    this.spriteImage = null;
    if (this.typeConfig.sprite) {
      this.spriteImage = new Image();
      this.spriteImage.src = this.typeConfig.sprite;
    }

    // Behavior-specific properties
    this.behaviorTimer = 0;
    this.behaviorState = 0;
    this.originalX = x;
    this.originalY = y;
    this.targetX = x;
    this.targetY = y;
    this.chargeDelay = 3000 + Math.random() * 2000; // For charger
    this.orbitAngle = Math.random() * Math.PI * 2; // For orbiter
    this.orbitRadius = 40; // For orbiter
    this.phaseTimer = 0; // For phaser
    this.phaseDelay = 4000; // For phaser
    this.zigzagDirection = 1; // For zigzag
    this.swoopeState = 'idle'; // For swooper
  }

  update(deltaTime, player = null) {
    const dt = deltaTime || 16;
    this.behaviorTimer += dt;
    this.deltaTime = dt; // Store for use in update methods

    // Simplified: All enemies use horizontal Space Invaders movement
    this.updateHorizontalBounce();
  }

  updateHorizontalBounce() {
    // Space Invaders style: consistent horizontal speed, deltaTime in ms -> convert to seconds
    const direction = Math.sign(this.vx);
    this.x += direction * ENEMY_HORIZONTAL_SPEED * (this.deltaTime / 1000);

    // Bounce off walls
    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
      this.y += 10; // Move down when bouncing
    }
  }

  updateStationary() {
    // Turrets don't move
  }

  updateBomber() {
    // Slow horizontal movement
    const moveScale = 0.0008;
    this.x += this.vx * moveScale * this.deltaTime;
    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
    }
  }

  updateCharger(player) {
    if (!player) {
      this.updateHorizontalBounce();
      return;
    }

    const moveScale = 0.0008;

    // Charge at player periodically
    if (this.behaviorTimer > this.chargeDelay) {
      this.behaviorState = 1; // Charging
      this.behaviorTimer = 0;
      this.chargeDelay = 3000 + Math.random() * 2000;

      // Calculate direction to player
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > 0) {
        this.vx = (dx / distance) * this.baseSpeed * 4;
        this.vy = (dy / distance) * this.baseSpeed * 4;
      }

      setTimeout(() => {
        this.behaviorState = 0;
        this.vx = this.baseSpeed;
        this.vy = 0;
      }, 1000);
    }

    if (this.behaviorState === 1) {
      this.x += this.vx * moveScale * this.deltaTime;
      this.y += this.vy * moveScale * this.deltaTime;
    } else {
      this.updateHorizontalBounce();
    }
  }

  updateSniper() {
    // Very slow horizontal movement
    const moveScale = 0.0008;
    this.x += this.vx * moveScale * this.deltaTime;
    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
    }
  }

  updateZigzag() {
    // Erratic zigzag pattern
    const moveScale = 0.0008;
    this.x += this.vx * moveScale * this.deltaTime;
    this.y += Math.sin(this.behaviorTimer / 200) * 2 * this.zigzagDirection;

    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
      this.zigzagDirection *= -1; // Change zigzag direction
    }
  }

  updateTank() {
    // Slow but steady horizontal movement
    const moveScale = 0.0008;
    this.x += this.vx * moveScale * this.deltaTime;
    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
      this.y += 5; // Move down slower than basic
    }
  }

  updateSwooper(player) {
    if (!player) {
      this.updateHorizontalBounce();
      return;
    }

    const moveScale = 0.0008;

    switch (this.swoopeState) {
      case 'idle':
        // Wait at top, then swoop
        if (this.behaviorTimer > 2000) {
          this.swoopeState = 'swooping';
          this.behaviorTimer = 0;
          this.targetX = player.x;
          this.targetY = player.y;
        }
        break;
      case 'swooping':
        // Dive toward player's last position
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 5) {
          this.x += (dx / distance) * this.baseSpeed * 2 * moveScale * this.deltaTime;
          this.y += (dy / distance) * this.baseSpeed * 2 * moveScale * this.deltaTime;
        } else {
          this.swoopeState = 'returning';
          this.targetX = this.originalX;
          this.targetY = this.originalY;
        }
        break;
      case 'returning':
        // Return to original position
        const rdx = this.targetX - this.x;
        const rdy = this.targetY - this.y;
        const rdistance = Math.sqrt(rdx * rdx + rdy * rdy);
        if (rdistance > 5) {
          this.x += (rdx / rdistance) * this.baseSpeed * moveScale * this.deltaTime;
          this.y += (rdy / rdistance) * this.baseSpeed * moveScale * this.deltaTime;
        } else {
          this.swoopeState = 'idle';
          this.behaviorTimer = 0;
        }
        break;
    }
  }

  updateOrbiter() {
    // Circle around original position
    const angleSpeed = 0.02 * (this.deltaTime / 16.67); // Normalized to 60fps
    this.orbitAngle += angleSpeed;
    this.x = this.originalX + Math.cos(this.orbitAngle) * this.orbitRadius;
    this.y = this.originalY + Math.sin(this.orbitAngle) * this.orbitRadius;
  }

  updatePhaser() {
    // phaseTimer is already incremented in update() method
    // Teleport periodically
    if (this.phaseTimer > this.phaseDelay) {
      this.phaseTimer = 0;
      this.phaseDelay = 3000 + Math.random() * 2000;

      // Teleport to new random position
      this.x = 50 + Math.random() * (CANVAS_WIDTH - 100);
      this.y = 60 + Math.random() * 150;
    }
  }

  canFire(currentTime) {
    const timeSinceFire = currentTime - this.lastFireTime;

    // Different fire probabilities for different types
    if (this.type === 'turret') {
      return timeSinceFire > this.fireRate && Math.random() < 0.05;
    } else if (this.type === 'sniper') {
      return timeSinceFire > this.fireRate && Math.random() < 0.008;
    } else if (this.type === 'orbiter') {
      return timeSinceFire > this.fireRate && Math.random() < 0.02;
    }

    return timeSinceFire > this.fireRate && Math.random() < 0.01;
  }

  fire(currentTime, player = null) {
    this.lastFireTime = currentTime;

    // Different firing patterns based on type
    switch (this.type) {
      case 'bomber':
        // Drop 3 bombs in a spread
        return [
          { x: this.x - 15, y: this.y + this.height / 2, vx: -0.5, vy: 2, damage: 1, friendly: false },
          { x: this.x, y: this.y + this.height / 2, vx: 0, vy: 2.5, damage: 1, friendly: false },
          { x: this.x + 15, y: this.y + this.height / 2, vx: 0.5, vy: 2, damage: 1, friendly: false }
        ];

      case 'sniper':
        // Aimed shot at player
        if (player) {
          const dx = player.x - this.x;
          const dy = player.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const speed = 4;
          return {
            x: this.x,
            y: this.y + this.height / 2,
            vx: (dx / distance) * speed,
            vy: (dy / distance) * speed,
            damage: 1,
            friendly: false
          };
        }
        // Fallthrough to default if no player

      case 'tank':
        // Heavy, slow bullets
        return {
          x: this.x,
          y: this.y + this.height / 2,
          vx: 0,
          vy: 2,
          damage: 2, // Tank does more damage
          friendly: false
        };

      case 'orbiter':
        // Fires in direction it's moving
        const angle = this.orbitAngle + Math.PI / 2;
        return {
          x: this.x,
          y: this.y + this.height / 2,
          vx: Math.cos(angle) * 1.5,
          vy: Math.sin(angle) * 1.5 + 2,
          damage: 1,
          friendly: false
        };

      default:
        // Standard shot
        return {
          x: this.x,
          y: this.y + this.height / 2,
          vx: 0,
          vy: BULLET_SPEED / 2,
          damage: 1,
          friendly: false
        };
    }
  }

  takeDamage(damage) {
    this.health -= damage;
    return this.health <= 0;
  }

  // Called when killed - returns array of new enemies if splitting
  onDeath() {
    if (this.type === 'splitter') {
      // Split into 2 smaller enemies
      return [
        { type: 'basic', x: this.x - 20, y: this.y },
        { type: 'basic', x: this.x + 20, y: this.y }
      ];
    }
    return [];
  }

  render(ctx) {
    ctx.save();

    // Type-specific visual effects
    if (this.type === 'phaser') {
      ctx.globalAlpha = 0.7 + Math.sin(Date.now() / 100) * 0.3; // Flickering
    }

    if (this.type === 'tank') {
      ctx.shadowColor = this.typeConfig.color;
      ctx.shadowBlur = 10;
    }

    // Render sprite if available, otherwise fallback to shapes
    if (this.spriteImage && this.spriteImage.complete && this.spriteImage.naturalWidth > 0) {
      ctx.drawImage(
        this.spriteImage,
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    } else {
      // Fallback to colored shapes if sprite not loaded
      ctx.fillStyle = this.typeConfig.color;

      // Different shapes for different types
      if (this.type === 'orbiter') {
        // Draw as circle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.type === 'tank') {
        // Draw as larger rectangle
        ctx.fillRect(
          this.x - this.width / 1.5,
          this.y - this.height / 1.5,
          this.width * 1.3,
          this.height * 1.3
        );
      } else {
        // Standard rectangle
        ctx.fillRect(
          this.x - this.width / 2,
          this.y - this.height / 2,
          this.width,
          this.height
        );
      }
    }

    // Health bar for enemies with > 1 health
    if (this.maxHealth > 1) {
      const barWidth = this.width;
      const barHeight = 3;
      const healthPercent = this.health / this.maxHealth;

      ctx.shadowBlur = 0;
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

    ctx.restore();
  }
}

export class Boss extends Enemy {
  constructor(x, y, level, bossCharacter = null) {
    super(x, y, 'basic', 1);
    this.type = 'boss';
    this.health = 50 + level * 20;
    this.maxHealth = this.health;
    this.width = 64;
    this.height = 64;
    this.pattern = 0;
    this.points = 1000;
    this.bossCharacter = bossCharacter; // Character from opposite faction
    this.level = level; // Store level for pattern variety
    this.movementTimer = 0;
    this.movementPhase = 0;

    // Use character's fire rate if available (bosses fire more frequently)
    if (this.bossCharacter && this.bossCharacter.fireRate) {
      this.fireRate = (1000 / this.bossCharacter.fireRate) * 0.7; // Boss fires faster than player
    } else {
      this.fireRate = 800; // Faster fire rate (was 500, but with better bullet speed)
    }

    // Load boss sprite if character provided
    if (this.bossCharacter && this.bossCharacter.sprite) {
      this.spriteImage = new Image();
      this.spriteImage.src = this.bossCharacter.sprite;
    }

    // Load character's projectile sprite
    this.projectileImage = null;
    if (this.bossCharacter && this.bossCharacter.projectile) {
      this.projectileImage = new Image();
      this.projectileImage.src = this.bossCharacter.projectile;
    }
  }

  update(deltaTime, player) {
    this.deltaTime = deltaTime || 16;
    this.movementTimer += deltaTime;

    // Different movement patterns based on level
    const patternIndex = this.level % 5; // 5 different patterns

    switch (patternIndex) {
      case 0: // Level 1: Simple horizontal movement
        this.updateHorizontalBounce();
        break;
      case 1: // Level 2: Horizontal with occasional rushes
        this.updateHorizontalWithRush(player);
        break;
      case 2: // Level 3: Side sweeps
        this.updateSideSweep();
        break;
      case 3: // Level 4: Circular motion
        this.updateCircularMotion();
        break;
      case 4: // Level 5: Aggressive charging
        this.updateAggressiveCharge(player);
        break;
      default:
        this.updateHorizontalBounce();
    }
  }

  updateHorizontalWithRush(player) {
    // Mostly horizontal, but occasionally rush toward player
    if (this.movementTimer > 3000 && this.movementPhase === 0) {
      this.movementPhase = 1; // Start rush
      this.rushTargetY = player ? player.y : CANVAS_HEIGHT / 2;
      this.movementTimer = 0;
    }

    if (this.movementPhase === 1) {
      // Rush toward player's Y position
      const targetY = Math.min(this.rushTargetY, CANVAS_HEIGHT / 3);
      const dy = (targetY - this.y) * 0.05;
      this.y += dy;

      // Continue horizontal movement
      const direction = Math.sign(this.vx);
      this.x += direction * ENEMY_HORIZONTAL_SPEED * (this.deltaTime / 1000);

      if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
        this.vx *= -1;
      }

      if (this.movementTimer > 2000) {
        this.movementPhase = 0; // Return to normal
        this.movementTimer = 0;
      }
    } else {
      this.updateHorizontalBounce();
    }
  }

  updateSideSweep() {
    // Sweep from side to side with vertical oscillation
    const direction = Math.sign(this.vx);
    this.x += direction * ENEMY_HORIZONTAL_SPEED * 1.5 * (this.deltaTime / 1000);

    // Vertical oscillation
    this.y = 60 + Math.sin(this.movementTimer / 500) * 20;

    if (this.x <= this.width / 2 || this.x >= CANVAS_WIDTH - this.width / 2) {
      this.vx *= -1;
    }
  }

  updateCircularMotion() {
    // Move in circular/elliptical pattern
    const centerX = CANVAS_WIDTH / 2;
    const centerY = 80;
    const radiusX = 120;
    const radiusY = 40;
    const angle = (this.movementTimer / 1500) * Math.PI * 2;

    this.x = centerX + Math.cos(angle) * radiusX;
    this.y = centerY + Math.sin(angle) * radiusY;
  }

  updateAggressiveCharge(player) {
    // Charge toward player more frequently
    if (this.movementTimer > 1500) {
      this.movementPhase = (this.movementPhase + 1) % 2;
      this.movementTimer = 0;
    }

    if (this.movementPhase === 1 && player) {
      // Charge toward player
      const dx = (player.x - this.x) * 0.03;
      const dy = Math.min((player.y - this.y) * 0.02, 2);
      this.x += dx;
      this.y += dy;

      // Keep in bounds
      this.x = Math.max(this.width / 2, Math.min(CANVAS_WIDTH - this.width / 2, this.x));
      this.y = Math.max(this.height / 2, Math.min(CANVAS_HEIGHT / 3, this.y));
    } else {
      this.updateHorizontalBounce();
    }
  }

  fire(currentTime, player) {
    this.lastFireTime = currentTime;

    // Use character's bullet speed if available - comparable to regular enemies
    const bulletSpeed = this.bossCharacter && this.bossCharacter.bulletSpeed
      ? this.bossCharacter.bulletSpeed / 60 // Faster bullets (was /100)
      : 4; // Base bullet speed comparable to enemies

    // Different firing patterns based on level
    const patternIndex = this.level % 5;

    switch (patternIndex) {
      case 0: // Level 1: Triple spread
        return this.fireTripleSpread(bulletSpeed);
      case 1: // Level 2: Five-way burst
        return this.fireFiveWayBurst(bulletSpeed);
      case 2: // Level 3: Aimed shots at player
        return this.fireAimedShots(bulletSpeed, player);
      case 3: // Level 4: Spiral pattern
        return this.fireSpiralPattern(bulletSpeed);
      case 4: // Level 5: Alternating patterns
        this.pattern = (this.pattern + 1) % 2;
        return this.pattern === 0
          ? this.fireFiveWayBurst(bulletSpeed)
          : this.fireAimedShots(bulletSpeed, player);
      default:
        return this.fireTripleSpread(bulletSpeed);
    }
  }

  fireTripleSpread(bulletSpeed) {
    return [
      {
        x: this.x - 20,
        y: this.y + this.height / 2,
        vx: -1.5,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x,
        y: this.y + this.height / 2,
        vx: 0,
        vy: bulletSpeed + 1,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x + 20,
        y: this.y + this.height / 2,
        vx: 1.5,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      }
    ];
  }

  fireFiveWayBurst(bulletSpeed) {
    return [
      {
        x: this.x - 30,
        y: this.y + this.height / 2,
        vx: -2,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x - 15,
        y: this.y + this.height / 2,
        vx: -1,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x,
        y: this.y + this.height / 2,
        vx: 0,
        vy: bulletSpeed + 1,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x + 15,
        y: this.y + this.height / 2,
        vx: 1,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      },
      {
        x: this.x + 30,
        y: this.y + this.height / 2,
        vx: 2,
        vy: bulletSpeed,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      }
    ];
  }

  fireAimedShots(bulletSpeed, player) {
    if (!player) return this.fireTripleSpread(bulletSpeed);

    // Fire bullets aimed at player's position
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const vx = (dx / dist) * bulletSpeed * 0.7;
    const vy = (dy / dist) * bulletSpeed * 0.7;

    return [
      {
        x: this.x,
        y: this.y + this.height / 2,
        vx: vx,
        vy: vy,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      }
    ];
  }

  fireSpiralPattern(bulletSpeed) {
    const angle = (this.movementTimer / 100) % (Math.PI * 2);
    const count = 3;
    const bullets = [];

    for (let i = 0; i < count; i++) {
      const a = angle + (i * Math.PI * 2 / count);
      bullets.push({
        x: this.x,
        y: this.y + this.height / 2,
        vx: Math.cos(a) * bulletSpeed * 0.5,
        vy: Math.sin(a) * bulletSpeed * 0.5 + bulletSpeed * 0.5,
        damage: 1,
        friendly: false,
        sprite: this.bossCharacter ? this.bossCharacter.projectile : null,
        color: this.bossCharacter ? this.bossCharacter.particleColor : '#ff4b6a'
      });
    }

    return bullets;
  }

  render(ctx) {
    ctx.save();

    // Boss glow
    ctx.shadowColor = '#ff4b6a';
    ctx.shadowBlur = 15;

    // Render boss sprite or fallback to colored rectangle
    if (this.spriteImage && this.spriteImage.complete && this.spriteImage.naturalWidth > 0) {
      ctx.drawImage(
        this.spriteImage,
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    } else {
      ctx.fillStyle = '#ff4b6a';
      ctx.fillRect(
        this.x - this.width / 2,
        this.y - this.height / 2,
        this.width,
        this.height
      );
    }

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
