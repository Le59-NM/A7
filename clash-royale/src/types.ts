export type Team = 'player' | 'enemy';

export type TargetType = 'ground' | 'air';
export type TargetsWhat = 'ground' | 'air' | 'both' | 'buildings';

export type CardKind = 'troop' | 'building' | 'spell';

export interface UnitStats {
  hp: number;
  damage: number;
  hitSpeed: number; // seconds between attacks
  speed: number; // px/second
  range: number; // px
  radius: number; // collision/body radius in px
  sight: number; // aggro/target-acquisition range in px
  targetType: TargetType; // is this unit itself ground or air
  targets: TargetsWhat; // what this unit can attack
  splash?: number; // splash radius in px, if any
  count: number; // how many bodies spawn per card
  lifetime?: number; // seconds, for buildings (0 = infinite)
  deathDamage?: number; // e.g. skeleton-less, unused generally
}

export interface SpellStats {
  radius: number;
  damage: number;
  stun?: number;
}

export interface CardDef {
  id: string;
  name: string;
  kind: CardKind;
  cost: number;
  icon: string; // emoji used as sprite
  color: string;
  description: string;
  unit?: UnitStats;
  spell?: SpellStats;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface CardLevelInfo {
  level: number; // 1..MAX_LEVEL
}

export interface SaveData {
  gold: number;
  cardLevels: Record<string, number>;
  deck: string[]; // 8 card ids
  chests: ChestReward[];
  wins: number;
  losses: number;
}

export interface ChestReward {
  id: string;
  gold: number;
  opened: boolean;
}

export interface MatchResult {
  outcome: 'win' | 'loss' | 'draw';
  playerCrowns: number;
  enemyCrowns: number;
  goldEarned: number;
}
