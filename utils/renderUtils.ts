import { Entity, EntityType } from '../types';
import { COLORS } from '../constants';

// Helper to draw a spacecraft
export const drawSpacecraft = (ctx: CanvasRenderingContext2D, width: number, height: number, color: string, isPlayer: boolean) => {
  const halfW = width / 2;
  const halfH = height / 2;

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 15;

  if (isPlayer) {
    // Player: Futuristic Interceptor
    
    // Main Body
    ctx.beginPath();
    ctx.moveTo(0, -halfH); // Nose
    ctx.lineTo(halfW * 0.3, -halfH * 0.2);
    ctx.lineTo(halfW, halfH * 0.6); // Wing tip
    ctx.lineTo(halfW * 0.4, halfH * 0.6);
    ctx.lineTo(halfW * 0.2, halfH); // Engine
    ctx.lineTo(-halfW * 0.2, halfH); // Engine
    ctx.lineTo(-halfW * 0.4, halfH * 0.6);
    ctx.lineTo(-halfW, halfH * 0.6); // Wing tip
    ctx.lineTo(-halfW * 0.3, -halfH * 0.2);
    ctx.closePath();
    ctx.fill();

    // Cockpit / Core
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#fff';
    ctx.beginPath();
    ctx.moveTo(0, -halfH * 0.3);
    ctx.lineTo(halfW * 0.1, 0);
    ctx.lineTo(0, halfH * 0.2);
    ctx.lineTo(-halfW * 0.1, 0);
    ctx.closePath();
    ctx.fill();

    // Engine Jets (Proportional)
    const trailLen = height * 0.6;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#06b6d4';
    ctx.fillStyle = 'rgba(6, 182, 212, 0.8)'; // Cyan glow
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.2, halfH);
    ctx.lineTo(0, halfH + trailLen + Math.random() * (trailLen * 0.5)); // Flicker
    ctx.lineTo(halfW * 0.2, halfH);
    ctx.fill();

  } else {
    // Enemy: Alien Drone
    
    // Main Hull
    ctx.beginPath();
    ctx.moveTo(0, halfH); // Tail
    ctx.lineTo(halfW, -halfH * 0.2);
    ctx.lineTo(halfW * 0.4, -halfH); // Front prong
    ctx.lineTo(0, -halfH * 0.6); // Center recess
    ctx.lineTo(-halfW * 0.4, -halfH); // Front prong
    ctx.lineTo(-halfW, -halfH * 0.2);
    ctx.closePath();
    ctx.fill();

    // Alien Core
    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    // Engine Glow
    ctx.fillStyle = 'rgba(244, 63, 94, 0.6)';
    ctx.beginPath();
    ctx.arc(0, halfH, width * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
};

export const drawBoss = (ctx: CanvasRenderingContext2D, entity: Entity) => {
  const halfW = entity.width / 2;
  const halfH = entity.height / 2;

  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  
  // Boss Aura
  ctx.shadowColor = '#d946ef';
  ctx.shadowBlur = 30;
  
  // Main Dreadnought Shape
  ctx.fillStyle = '#4a044e'; // Dark Purple
  ctx.strokeStyle = '#d946ef'; // Neon Pink Border
  ctx.lineWidth = 3;
  
  ctx.beginPath();
  ctx.moveTo(0, halfH); 
  ctx.lineTo(halfW, halfH * 0.5);
  ctx.lineTo(halfW * 0.8, -halfH * 0.5);
  ctx.lineTo(halfW * 0.4, -halfH);
  ctx.lineTo(-halfW * 0.4, -halfH);
  ctx.lineTo(-halfW * 0.8, -halfH * 0.5);
  ctx.lineTo(-halfW, halfH * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boss Core (Pulsing)
  const pulse = Math.sin(Date.now() / 200) * 5;
  ctx.fillStyle = '#f0abfc';
  ctx.shadowBlur = 20 + pulse;
  ctx.beginPath();
  ctx.arc(0, 0, (entity.width * 0.15) + pulse/2, 0, Math.PI * 2);
  ctx.fill();

  // HP Bar (Proportional offset)
  const hpOffset = halfH + (entity.height * 0.2);
  const hpPercent = entity.health / entity.maxHealth;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(-halfW, -hpOffset - 4, entity.width, 8);
  ctx.fillStyle = '#d946ef';
  ctx.shadowBlur = 0;
  ctx.fillRect(-halfW + 2, -hpOffset - 2, (entity.width - 4) * hpPercent, 4);

  ctx.restore();
};

export const drawPlayer = (ctx: CanvasRenderingContext2D, entity: Entity, invulnerable: boolean, hasShield: boolean) => {
  if (invulnerable && Math.floor(Date.now() / 100) % 2 === 0) return;

  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  
  drawSpacecraft(ctx, entity.width, entity.height, entity.color, true);

  // Shield Visual
  if (hasShield) {
    ctx.strokeStyle = COLORS.shield;
    ctx.lineWidth = 2;
    ctx.shadowColor = COLORS.shield;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, entity.width * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(96, 165, 250, 0.1)';
    ctx.fill();
  }

  ctx.restore();
};

export const drawEnemy = (ctx: CanvasRenderingContext2D, entity: Entity) => {
  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  ctx.rotate(Math.PI); // Enemies face down

  if (entity.type === EntityType.ENEMY_BOSS) {
    // Handled by specific boss drawer, but just in case
  } else {
     drawSpacecraft(ctx, entity.width, entity.height, entity.color, false);
  }
  
  ctx.restore();
};

export const drawBullet = (ctx: CanvasRenderingContext2D, entity: Entity) => {
  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  
  ctx.fillStyle = entity.color;
  ctx.shadowBlur = 10;
  ctx.shadowColor = entity.color;
  
  // Laser Bolt Look
  const speed = Math.sqrt(entity.vel.x**2 + entity.vel.y**2);
  const angle = Math.atan2(entity.vel.y, entity.vel.x);
  
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6 + speed/2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#fff';
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 3 + speed/4, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
};

export const drawParticle = (ctx: CanvasRenderingContext2D, entity: Entity) => {
  if (!entity.life || !entity.maxLife) return;
  
  const alpha = entity.life / entity.maxLife;
  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  ctx.globalAlpha = alpha;
  
  ctx.fillStyle = entity.color;
  ctx.shadowBlur = 10;
  ctx.shadowColor = entity.color;
  
  // Star/Spark particle
  ctx.beginPath();
  ctx.moveTo(0, -entity.width);
  ctx.lineTo(entity.width * 0.2, -entity.width * 0.2);
  ctx.lineTo(entity.width, 0);
  ctx.lineTo(entity.width * 0.2, entity.width * 0.2);
  ctx.lineTo(0, entity.width);
  ctx.lineTo(-entity.width * 0.2, entity.width * 0.2);
  ctx.lineTo(-entity.width, 0);
  ctx.lineTo(-entity.width * 0.2, -entity.width * 0.2);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
};

export const drawPowerup = (ctx: CanvasRenderingContext2D, entity: Entity) => {
  ctx.save();
  ctx.translate(entity.pos.x, entity.pos.y);
  
  const offset = Math.sin(Date.now() / 150) * 4;
  ctx.translate(0, offset);

  // Sci-fi Hexagon Crate
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.shadowBlur = 15;
  ctx.shadowColor = '#10b981';

  const size = entity.width / 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Icon
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Courier New';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowBlur = 0;
  
  let label = '?';
  if (entity.powerUpType === 'SPREAD') label = 'W'; // Weapon
  if (entity.powerUpType === 'SPEED') label = 'S'; // Speed
  if (entity.powerUpType === 'HEAL') label = 'H'; // Heal
  if (entity.powerUpType === 'SHIELD') label = 'O'; // Shield/Orb

  ctx.fillText(label, 0, 1);

  ctx.restore();
};