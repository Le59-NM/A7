import type { Vec2 } from '../types.ts';
import { getCard } from '../cards.ts';
import { Arena } from './Arena.ts';
import {
  ARENA_W, ENEMY_DEPLOY_MAX_Y, ENEMY_DEPLOY_MIN_Y, PRINCESS_LEFT_X,
  PRINCESS_RIGHT_X, RIVER_Y,
} from './constants.ts';

/** Simple heuristic opponent: reacts to threats crossing into its half,
 * otherwise pushes elixir into a semi-random lane push. */
export class AIController {
  private thinkTimer = 1.2;

  update(dt: number, arena: Arena) {
    this.thinkTimer -= dt;
    if (this.thinkTimer > 0 || arena.gameOver) return;
    this.thinkTimer = 1.1 + Math.random() * 1.6;

    const hand = arena.getHand('enemy');
    const affordable = hand.filter((id) => arena.canAfford('enemy', id));
    if (!affordable.length) return;

    const threat = this.findBiggestThreat(arena);
    if (threat) {
      const defender = this.pickDefender(affordable, arena);
      if (defender) {
        const pos = this.defensePosition(threat.pos);
        if (arena.playCard('enemy', defender, pos)) return;
      }
    }

    // Occasionally hold elixir if low, otherwise push.
    if (arena.elixir.enemy < 4 && Math.random() < 0.5) return;

    const pushCard = this.pickPushCard(affordable, arena.elixir.enemy);
    if (!pushCard) return;
    const lane = Math.random() < 0.5 ? 'left' : 'right';
    const x = lane === 'left' ? PRINCESS_LEFT_X + jitter(20) : PRINCESS_RIGHT_X + jitter(20);
    const y = ENEMY_DEPLOY_MAX_Y - 10 + jitter(10);
    arena.playCard('enemy', pushCard, { x, y: clampEnemyY(y) });
  }

  private findBiggestThreat(arena: Arena): { pos: Vec2 } | null {
    let best: { pos: Vec2 } | null = null;
    let bestScore = -Infinity;
    for (const e of arena.entities) {
      if (!e.alive || e.team !== 'player' || e.isBuilding) continue;
      if (e.pos.y > RIVER_Y - 40) continue; // hasn't threatened enemy half yet
      const score = (RIVER_Y - e.pos.y) + e.maxHp / 20;
      if (score > bestScore) { bestScore = score; best = { pos: e.pos }; }
    }
    return best;
  }

  private pickDefender(affordable: string[], arena: Arena): string | null {
    const sorted = [...affordable].sort((a, b) => getCard(b).cost - getCard(a).cost);
    for (const id of sorted) {
      const card = getCard(id);
      if (card.kind === 'troop' && arena.elixir.enemy >= card.cost) return id;
    }
    return sorted[0] ?? null;
  }

  private pickPushCard(affordable: string[], elixir: number): string | null {
    const spendable = affordable.filter((id) => getCard(id).cost <= elixir);
    if (!spendable.length) return null;
    spendable.sort((a, b) => getCard(b).cost - getCard(a).cost);
    const top = spendable.slice(0, Math.min(3, spendable.length));
    return top[Math.floor(Math.random() * top.length)];
  }

  private defensePosition(threatPos: Vec2): Vec2 {
    const x = clampX(threatPos.x + jitter(24));
    const y = clampEnemyY(threatPos.y - 40 + jitter(10));
    return { x, y };
  }
}

function jitter(range: number): number {
  return (Math.random() - 0.5) * 2 * range;
}

function clampX(x: number): number {
  return Math.max(20, Math.min(ARENA_W - 20, x));
}

function clampEnemyY(y: number): number {
  return Math.max(ENEMY_DEPLOY_MIN_Y, Math.min(ENEMY_DEPLOY_MAX_Y, y));
}
