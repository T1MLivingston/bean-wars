// Game configuration constants
export const CANVAS_WIDTH = 360;
export const CANVAS_HEIGHT = 540;
export const FPS = 60;

// Player movement/combat defaults (fallback values)
export const PLAYER_SPEED = 180;
export const BULLET_SPEED = 280;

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
export const PLAYER_START_LIVES = 5;
export const MAX_HEARTS = 5;

// Powerup constants
export const POWERUP_TYPES = {
  BEAN: 'bean',      // +20 points
  HEART: 'heart',    // +1 life
  SPECIAL: 'special' // instant special charge
};

export const POWERUP_SPAWN_CHANCE = 0.3;
export const POWERUP_FALL_SPEED = 60;
export const BEAN_POINTS = 20;

// Special ability constants
export const SPECIAL_CHARGE_MAX = 12; // kills needed to charge
export const SPECIAL_DURATION_DEFAULT = 5000; // ms
export const SPECIAL_DURATION = 5000; // ms - default duration for special abilities

// Enemy grid layout
export const ENEMY_ROWS = 3;
export const ENEMY_COLS = 6;

// Enemy type definitions with unique behaviors and sprites
export const ENEMY_TYPES = {
  BASIC: {
    id: 'basic',
    name: 'Fried Egg',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab18ae3769a41c071c858_egg_mid.png',
    color: '#ffe5b4',
    health: 1,
    speed: 1,
    fireRate: 8000,
    points: 100,
    behavior: 'horizontal_bounce'
  },
  BACON: {
    id: 'bacon',
    name: 'Bacon',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab18a531365046c7173e2_bacon_mid.png',
    color: '#d2691e',
    health: 1,
    speed: 1,
    fireRate: 8000,
    points: 100,
    behavior: 'horizontal_bounce'
  },
  BAGEL: {
    id: 'bagel',
    name: 'Bagels',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab946391da8fd6f4f444b_beagle.png',
    color: '#daa520',
    health: 2,
    speed: 0.8,
    fireRate: 7500,
    points: 150,
    behavior: 'horizontal_bounce'
  },
  EGG: {
    id: 'egg',
    name: 'Egg',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692abeb0a39e2ef3f227a537_egg.png',
    color: '#fff8dc',
    health: 2,
    speed: 1.2,
    fireRate: 7000,
    points: 120,
    behavior: 'zigzag'
  },
  CAPPUCCINO: {
    id: 'cappuccino',
    name: 'Cappuccino',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab185662298ea56db3c81_capp.png',
    color: '#8b4513',
    health: 3,
    speed: 0.5,
    fireRate: 6000,
    points: 200,
    behavior: 'stationary'
  },
  COOKIES: {
    id: 'cookies',
    name: 'Cookies',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692abf2e3d052fbcb107c745_cookie.png',
    color: '#cd853f',
    health: 3,
    speed: 0.6,
    fireRate: 6500,
    points: 180,
    behavior: 'bomber'
  },
  MUFFIN: {
    id: 'muffin',
    name: 'Muffins',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692abeb7d31f195460f25084_muffin.png',
    color: '#a0522d',
    health: 4,
    speed: 0.4,
    fireRate: 8000,
    points: 250,
    behavior: 'tank'
  },
  CROISSANT: {
    id: 'croissant',
    name: 'Croissants',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692abde4af5da766d864c00c_cur.png',
    color: '#f4a460',
    health: 4,
    speed: 0.7,
    fireRate: 7000,
    points: 220,
    behavior: 'swooper'
  },
  COFFEE_POT: {
    id: 'coffee_pot',
    name: 'Coffee Pot',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692abd3b2b54d6b1e90b9a95_coffee_pot.png',
    color: '#2f4f4f',
    health: 5,
    speed: 0,
    fireRate: 5500,
    points: 300,
    behavior: 'phaser'
  },
  PANCAKES: {
    id: 'pancakes',
    name: 'Pancakes',
    sprite: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab8d07ab8a24c59257219_pancakes.png',
    color: '#f5deb3',
    health: 6,
    speed: 0.3,
    fireRate: 6500,
    points: 400,
    behavior: 'splitter'
  }
};

// Updated Character data with projectiles and unique stats
export const CHARACTERS = {
  cloaks: [
    {
      id: 'c_151',
      name: 'Cloak #151',
      displayName: 'Bat',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e3333bf67710ef8d0_c_151.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aac503dfa7e7ea20d8a2b_bat.png',
      specialName: 'Blood Fan Barrage',
      specialDescription: 'For 5 seconds, every shot becomes a 5-way red laser spread. Huge screen coverage.',
      specialId: 'blood_fan',
      movementPerk: 'Horizontal wrap (Pac-Man style)',
      wrapHorizontal: true,
      speed: 205,
      fireRate: 3.5, // shots per second
      bulletSpeed: 300,
      particleColor: 'red'
    },
    {
      id: 'c_7130',
      name: 'Cloak #7130',
      displayName: 'Scythe',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee1e3bdf8eb1d3d97_c_7130.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa46b712e732b0a2c98d7_skull_small.png',
      specialName: 'One Slice',
      specialDescription: 'Screen-wide flash that clears enemy bullets and heavily damages enemies.',
      specialId: 'one_slice',
      movementPerk: 'Horizontal wrap',
      wrapHorizontal: true,
      speed: 185,
      fireRate: 2.5,
      bulletSpeed: 260,
      particleColor: 'lightpink'
    },
    {
      id: 'c_11292',
      name: 'Cloak #11292',
      displayName: 'Archer - Eyepatch',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e962d34eb4472da90_c_11292.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa64623c9c0e6b8ebf150_fire_wheel_small.png',
      specialName: 'Time Bubble',
      specialDescription: 'Creates an aura that slows enemies and bullets inside to 25% speed for 5 seconds.',
      specialId: 'time_bubble',
      movementPerk: 'Horizontal wrap',
      wrapHorizontal: true,
      speed: 170,
      fireRate: 2.78,
      bulletSpeed: 290,
      particleColor: 'yellow'
    },
    {
      id: 'c_16564',
      name: 'Cloak #16564',
      displayName: 'Cheetah',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e0afc9c0f75ff097c_c_16564.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aabbf65109c0f168b9386_cat_fire.png',
      specialName: 'Steam Overclock',
      specialDescription: 'For 6 seconds, rapid fire stream with damaging steam trails.',
      specialId: 'steam_overclock',
      movementPerk: 'Horizontal wrap',
      wrapHorizontal: true,
      speed: 195,
      fireRate: 3.33,
      bulletSpeed: 280,
      particleColor: 'gold'
    },
    {
      id: 'c_19431',
      name: 'Cloak #19431',
      displayName: 'Archer - Fire',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24eea51a7384061698b_c_19431.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa61365109c0f168af459_fire.png',
      specialName: 'Crema Beam',
      specialDescription: 'For 4 seconds, channel a continuous piercing beam instead of normal shots.',
      specialId: 'crema_beam',
      movementPerk: 'Horizontal wrap',
      wrapHorizontal: true,
      speed: 175,
      fireRate: 3.03,
      bulletSpeed: 300,
      particleColor: 'teal'
    },
    {
      id: 'c_1887',
      name: 'Cloak #1887',
      displayName: 'Forest Wolf',
      side: 'cloak',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee3a8c903c6bf3ab0_c_1887.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa465b1591da720e35afe_purple_small.png',
      specialName: 'Café Refill',
      specialDescription: 'Restores 2 hearts and converts next 3 Beans into Hearts for 5 seconds.',
      specialId: 'cafe_refill',
      movementPerk: 'Horizontal wrap',
      wrapHorizontal: true,
      speed: 165,
      fireRate: 2.86,
      bulletSpeed: 260,
      particleColor: 'purple'
    }
  ],
  migos: [
    {
      id: 'n_17763',
      name: 'Migo #17763',
      displayName: 'White Shag',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ee043e99baed366a1_n_17763.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aad39bc5e04cdf4e60d1b_3d_bit.png',
      specialName: '3D Glitch',
      specialDescription: 'Spawn 2 hologram clones for 6 seconds. All three fire in sync.',
      specialId: '3d_glitch',
      movementPerk: 'Full vertical range, no horizontal wrap',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 210,
      fireRate: 3.8,
      bulletSpeed: 315,
      particleColor: 'cyan'
    },
    {
      id: 'N_2818',
      name: 'Migo #2818',
      displayName: 'Pigtails',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e7e99d28670266a13_N_2818.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aac9c0202b2d312b969c1_blue_fire.png',
      specialName: 'Raid Overdrive',
      specialDescription: 'For 5 seconds, increased fire rate and quick dash with i-frames on double-tap.',
      specialId: 'raid_overdrive',
      movementPerk: 'Full vertical range',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 195,
      fireRate: 3.23,
      bulletSpeed: 275,
      particleColor: 'blue'
    },
    {
      id: 'n_6672',
      name: 'Migo #6672',
      displayName: 'Ginger',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24eafcfe74681d63ca1_n_6672.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aabc72e0811e74e9b48f5_football.png',
      specialName: 'Chain Mines',
      specialDescription: 'For 5 seconds, double movement & fire rate, plus a 1-hit shield.',
      specialId: 'chain_mines',
      movementPerk: 'Full vertical range',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 175,
      fireRate: 3.03,
      bulletSpeed: 265,
      particleColor: 'orange'
    },
    {
      id: 'N_9770',
      name: 'Migo #9770',
      displayName: 'Croc',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24e19872724aa3ba4ad_N_9770.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa45d61ee23211bdb7782_chain.png',
      specialName: 'Croc Shield',
      specialDescription: 'For 5 seconds, invulnerable shield with contact damage while shooting.',
      specialId: 'croc_shield',
      movementPerk: 'Full vertical range',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 165,
      fireRate: 2.78,
      bulletSpeed: 255,
      particleColor: 'green'
    },
    {
      id: 'N_19130',
      name: 'Migo #19130',
      displayName: 'Snowman',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24ec00212b1b303ce07_N_19130.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692aa4e8e3769a41c0708d3c_snow.png',
      specialName: 'Frost Flurry',
      specialDescription: 'For 6 seconds, fire triple-shot snowflake spread (straight, left, right).',
      specialId: 'frost_flurry',
      movementPerk: 'Full vertical range',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 180,
      fireRate: 3.13,
      bulletSpeed: 295,
      particleColor: 'white'
    },
    {
      id: 'n_2869',
      name: 'Migo #2869',
      displayName: 'Frog',
      side: 'migo',
      sprite: 'https://cdn.prod.website-files.com/64aa957da446d8dc44869f81/691be24edcb42d79f6aef702_n_2869.png',
      projectile: 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab57bf6dc5195ae3ea594_frog_bullet.png',
      specialName: 'Chomp Dash',
      specialDescription: 'Short dash with invincibility and contact damage. Heal 1 heart if enemy killed.',
      specialId: 'chomp_dash',
      movementPerk: 'Full vertical range',
      wrapHorizontal: false,
      fullVertical: true,
      speed: 170,
      fireRate: 2.86,
      bulletSpeed: 260,
      particleColor: 'lime'
    }
  ]
};

// Helper function to get character by ID
export function getCharacterById(id) {
  const allChars = [...CHARACTERS.cloaks, ...CHARACTERS.migos];
  return allChars.find(char => char.id === id);
}

// Helper function to get characters by side
export function getCharactersBySide(side) {
  return side === 'cloak' ? CHARACTERS.cloaks : CHARACTERS.migos;
}

// Level configurations - ONE WAVE PER LEVEL for cleaner progression
export const LEVELS = [
  { waves: 1, boss: true, enemySpeed: 1.0, enemyHealth: 1 },
  { waves: 1, boss: true, enemySpeed: 1.2, enemyHealth: 2 },
  { waves: 1, boss: true, enemySpeed: 1.4, enemyHealth: 2 },
  { waves: 1, boss: true, enemySpeed: 1.6, enemyHealth: 3 },
  { waves: 1, boss: true, enemySpeed: 2.0, enemyHealth: 3 }
];

// Level visual styles
export const LEVEL_STYLES = [
  { enemy: '#7fd0ff', bgTop: '#101a6a', bgBottom: '#03021b', name: 'Moonlit Roast', bulletColor: '#ff4b6a' },
  { enemy: '#9ea9ff', bgTop: '#141c70', bgBottom: '#020225', name: 'Cold Brew Belt', bulletColor: '#ffb673' },
  { enemy: '#7ff0c4', bgTop: '#102b45', bgBottom: '#020616', name: 'Espresso Eclipse', bulletColor: '#6df0ff' },
  { enemy: '#ff96cf', bgTop: '#181448', bgBottom: '#020215', name: 'Cloakstorm Lane', bulletColor: '#c96dff' },
  { enemy: '#b6ff7a', bgTop: '#102820', bgBottom: '#01050b', name: 'Bean Singularity', bulletColor: '#ffe38f' }
];

// Enemy constants
export const ENEMY_SPEED_BASE = 40;
export const ENEMY_HORIZONTAL_SPEED = 50; // Horizontal movement speed for Space Invaders formation
export const ENEMY_FIRE_INTERVAL_MIN = 2.0; // Minimum seconds between enemy shots
export const ENEMY_FIRE_INTERVAL_MAX = 4.0; // Maximum seconds between enemy shots
export const BOSS_HEALTH_MULTIPLIER = [12, 24, 42, 62, 82]; // HP per level

// Bean pickup sprite
export const BEAN_SPRITE = 'https://cdn.prod.website-files.com/687d960560ee14f74b3f0f52/692ab185728dea0662ee768a_bean_mid.png';
