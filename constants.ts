const isClient = typeof window !== 'undefined';
const isMobile = isClient && window.innerWidth < 768;

// Dynamic canvas sizing with safety fallbacks to prevent black screens
export const CANVAS_WIDTH = isMobile && window.innerWidth > 0 ? window.innerWidth : 800;
export const CANVAS_HEIGHT = isMobile && window.innerHeight > 0 ? window.innerHeight : 600;

export const PLAYER_SPEED = 5; 
export const PLAYER_SIZE = 24; // Reduced to 24px (Micro-ship style)
export const PLAYER_COLOR = '#06b6d4'; // Cyan Neon
export const PLAYER_BULLET_SPEED = 12;
export const PLAYER_FIRE_RATE = 8; 

export const ENEMY_SPAWN_RATE = 40; // Slightly faster spawn to compensate for small size
export const ENEMY_BASIC_SPEED = 2.5; 
export const ENEMY_SIZE = 18; // Reduced to 18px
export const ENEMY_COLOR_BASIC = '#f43f5e'; // Rose Neon
export const ENEMY_COLOR_SHOOTER = '#d946ef'; // Fuchsia
export const ENEMY_BULLET_SPEED = 6;
export const ENEMY_BOSS_SIZE = 64; // Reduced to 64px
export const ENEMY_BOSS_HP = 250;

export const COLORS = {
  bg: '#020617', // Slate 950
  star: '#e2e8f0',
  bulletPlayer: '#22d3ee', // Cyan 400
  bulletEnemy: '#fb7185', // Rose 400
  bulletBoss: '#e879f9', // Fuchsia 400
  particleExplosion: '#f59e0b', // Amber
  particleShield: '#3b82f6', // Blue
  powerup: '#10b981', // Emerald
  shield: '#60a5fa' // Blue shield
};

export const KEYS = {
  UP: ['ArrowUp', 'w', 'W'],
  DOWN: ['ArrowDown', 's', 'S'],
  LEFT: ['ArrowLeft', 'a', 'A'],
  RIGHT: ['ArrowRight', 'd', 'D'],
  SHOOT: [' '], // Space
  PAUSE: ['p', 'P', 'Escape']
};