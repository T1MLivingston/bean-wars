// Game configuration constants
export const CANVAS_WIDTH = 360;
export const CANVAS_HEIGHT = 540;
export const FPS = 60;

// Game states
export const GAME_STATES = {
  HOME: 'home',
  CHARACTER_SELECT: 'characters',
  PLAYING: 'game',
  PAUSED: 'paused',
  GAME_OVER: 'gameover',
  VICTORY: 'victory',
  LEADERBOARD: 'leaderboard'
};

// Player constants
export const PLAYER_SPEED = 4;
export const PLAYER_FIRE_RATE = 200; // ms between shots
export const PLAYER_START_LIVES = 3;
export const BULLET_SPEED = 8;
export const BULLET_DAMAGE = 1;

// Enemy constants
export const ENEMY_ROWS = 3;
export const ENEMY_COLS = 6;
export const ENEMY_SPEED_BASE = 1;
export const ENEMY_FIRE_CHANCE = 0.01;
export const BOSS_HEALTH_BASE = 50;

// Powerup constants
export const POWERUP_TYPES = {
  BEAN: 'bean',      // +20 points
  HEART: 'heart',    // +1 life
  SPECIAL: 'special' // instant special charge
};

export const POWERUP_SPAWN_CHANCE = 0.15;
export const POWERUP_FALL_SPEED = 2;
export const BEAN_POINTS = 20;

// Special ability constants
export const SPECIAL_CHARGE_MAX = 100;
export const SPECIAL_CHARGE_RATE = 0.5; // per frame
export const SPECIAL_DURATION = 3000; // ms

// Character data
export const CHARACTERS = {
  cloaks: [
    {
      id: 'cloak_151',
      name: 'Cloak 151',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e3333bf67710ef8d0_c_151.png',
      ability: 'Rapid Fire - Triple shot burst',
      speed: 4.5,
      fireRate: 150
    },
    {
      id: 'cloak_7130',
      name: 'Cloak 7130',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee1e3bdf8eb1d3d97_c_7130.png',
      ability: 'Shield Boost - Temporary invincibility',
      speed: 4,
      fireRate: 200
    },
    {
      id: 'cloak_11292',
      name: 'Cloak 11292',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e962d34eb4472da90_c_11292.png',
      ability: 'Power Shot - Heavy damage bullets',
      speed: 3.5,
      fireRate: 250
    },
    {
      id: 'cloak_16564',
      name: 'Cloak 16564',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e0afc9c0f75ff097c_c_16564.png',
      ability: 'Speed Burst - Enhanced movement',
      speed: 5,
      fireRate: 200
    },
    {
      id: 'cloak_19431',
      name: 'Cloak 19431',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24eea51a7384061698b_c_19431.png',
      ability: 'Spread Shot - Wide attack pattern',
      speed: 4,
      fireRate: 180
    },
    {
      id: 'cloak_1887',
      name: 'Cloak 1887',
      side: 'cloak',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee3a8c903c6bf3ab0_c_1887.png',
      ability: 'Laser Beam - Continuous damage',
      speed: 4,
      fireRate: 200
    }
  ],
  migos: [
    {
      id: 'migo_2818',
      name: 'Migo 2818',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e7e99d28670266a13_N_2818.png',
      ability: 'Homing Shots - Bullets track enemies',
      speed: 4,
      fireRate: 200
    },
    {
      id: 'migo_6672',
      name: 'Migo 6672',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24eafcfe74681d63ca1_n_6672.png',
      ability: 'Bean Magnet - Auto-collect powerups',
      speed: 4,
      fireRate: 200
    },
    {
      id: 'migo_9770',
      name: 'Migo 9770',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e19872724aa3ba4ad_N_9770.png',
      ability: 'Double Damage - 2x bullet power',
      speed: 4,
      fireRate: 220
    },
    {
      id: 'migo_17763',
      name: 'Migo 17763',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee043e99baed366a1_n_17763.png',
      ability: 'Rapid Charge - Special fills faster',
      speed: 4,
      fireRate: 200
    },
    {
      id: 'migo_19130',
      name: 'Migo 19130',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ec00212b1b303ce07_N_19130.png',
      ability: 'Barrier - Blocks enemy shots',
      speed: 3.5,
      fireRate: 200
    },
    {
      id: 'migo_2869',
      name: 'Migo 2869',
      side: 'migo',
      image: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24edcb42d79f6aef702_n_2869.png',
      ability: 'Multi-Strike - Chain damage',
      speed: 4,
      fireRate: 190
    }
  ]
};

// Level configurations
export const LEVELS = [
  { waves: 3, boss: true, enemySpeed: 1.0, enemyHealth: 1 },
  { waves: 4, boss: true, enemySpeed: 1.2, enemyHealth: 2 },
  { waves: 4, boss: true, enemySpeed: 1.4, enemyHealth: 2 },
  { waves: 5, boss: true, enemySpeed: 1.6, enemyHealth: 3 },
  { waves: 5, boss: true, enemySpeed: 2.0, enemyHealth: 3 }
];
