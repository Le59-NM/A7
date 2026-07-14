import type { Team, TargetType, TargetsWhat, Vec2 } from '../types.ts';

export type EntityKind = 'troop' | 'building' | 'tower-king' | 'tower-princess';

let nextId = 1;

export class Entity {
  id: number;
  team: Team;
  kind: EntityKind;
  cardId: string;
  name: string;
  icon: string;
  color: string;

  pos: Vec2;
  hp: number;
  maxHp: number;
  damage: number;
  hitSpeed: number;
  range: number;
  radius: number;
  sight: number;
  speed: number;
  targetType: TargetType;
  targets: TargetsWhat;
  splash: number;

  lane: 'left' | 'right';
  attackCooldown = 0;
  targetId: number | null = null;
  crossedRiver = false;
  lifetime: number | null; // seconds remaining, null = infinite
  alive = true;
  activated = true; // king towers start inactive until damaged/ally tower falls
  spawnGuard = 0.15; // brief delay before acting, avoids instant-frame jitter

  constructor(init: {
    team: Team;
    kind: EntityKind;
    cardId: string;
    name: string;
    icon: string;
    color: string;
    pos: Vec2;
    hp: number;
    damage: number;
    hitSpeed: number;
    range: number;
    radius: number;
    sight: number;
    speed: number;
    targetType: TargetType;
    targets: TargetsWhat;
    splash?: number;
    lane: 'left' | 'right';
    lifetime?: number | null;
    activated?: boolean;
  }) {
    this.id = nextId++;
    this.team = init.team;
    this.kind = init.kind;
    this.cardId = init.cardId;
    this.name = init.name;
    this.icon = init.icon;
    this.color = init.color;
    this.pos = { ...init.pos };
    this.hp = init.hp;
    this.maxHp = init.hp;
    this.damage = init.damage;
    this.hitSpeed = init.hitSpeed;
    this.range = init.range;
    this.radius = init.radius;
    this.sight = init.sight;
    this.speed = init.speed;
    this.targetType = init.targetType;
    this.targets = init.targets;
    this.splash = init.splash ?? 0;
    this.lane = init.lane;
    this.lifetime = init.lifetime ?? null;
    this.activated = init.activated ?? true;
  }

  get isBuilding(): boolean {
    return this.kind === 'building' || this.kind === 'tower-king' || this.kind === 'tower-princess';
  }

  get isTower(): boolean {
    return this.kind === 'tower-king' || this.kind === 'tower-princess';
  }
}
