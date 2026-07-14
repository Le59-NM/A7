import { Arena } from '../game/Arena.ts';
import {
  ARENA_H, ARENA_W, BRIDGE_LEFT_X, BRIDGE_RIGHT_X, BRIDGE_HALF_W,
  RIVER_Y, RIVER_HALF,
} from '../game/constants.ts';

export function renderArena(ctx: CanvasRenderingContext2D, arena: Arena, highlight: { valid: boolean; team: 'player' | 'enemy' } | null) {
  ctx.clearRect(0, 0, ARENA_W, ARENA_H);

  // grass halves
  ctx.fillStyle = '#6fae4a';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H / 2);
  ctx.fillStyle = '#5c9e42';
  ctx.fillRect(0, ARENA_H / 2, ARENA_W, ARENA_H / 2);

  // subtle lane stripes
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 0; y < ARENA_H; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ARENA_W, y);
    ctx.stroke();
  }

  if (highlight) {
    ctx.fillStyle = highlight.valid ? 'rgba(80,220,120,0.18)' : 'rgba(220,80,80,0.12)';
    const y0 = highlight.team === 'player' ? RIVER_Y + RIVER_HALF : 0;
    const h = ARENA_H / 2 - RIVER_HALF;
    ctx.fillRect(0, y0, ARENA_W, h);
  }

  // river
  ctx.fillStyle = '#3f8fd6';
  ctx.fillRect(0, RIVER_Y - RIVER_HALF, ARENA_W, RIVER_HALF * 2);
  ctx.fillStyle = '#8a6236';
  ctx.fillRect(BRIDGE_LEFT_X - BRIDGE_HALF_W / 2, RIVER_Y - RIVER_HALF - 2, BRIDGE_HALF_W, RIVER_HALF * 2 + 4);
  ctx.fillRect(BRIDGE_RIGHT_X - BRIDGE_HALF_W / 2, RIVER_Y - RIVER_HALF - 2, BRIDGE_HALF_W, RIVER_HALF * 2 + 4);

  // effects (under entities for spell rings, hit flashes drawn after)
  for (const fx of arena.effects) {
    const t = fx.ttl / fx.maxTtl;
    if (fx.kind === 'spell') {
      ctx.beginPath();
      ctx.arc(fx.pos.x, fx.pos.y, fx.radius * (1.15 - t * 0.15), 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(fx.color, 0.25 * t);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(fx.color, 0.6 * t);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  const sorted = [...arena.entities].sort((a, b) => a.pos.y - b.pos.y);
  for (const e of sorted) {
    drawEntity(ctx, e);
  }

  for (const fx of arena.effects) {
    const t = fx.ttl / fx.maxTtl;
    if (fx.kind === 'hit') {
      ctx.beginPath();
      ctx.arc(fx.pos.x, fx.pos.y, fx.radius * (1 + (1 - t)), 0, Math.PI * 2);
      ctx.strokeStyle = hexAlpha('#ffffff', t);
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (fx.kind === 'death') {
      ctx.beginPath();
      ctx.arc(fx.pos.x, fx.pos.y, fx.radius * (1.4 - t * 0.4), 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha('#222222', 0.35 * t);
      ctx.fill();
    }
  }
}

function drawEntity(ctx: CanvasRenderingContext2D, e: import('../game/Entity.ts').Entity) {
  const { x, y } = e.pos;
  const isTower = e.isTower;
  const teamColor = e.team === 'player' ? '#3f8fd6' : '#d64f3f';

  ctx.save();
  ctx.translate(x, y);

  if (isTower) {
    const s = e.radius;
    ctx.fillStyle = '#00000033';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.7, s * 0.9, s * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = teamColor;
    roundRect(ctx, -s, -s, s * 2, s * 2, 6);
    ctx.fill();
    ctx.strokeStyle = e.activated || e.kind === 'tower-princess' ? '#ffe08a' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `${s * 1.1}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.icon, 0, 1);
  } else {
    ctx.fillStyle = '#00000030';
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.6, e.radius * 0.8, e.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = e.color;
    ctx.fill();
    ctx.strokeStyle = teamColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = `${e.radius * 1.15}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.icon, 0, 1);
  }
  ctx.restore();

  // hp bar
  const barW = isTower ? e.radius * 2.1 : Math.max(20, e.radius * 2.1);
  const barY = y - e.radius - (isTower ? 12 : 9);
  const pct = Math.max(0, e.hp / e.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x - barW / 2, barY, barW, 4);
  ctx.fillStyle = pct > 0.5 ? '#5fd66a' : pct > 0.2 ? '#e0c23f' : '#e0503f';
  ctx.fillRect(x - barW / 2, barY, barW * pct, 4);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexAlpha(hex: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (hex.startsWith('#') && hex.length === 7) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${a})`;
  }
  return hex;
}

export { ARENA_W, ARENA_H };
