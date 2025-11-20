export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

export enum EntityType {
  PLAYER = 'PLAYER',
  ENEMY_BASIC = 'ENEMY_BASIC',
  ENEMY_SHOOTER = 'ENEMY_SHOOTER',
  ENEMY_CHASER = 'ENEMY_CHASER',
  ENEMY_BOSS = 'ENEMY_BOSS',
  BULLET_PLAYER = 'BULLET_PLAYER',
  BULLET_ENEMY = 'BULLET_ENEMY',
  BULLET_BOSS = 'BULLET_BOSS',
  PARTICLE = 'PARTICLE',
  POWERUP = 'POWERUP'
}

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  type: EntityType;
  pos: Position;
  vel: Velocity;
  width: number;
  height: number;
  color: string;
  health: number;
  maxHealth: number;
  rotation?: number; // In radians
  toRemove?: boolean;
  // Particle specific
  life?: number;
  maxLife?: number;
  // Powerup specific
  powerUpType?: 'SPREAD' | 'SPEED' | 'HEAL' | 'SHIELD';
}

export interface PlayerState extends Entity {
  score: number;
  weaponLevel: number; // 1 = Single, 2 = Double, 3 = Spread
  invulnerableTick: number;
  shield: boolean;
}

export interface GameMetrics {
  width: number;
  height: number;
}

export interface LeaderboardEntry {
  score: number;
  date: string;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}