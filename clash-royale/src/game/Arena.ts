import type { Team, TargetType, TargetsWhat, Vec2, MatchResult } from '../types.ts';
import { CARD_MAP, getCard, scaledSpellDamage, scaledUnitStats } from '../cards.ts';
import { Entity } from './Entity.ts';
import { clamp, dist, moveToward, pathPoint } from './geometry.ts';
import {
  ARENA_H, ARENA_W, DEPLOY_MAX_X, DEPLOY_MIN_X, DOUBLE_ELIXIR_AT,
  ELIXIR_MAX, ELIXIR_REGEN_SECONDS, ENEMY_DEPLOY_MAX_Y, ENEMY_DEPLOY_MIN_Y,
  ENEMY_KING_Y, KING_TOWER_DAMAGE, KING_TOWER_HIT_SPEED, KING_TOWER_HP,
  KING_TOWER_RADIUS, KING_TOWER_RANGE, KING_X, MATCH_SECONDS,
  PLAYER_DEPLOY_MAX_Y, PLAYER_DEPLOY_MIN_Y, PLAYER_KING_Y, PRINCESS_LEFT_X,
  PRINCESS_RIGHT_X, PRINCESS_TOWER_DAMAGE, PRINCESS_TOWER_HIT_SPEED,
  PRINCESS_TOWER_HP, PRINCESS_TOWER_RADIUS, PRINCESS_TOWER_RANGE,
  ENEMY_PRINCESS_Y, PLAYER_PRINCESS_Y, HAND_SIZE,
} from './constants.ts';

export interface Effect {
  id: number;
  kind: 'spell' | 'hit' | 'death';
  pos: Vec2;
  radius: number;
  color: string;
  ttl: number;
  maxTtl: number;
}

let effectId = 1;

export interface DeckState {
  queue: string[]; // 8 ids, front 4 = hand
  levels: Record<string, number>;
}

function targetTypeMatches(targets: TargetsWhat, type: TargetType): boolean {
  if (targets === 'both') return true;
  if (targets === 'ground') return type === 'ground';
  if (targets === 'air') return type === 'air';
  return false;
}

export class Arena {
  entities: Entity[] = [];
  effects: Effect[] = [];

  elixir: Record<Team, number> = { player: 5, enemy: 5 };
  deck: Record<Team, DeckState>;

  timeLeft = MATCH_SECONDS;
  crowns: Record<Team, number> = { player: 0, enemy: 0 };
  gameOver = false;
  result: MatchResult | null = null;

  private elapsedSinceRegen: Record<Team, number> = { player: 0, enemy: 0 };

  constructor(playerDeck: string[], playerLevels: Record<string, number>, enemyDeck: string[], enemyLevel: number) {
    this.deck = {
      player: { queue: shuffle(playerDeck), levels: playerLevels },
      enemy: {
        queue: shuffle(enemyDeck),
        levels: Object.fromEntries(enemyDeck.map((id) => [id, enemyLevel])),
      },
    };
    this.spawnTowers();
  }

  private spawnTowers() {
    const mk = (team: Team, kind: 'tower-king' | 'tower-princess', pos: Vec2, side: 'left' | 'right' | 'mid') => {
      const isKing = kind === 'tower-king';
      this.entities.push(new Entity({
        team,
        kind,
        cardId: isKing ? 'king-tower' : 'princess-tower',
        name: isKing ? 'King Tower' : 'Princess Tower',
        icon: isKing ? '👑' : '🏰',
        color: team === 'player' ? '#3f8fc9' : '#c9503f',
        pos,
        hp: isKing ? KING_TOWER_HP : PRINCESS_TOWER_HP,
        damage: isKing ? KING_TOWER_DAMAGE : PRINCESS_TOWER_DAMAGE,
        hitSpeed: isKing ? KING_TOWER_HIT_SPEED : PRINCESS_TOWER_HIT_SPEED,
        range: isKing ? KING_TOWER_RANGE : PRINCESS_TOWER_RANGE,
        radius: isKing ? KING_TOWER_RADIUS : PRINCESS_TOWER_RADIUS,
        sight: 0,
        speed: 0,
        targetType: 'ground',
        targets: 'both',
        lane: side === 'right' ? 'right' : 'left',
        activated: !isKing,
      }));
    };
    mk('player', 'tower-king', { x: KING_X, y: PLAYER_KING_Y }, 'mid');
    mk('player', 'tower-princess', { x: PRINCESS_LEFT_X, y: PLAYER_PRINCESS_Y }, 'left');
    mk('player', 'tower-princess', { x: PRINCESS_RIGHT_X, y: PLAYER_PRINCESS_Y }, 'right');
    mk('enemy', 'tower-king', { x: KING_X, y: ENEMY_KING_Y }, 'mid');
    mk('enemy', 'tower-princess', { x: PRINCESS_LEFT_X, y: ENEMY_PRINCESS_Y }, 'left');
    mk('enemy', 'tower-princess', { x: PRINCESS_RIGHT_X, y: ENEMY_PRINCESS_Y }, 'right');
  }

  getHand(team: Team): string[] {
    return this.deck[team].queue.slice(0, HAND_SIZE);
  }

  getNextCard(team: Team): string {
    return this.deck[team].queue[HAND_SIZE];
  }

  canAfford(team: Team, cardId: string): boolean {
    const cost = getCard(cardId).cost;
    return this.elixir[team] >= cost && this.getHand(team).includes(cardId);
  }

  isValidDeployPos(team: Team, pos: Vec2): boolean {
    if (pos.x < DEPLOY_MIN_X || pos.x > DEPLOY_MAX_X) return false;
    if (team === 'player') return pos.y >= PLAYER_DEPLOY_MIN_Y && pos.y <= PLAYER_DEPLOY_MAX_Y;
    return pos.y >= ENEMY_DEPLOY_MIN_Y && pos.y <= ENEMY_DEPLOY_MAX_Y;
  }

  playCard(team: Team, cardId: string, pos: Vec2, allowAnywhere = false): boolean {
    if (this.gameOver) return false;
    const card = getCard(cardId);
    if (!this.canAfford(team, cardId)) return false;
    const isSpell = card.kind === 'spell';
    if (!isSpell && !allowAnywhere && !this.isValidDeployPos(team, pos)) return false;
    const clampedPos = {
      x: clamp(pos.x, DEPLOY_MIN_X, DEPLOY_MAX_X),
      y: clamp(pos.y, 8, ARENA_H - 8),
    };

    this.elixir[team] -= card.cost;
    this.advanceDeck(team, cardId);

    if (isSpell && card.spell) {
      const level = this.deck[team].levels[cardId] ?? 1;
      const dmg = scaledSpellDamage(card.spell.damage, level);
      this.castSpell(team, clampedPos, card.spell.radius, dmg);
      this.effects.push({
        id: effectId++, kind: 'spell', pos: clampedPos, radius: card.spell.radius,
        color: card.color, ttl: 0.5, maxTtl: 0.5,
      });
      return true;
    }

    if (card.unit) {
      const level = this.deck[team].levels[cardId] ?? 1;
      const stats = scaledUnitStats(card.unit, level);
      this.spawnTroop(team, cardId, card, stats, clampedPos);
    }
    return true;
  }

  private advanceDeck(team: Team, cardId: string) {
    const q = this.deck[team].queue;
    const idx = q.indexOf(cardId);
    if (idx === -1) return;
    q.splice(idx, 1);
    q.push(cardId);
  }

  private spawnTroop(team: Team, cardId: string, card: ReturnType<typeof getCard>, stats: ReturnType<typeof scaledUnitStats>, pos: Vec2) {
    const count = stats.count;
    const lane: 'left' | 'right' = pos.x < ARENA_W / 2 ? 'left' : 'right';
    const isBuilding = card.kind === 'building';
    const offsets = formationOffsets(count);
    for (let i = 0; i < count; i++) {
      const off = offsets[i];
      const spawnPos = { x: clamp(pos.x + off.x, 6, ARENA_W - 6), y: clamp(pos.y + off.y, 6, ARENA_H - 6) };
      this.entities.push(new Entity({
        team,
        kind: isBuilding ? 'building' : 'troop',
        cardId,
        name: card.name,
        icon: card.icon,
        color: card.color,
        pos: spawnPos,
        hp: stats.hp,
        damage: stats.damage,
        hitSpeed: stats.hitSpeed,
        range: stats.range,
        radius: stats.radius,
        sight: stats.sight,
        speed: stats.speed,
        targetType: stats.targetType,
        targets: stats.targets,
        splash: stats.splash,
        lane,
        lifetime: stats.lifetime ?? null,
      }));
    }
  }

  private castSpell(team: Team, pos: Vec2, radius: number, damage: number) {
    for (const e of this.entities) {
      if (!e.alive || e.team === team) continue;
      if (dist(e.pos, pos) <= radius + e.radius) {
        this.damage(e, damage);
      }
    }
  }

  private findTarget(e: Entity): Entity | null {
    const isStatic = e.speed === 0;
    const range = isStatic ? e.range : e.sight;
    const enemies = this.entities.filter((o) => o.alive && o.team !== e.team);

    if (e.targets !== 'buildings') {
      let best: Entity | null = null;
      let bestD = Infinity;
      for (const o of enemies) {
        if (o.isTower) continue;
        if (!targetTypeMatches(e.targets, o.targetType)) continue;
        const d = dist(e.pos, o.pos);
        if (d <= range && d < bestD) { best = o; bestD = d; }
      }
      if (best) return best;
      if (isStatic) return null; // static defenders don't chase towers
    }

    const towers = enemies.filter((o) => o.isTower && (o.kind === 'tower-princess' || o.activated));
    if (!towers.length) return null;
    if (isStatic) {
      let best: Entity | null = null;
      let bestD = Infinity;
      for (const o of towers) {
        const d = dist(e.pos, o.pos);
        if (d <= range && d < bestD) { best = o; bestD = d; }
      }
      return best;
    }
    const princess = towers.filter((o) => o.kind === 'tower-princess');
    if (princess.length) {
      const laneMatch = princess.find((p) => p.lane === e.lane);
      if (laneMatch) return laneMatch;
      return princess.reduce((a, b) => (dist(e.pos, a.pos) < dist(e.pos, b.pos) ? a : b));
    }
    return towers.find((o) => o.kind === 'tower-king') ?? null;
  }

  private damage(target: Entity, amount: number) {
    target.hp -= amount;
    this.effects.push({ id: effectId++, kind: 'hit', pos: { ...target.pos }, radius: target.radius + 4, color: '#fff', ttl: 0.15, maxTtl: 0.15 });
    if (target.kind === 'tower-king') target.activated = true;
    if (target.hp <= 0 && target.alive) {
      target.hp = 0;
      target.alive = false;
      this.effects.push({ id: effectId++, kind: 'death', pos: { ...target.pos }, radius: target.radius + 10, color: target.color, ttl: 0.4, maxTtl: 0.4 });
      if (target.kind === 'tower-princess') {
        const winner: Team = target.team === 'player' ? 'enemy' : 'player';
        this.crowns[winner] += 1;
        const king = this.entities.find((e) => e.team === target.team && e.kind === 'tower-king');
        if (king) king.activated = true;
      }
      if (target.kind === 'tower-king') {
        this.endMatch(target.team === 'player' ? 'enemy' : 'player');
      }
    }
  }

  private applyAttack(attacker: Entity, target: Entity) {
    this.damage(target, attacker.damage);
    if (attacker.splash > 0) {
      for (const o of this.entities) {
        if (!o.alive || o.team === attacker.team || o.id === target.id) continue;
        if (dist(o.pos, target.pos) <= attacker.splash) this.damage(o, attacker.damage);
      }
    }
  }

  private endMatch(winner: Team | 'draw') {
    if (this.gameOver) return;
    this.gameOver = true;
    const outcome = winner === 'draw' ? 'draw' : winner === 'player' ? 'win' : 'loss';
    const goldEarned = outcome === 'win' ? 140 : outcome === 'draw' ? 80 : 60;
    this.result = {
      outcome,
      playerCrowns: this.crowns.player,
      enemyCrowns: this.crowns.enemy,
      goldEarned,
    };
  }

  update(dt: number) {
    if (this.gameOver) return;

    this.timeLeft -= dt;
    const doubleElixir = this.timeLeft <= MATCH_SECONDS - DOUBLE_ELIXIR_AT;
    for (const team of ['player', 'enemy'] as Team[]) {
      this.elapsedSinceRegen[team] += dt * (doubleElixir ? 2 : 1);
      while (this.elapsedSinceRegen[team] >= ELIXIR_REGEN_SECONDS) {
        this.elapsedSinceRegen[team] -= ELIXIR_REGEN_SECONDS;
        this.elixir[team] = Math.min(ELIXIR_MAX, this.elixir[team] + 1);
      }
    }

    for (const e of this.entities) {
      if (!e.alive) continue;
      if (e.spawnGuard > 0) { e.spawnGuard -= dt; continue; }
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      if (e.lifetime !== null) {
        e.lifetime -= dt;
        if (e.lifetime <= 0) { e.alive = false; continue; }
      }

      const target = this.findTarget(e);
      if (!target) continue;
      const d = dist(e.pos, target.pos);
      const reach = e.range + target.radius;
      if (d <= reach) {
        if (e.attackCooldown <= 0) {
          this.applyAttack(e, target);
          e.attackCooldown = e.hitSpeed;
        }
      } else if (e.speed > 0) {
        const wp = pathPoint(e.pos, target.pos, e.targetType === 'air');
        e.pos = moveToward(e.pos, wp, e.speed * dt);
        e.pos.x = clamp(e.pos.x, 6, ARENA_W - 6);
        e.pos.y = clamp(e.pos.y, 6, ARENA_H - 6);
      }
    }

    this.entities = this.entities.filter((e) => e.alive);

    for (const fx of this.effects) fx.ttl -= dt;
    this.effects = this.effects.filter((fx) => fx.ttl > 0);

    if (!this.gameOver && this.timeLeft <= 0) {
      if (this.crowns.player > this.crowns.enemy) this.endMatch('player');
      else if (this.crowns.enemy > this.crowns.player) this.endMatch('enemy');
      else this.endMatch('draw');
    }
  }
}

function formationOffsets(count: number): Vec2[] {
  if (count === 1) return [{ x: 0, y: 0 }];
  if (count === 2) return [{ x: -14, y: 0 }, { x: 14, y: 0 }];
  if (count === 3) return [{ x: 0, y: -10 }, { x: -16, y: 10 }, { x: 16, y: 10 }];
  return [{ x: -16, y: -12 }, { x: 16, y: -12 }, { x: -16, y: 12 }, { x: 16, y: 12 }];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export { CARD_MAP };
