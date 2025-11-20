import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_SPEED, PLAYER_SIZE, PLAYER_COLOR, COLORS, 
  KEYS, PLAYER_BULLET_SPEED, PLAYER_FIRE_RATE, ENEMY_SPAWN_RATE, ENEMY_SIZE, 
  ENEMY_COLOR_BASIC, ENEMY_BASIC_SPEED, ENEMY_COLOR_SHOOTER, ENEMY_BULLET_SPEED,
  ENEMY_BOSS_HP, ENEMY_BOSS_SIZE 
} from '../constants';
import { 
  Entity, EntityType, GameState, PlayerState, LeaderboardEntry, Star 
} from '../types';
import { drawPlayer, drawEnemy, drawBoss, drawBullet, drawParticle, drawPowerup } from '../utils/renderUtils';
import UIOverlay from './UIOverlay';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [shake, setShake] = useState(false);
  
  // Mutable Game State
  const playerRef = useRef<PlayerState>({
    id: 'player',
    type: EntityType.PLAYER,
    pos: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 100 },
    vel: { x: 0, y: 0 },
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    color: PLAYER_COLOR,
    health: 100,
    maxHealth: 100,
    score: 0,
    weaponLevel: 1,
    invulnerableTick: 0,
    shield: false
  });

  const entitiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Entity[]>([]);
  const keysPressed = useRef<Set<string>>(new Set());
  
  // Mobile Inputs
  const mobileInputRef = useRef<{ x: number, y: number, isShooting: boolean }>({ x: 0, y: 0, isShooting: false });

  const frameCountRef = useRef<number>(0);
  const scoreRef = useRef<number>(0); 
  const bossActiveRef = useRef<boolean>(false);
  const starsRef = useRef<Star[]>([]);

  // UI Sync State
  const [uiScore, setUiScore] = useState(0);
  const [uiHealth, setUiHealth] = useState(100);
  const [weaponLevel, setWeaponLevel] = useState(1);
  const [hasShield, setHasShield] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Initialize Stars
  useEffect(() => {
    const stars: Star[] = [];
    const starCount = Math.floor((CANVAS_WIDTH * CANVAS_HEIGHT) / 4000); // Dynamic star count based on screen size
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.2, // Parallax speed
        brightness: Math.random()
      });
    }
    starsRef.current = stars;
  }, []);

  // Leaderboard Management
  useEffect(() => {
    try {
      const stored = localStorage.getItem('airWarfareLeaderboard');
      if (stored) {
        setLeaderboard(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load leaderboard", e);
    }
  }, []);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const saveScore = useCallback((score: number) => {
    if (score === 0) return;
    const newEntry: LeaderboardEntry = { score, date: new Date().toLocaleDateString() };
    setLeaderboard(prev => {
      const updated = [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 5); // Top 5
      try {
        localStorage.setItem('airWarfareLeaderboard', JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save score", e);
      }
      return updated;
    });
  }, []);

  const resetLeaderboard = useCallback(() => {
    localStorage.removeItem('airWarfareLeaderboard');
    setLeaderboard([]);
  }, []);

  // --- Spawning Helpers ---
  const spawnBullet = (x: number, y: number, isPlayer: boolean, angleOffset: number = 0) => {
    const id = Math.random().toString(36).substr(2, 9);
    const speed = isPlayer ? -PLAYER_BULLET_SPEED : ENEMY_BULLET_SPEED;
    const color = isPlayer ? COLORS.bulletPlayer : COLORS.bulletEnemy;
    const type = isPlayer ? EntityType.BULLET_PLAYER : EntityType.BULLET_ENEMY;
    
    const vx = Math.sin(angleOffset) * Math.abs(speed);
    const vy = Math.cos(angleOffset) * speed; 

    entitiesRef.current.push({
      id,
      type,
      pos: { x, y },
      vel: { x: vx, y: vy },
      width: 4,
      height: 12, // Longer lasers
      color,
      health: 1,
      maxHealth: 1
    });
  };

  const spawnExplosion = (x: number, y: number, color: string, count: number = 12) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 1;
      particlesRef.current.push({
        id: Math.random().toString(),
        type: EntityType.PARTICLE,
        pos: { x, y },
        vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        width: Math.random() * 3 + 2,
        height: Math.random() * 3 + 2,
        color: color,
        health: 1,
        maxHealth: 1,
        life: 30 + Math.random() * 20,
        maxLife: 50
      });
    }
  };

  const spawnBoss = () => {
    if (bossActiveRef.current) return;
    bossActiveRef.current = true;
    
    entitiesRef.current.push({
      id: 'boss',
      type: EntityType.ENEMY_BOSS,
      pos: { x: CANVAS_WIDTH / 2 - ENEMY_BOSS_SIZE / 2, y: -150 },
      vel: { x: 1, y: 0.5 },
      width: ENEMY_BOSS_SIZE,
      height: ENEMY_BOSS_SIZE * 0.8,
      color: COLORS.bulletBoss,
      health: ENEMY_BOSS_HP,
      maxHealth: ENEMY_BOSS_HP
    });
  };

  const spawnEnemy = () => {
    if (bossActiveRef.current) {
        if (Math.random() > 0.3) return; 
    }

    const id = Math.random().toString(36).substr(2, 9);
    const x = Math.random() * (CANVAS_WIDTH - ENEMY_SIZE);
    const isShooter = Math.random() > 0.65; 
    const isChaser = !isShooter && Math.random() > 0.8; 
    
    let type = EntityType.ENEMY_BASIC;
    let color = ENEMY_COLOR_BASIC;
    let hp = 15;
    let speed = ENEMY_BASIC_SPEED;

    if (isShooter) {
      type = EntityType.ENEMY_SHOOTER;
      color = ENEMY_COLOR_SHOOTER;
      hp = 25;
      speed = ENEMY_BASIC_SPEED * 0.8;
    } else if (isChaser) {
      type = EntityType.ENEMY_CHASER;
      color = '#94a3b8'; 
      hp = 20;
      speed = ENEMY_BASIC_SPEED * 1.4;
    }

    entitiesRef.current.push({
      id,
      type,
      pos: { x, y: -60 },
      vel: { x: 0, y: speed },
      width: ENEMY_SIZE,
      height: ENEMY_SIZE,
      color,
      health: hp,
      maxHealth: hp
    });
  };

  const spawnPowerup = (x: number, y: number) => {
    if (Math.random() > 0.30) return; // 30% chance

    const r = Math.random();
    let pType: 'SPREAD' | 'SPEED' | 'HEAL' | 'SHIELD' = 'HEAL';
    if (r < 0.3) pType = 'SPREAD';
    else if (r < 0.5) pType = 'SPEED';
    else if (r < 0.7) pType = 'SHIELD';

    entitiesRef.current.push({
      id: Math.random().toString(),
      type: EntityType.POWERUP,
      pos: { x, y },
      vel: { x: 0, y: 1.5 },
      width: 24,
      height: 24,
      color: COLORS.powerup,
      health: 1,
      maxHealth: 1,
      powerUpType: pType
    });
  }

  const checkCollision = (rect1: Entity, rect2: Entity) => {
    // Proportional shrink based on entity size for better hitboxes on small sprites
    const shrinkX = rect1.width * 0.2;
    const shrinkY = rect1.height * 0.2;
    const shrinkX2 = rect2.width * 0.2;
    const shrinkY2 = rect2.height * 0.2;
    
    return (
      rect1.pos.x + shrinkX < rect2.pos.x + rect2.width - shrinkX2 &&
      rect1.pos.x + rect1.width - shrinkX > rect2.pos.x + shrinkX2 &&
      rect1.pos.y + shrinkY < rect2.pos.y + rect2.height - shrinkY2 &&
      rect1.pos.y + rect1.height - shrinkY > rect2.pos.y + shrinkY2
    );
  };

  const resetGame = useCallback(() => {
    playerRef.current = {
      ...playerRef.current,
      pos: { x: CANVAS_WIDTH / 2 - PLAYER_SIZE / 2, y: CANVAS_HEIGHT - 150 },
      health: 100,
      score: 0,
      weaponLevel: 1,
      invulnerableTick: 0,
      shield: false
    };
    scoreRef.current = 0;
    bossActiveRef.current = false;
    entitiesRef.current = [];
    particlesRef.current = [];
    frameCountRef.current = 0;
    setUiScore(0);
    setUiHealth(100);
    setWeaponLevel(1);
    setHasShield(false);
    setGameState(GameState.PLAYING);
  }, []);

  const togglePause = useCallback(() => {
    setGameState(prev => {
      if (prev === GameState.PLAYING) return GameState.PAUSED;
      if (prev === GameState.PAUSED) return GameState.PLAYING;
      return prev;
    });
  }, []);

  const quitToMenu = useCallback(() => {
    setGameState(GameState.START);
    entitiesRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    bossActiveRef.current = false;
    setUiScore(0);
    setUiHealth(100);
    setWeaponLevel(1);
    setHasShield(false);
  }, []);

  const handleMobileMove = useCallback((x: number, y: number) => {
    mobileInputRef.current.x = x;
    mobileInputRef.current.y = y;
  }, []);

  const handleMobileShoot = useCallback((isShooting: boolean) => {
    mobileInputRef.current.isShooting = isShooting;
  }, []);

  // --- Main Update Loop ---
  const update = () => {
    if (gameState !== GameState.PLAYING) return;

    frameCountRef.current++;
    
    const player = playerRef.current;
    const entities = entitiesRef.current;
    const particles = particlesRef.current;

    // 1. Update Stars
    starsRef.current.forEach(star => {
      star.y += star.speed * 2; // Speed effect
      if (star.y > CANVAS_HEIGHT) {
        star.y = 0;
        star.x = Math.random() * CANVAS_WIDTH;
      }
    });

    // 2. Player Movement
    let dx = 0;
    let dy = 0;
    const speed = playerRef.current.weaponLevel > 3 ? PLAYER_SPEED * 1.1 : PLAYER_SPEED;

    if (keysPressed.current.has('ArrowUp') || keysPressed.current.has('w') || keysPressed.current.has('W')) dy = -speed;
    if (keysPressed.current.has('ArrowDown') || keysPressed.current.has('s') || keysPressed.current.has('S')) dy = speed;
    if (keysPressed.current.has('ArrowLeft') || keysPressed.current.has('a') || keysPressed.current.has('A')) dx = -speed;
    if (keysPressed.current.has('ArrowRight') || keysPressed.current.has('d') || keysPressed.current.has('D')) dx = speed;

    // Normalize mobile input to prevent fast diagonals
    if (mobileInputRef.current.x !== 0 || mobileInputRef.current.y !== 0) {
      let mx = mobileInputRef.current.x;
      let my = mobileInputRef.current.y;
      
      // Calculate magnitude
      const mag = Math.sqrt(mx * mx + my * my);
      
      // Normalize if > 1 (e.g. diagonal on d-pad)
      if (mag > 1) {
        mx /= mag;
        my /= mag;
      }
      
      dx = mx * speed;
      dy = my * speed;
    }

    player.pos.x = Math.max(0, Math.min(CANVAS_WIDTH - player.width, player.pos.x + dx));
    player.pos.y = Math.max(0, Math.min(CANVAS_HEIGHT - player.height, player.pos.y + dy));

    // 3. Player Shooting
    const isShooting = keysPressed.current.has(' ') || mobileInputRef.current.isShooting;
    if (isShooting && frameCountRef.current % PLAYER_FIRE_RATE === 0) {
      const level = player.weaponLevel;
      spawnBullet(player.pos.x + player.width / 2, player.pos.y, true);
      
      if (level >= 2) {
        spawnBullet(player.pos.x, player.pos.y + 10, true, -0.1);
        spawnBullet(player.pos.x + player.width, player.pos.y + 10, true, 0.1);
      }
      if (level >= 3) {
         spawnBullet(player.pos.x - 10, player.pos.y + 15, true, -0.3);
         spawnBullet(player.pos.x + player.width + 10, player.pos.y + 15, true, 0.3);
      }
    }

    // 4. Spawn Management
    const difficultyMod = Math.min(30, Math.floor(scoreRef.current / 500) * 5);
    const currentSpawnRate = Math.max(20, ENEMY_SPAWN_RATE - difficultyMod);
    
    if (!bossActiveRef.current && scoreRef.current > 0 && scoreRef.current % 1000 < 50 && scoreRef.current > 900) {
        spawnBoss();
    }

    if (frameCountRef.current % currentSpawnRate === 0) {
      spawnEnemy();
    }

    // 5. Update Entities
    entities.forEach(entity => {
      entity.pos.x += entity.vel.x;
      entity.pos.y += entity.vel.y;

      // Boss Logic
      if (entity.type === EntityType.ENEMY_BOSS) {
        if (entity.pos.y < 50) entity.pos.y += 1; // Enter scene
        else {
             entity.pos.x += Math.sin(frameCountRef.current / 50) * 2;
        }
        
        // Boss Shoot Pattern
        if (frameCountRef.current % 60 === 0) {
             for(let i=0; i<8; i++) {
                 const angle = (Math.PI * 2 / 8) * i;
                 entitiesRef.current.push({
                    id: Math.random().toString(),
                    type: EntityType.BULLET_BOSS,
                    pos: { x: entity.pos.x + entity.width/2, y: entity.pos.y + entity.height/2 },
                    vel: { x: Math.sin(angle)*4, y: Math.cos(angle)*4 },
                    width: 6, height: 6,
                    color: COLORS.bulletBoss, health: 1, maxHealth: 1
                 });
             }
        }
      }

      // Chaser Logic
      if (entity.type === EntityType.ENEMY_CHASER) {
        const centerX = entity.pos.x + entity.width / 2;
        const playerCenterX = player.pos.x + player.width / 2;
        const diff = playerCenterX - centerX;
        entity.vel.x = diff > 0 ? 1.5 : -1.5;
      }
      
      // Enemy Shooting
      if (entity.type === EntityType.ENEMY_SHOOTER && Math.random() < 0.02) {
         spawnBullet(entity.pos.x + entity.width/2, entity.pos.y + entity.height, false);
      }

      // Cleanup
      if (entity.pos.y > CANVAS_HEIGHT + 50 || entity.pos.y < -200 || entity.pos.x < -100 || entity.pos.x > CANVAS_WIDTH + 100) {
        entity.toRemove = true;
        if (entity.type === EntityType.ENEMY_BOSS) bossActiveRef.current = false; 
      }

      // Collision: Player vs Enemies
      if (
        (entity.type.startsWith('ENEMY')) && !entity.toRemove
      ) {
        if (checkCollision(player, entity) && player.invulnerableTick <= 0) {
          if (player.shield) {
            player.shield = false;
            setHasShield(false);
            player.invulnerableTick = 60;
            spawnExplosion(player.pos.x, player.pos.y, COLORS.shield);
          } else {
            player.health -= 25;
            player.invulnerableTick = 90; 
            setUiHealth(player.health);
            triggerShake();
            spawnExplosion(player.pos.x, player.pos.y, '#fff');
            
            if (player.health <= 0) {
               setGameState(GameState.GAME_OVER);
               saveScore(scoreRef.current);
            }
          }
          
          if (entity.type !== EntityType.ENEMY_BOSS) {
             entity.toRemove = true;
             spawnExplosion(entity.pos.x, entity.pos.y, COLORS.particleExplosion);
          }
        }
      }

      // Collision: Player vs Powerup
      if (entity.type === EntityType.POWERUP && !entity.toRemove) {
        if (checkCollision(player, entity)) {
          entity.toRemove = true;
          if (entity.powerUpType === 'HEAL') {
             player.health = Math.min(player.maxHealth, player.health + 25);
             setUiHealth(player.health);
          } else if (entity.powerUpType === 'SHIELD') {
             player.shield = true;
             setHasShield(true);
          } else {
             player.weaponLevel = Math.min(5, player.weaponLevel + 1);
             setWeaponLevel(player.weaponLevel);
          }
        }
      }

      // Collision: Bullets
      if (entity.type === EntityType.BULLET_PLAYER) {
        entities.forEach(target => {
          if (target.type.startsWith('ENEMY') && !target.toRemove && !entity.toRemove) {
            if (checkCollision(entity, target)) {
              entity.toRemove = true;
              target.health -= 5;
              spawnExplosion(entity.pos.x, entity.pos.y, '#fff', 3); 

              if (target.health <= 0) {
                target.toRemove = true;
                spawnExplosion(target.pos.x, target.pos.y, target.color, 15);
                
                let points = 10;
                if (target.type === EntityType.ENEMY_SHOOTER) points = 30;
                if (target.type === EntityType.ENEMY_CHASER) points = 20;
                if (target.type === EntityType.ENEMY_BOSS) {
                    points = 500;
                    bossActiveRef.current = false;
                    triggerShake(); 
                    spawnExplosion(target.pos.x, target.pos.y, '#d946ef', 50);
                }
                
                scoreRef.current += points;
                setUiScore(scoreRef.current);
                spawnPowerup(target.pos.x, target.pos.y);
              }
            }
          }
        });
      } else if (entity.type === EntityType.BULLET_ENEMY || entity.type === EntityType.BULLET_BOSS) {
        if (checkCollision(entity, player) && !entity.toRemove && player.invulnerableTick <= 0) {
           entity.toRemove = true;
           if (player.shield) {
             player.shield = false;
             setHasShield(false);
             player.invulnerableTick = 30;
             spawnExplosion(player.pos.x, player.pos.y, COLORS.shield);
           } else {
             player.health -= 15;
             setUiHealth(player.health);
             player.invulnerableTick = 30;
             triggerShake();
             spawnExplosion(player.pos.x, player.pos.y, 'red');
             if (player.health <= 0) {
              setGameState(GameState.GAME_OVER);
              saveScore(scoreRef.current);
             }
           }
        }
      }
    });

    // 6. Particles
    particles.forEach(p => {
      p.pos.x += p.vel.x;
      p.pos.y += p.vel.y;
      if (p.life) p.life--;
      if (p.life && p.life <= 0) p.toRemove = true;
    });

    // 7. Filter
    entitiesRef.current = entities.filter(e => !e.toRemove);
    particlesRef.current = particles.filter(p => !p.toRemove);

    if (player.invulnerableTick > 0) player.invulnerableTick--;
  };

  // --- Render Loop ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Stars
    ctx.fillStyle = '#fff';
    starsRef.current.forEach(star => {
        ctx.globalAlpha = star.brightness;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Draw Grid
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.1)';
    ctx.lineWidth = 1;
    const gridOffset = (frameCountRef.current * 2) % 100;
    for (let y = gridOffset; y < CANVAS_HEIGHT; y += 100) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }

    // Entities
    entitiesRef.current.forEach(e => {
      if (e.type === EntityType.BULLET_PLAYER || e.type === EntityType.BULLET_ENEMY || e.type === EntityType.BULLET_BOSS) drawBullet(ctx, e);
      else if (e.type === EntityType.ENEMY_BOSS) drawBoss(ctx, e);
      else if (e.type.startsWith('ENEMY')) drawEnemy(ctx, e);
      else if (e.type === EntityType.POWERUP) drawPowerup(ctx, e);
    });

    if (gameState === GameState.PLAYING || gameState === GameState.PAUSED) {
        drawPlayer(ctx, playerRef.current, playerRef.current.invulnerableTick > 0, playerRef.current.shield);
    }

    particlesRef.current.forEach(p => drawParticle(ctx, p));
  };

  const loop = useCallback(() => {
    if (gameState !== GameState.PAUSED) update();
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) draw(ctx);
    requestRef.current = requestAnimationFrame(loop);
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (KEYS.PAUSE.includes(e.key)) {
        togglePause();
      }
      keysPressed.current.add(e.key);
    };
    const handleKeyUp = (e: KeyboardEvent) => keysPressed.current.delete(e.key);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [togglePause]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return (
    <div className={`relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden ${shake ? 'shake' : ''}`}>
      {/* Canvas container adapted for full screen on mobile */}
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="bg-[#020617] shadow-[0_0_50px_rgba(6,182,212,0.1)] object-contain max-w-full max-h-full"
      />
      <UIOverlay 
        gameState={gameState} 
        score={uiScore} 
        health={uiHealth} 
        weaponLevel={weaponLevel}
        hasShield={hasShield}
        leaderboard={leaderboard}
        onStart={resetGame} 
        onPause={togglePause}
        onQuit={quitToMenu}
        onResetLeaderboard={resetLeaderboard}
        onMobileMove={handleMobileMove}
        onMobileShoot={handleMobileShoot}
      />
    </div>
  );
};

export default GameCanvas;