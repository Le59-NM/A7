import type { CardDef, UnitStats } from './types.ts';

export const MAX_CARD_LEVEL = 5;
export const LEVEL_STAT_BONUS = 0.12; // +12% hp/dmg per level above 1
export const UPGRADE_BASE_COST = 120;

export const CARD_DEFS: CardDef[] = [
  {
    id: 'knight',
    name: 'Knight',
    kind: 'troop',
    cost: 3,
    icon: '🗡️',
    color: '#8ea3c4',
    description: 'Solider Nahkämpfer mit viel Leben.',
    unit: {
      hp: 600, damage: 75, hitSpeed: 1.1, speed: 50, range: 34, radius: 13,
      sight: 260, targetType: 'ground', targets: 'ground', count: 1,
    },
  },
  {
    id: 'archers',
    name: 'Archers',
    kind: 'troop',
    cost: 3,
    icon: '🏹',
    color: '#c9a86a',
    description: 'Zwei Bogenschützinnen mit Fernkampf.',
    unit: {
      hp: 125, damage: 40, hitSpeed: 0.9, speed: 55, range: 130, radius: 9,
      sight: 260, targetType: 'ground', targets: 'both', count: 2,
    },
  },
  {
    id: 'giant',
    name: 'Giant',
    kind: 'troop',
    cost: 5,
    icon: '🪨',
    color: '#b5773f',
    description: 'Extrem viel Leben, greift nur Gebäude an.',
    unit: {
      hp: 1500, damage: 90, hitSpeed: 1.3, speed: 38, range: 28, radius: 18,
      sight: 999, targetType: 'ground', targets: 'buildings', count: 1,
    },
  },
  {
    id: 'minions',
    name: 'Minions',
    kind: 'troop',
    cost: 3,
    icon: '🦇',
    color: '#7a4fb5',
    description: 'Drei fliegende Ranged-Einheiten.',
    unit: {
      hp: 65, damage: 35, hitSpeed: 0.8, speed: 72, range: 75, radius: 8,
      sight: 260, targetType: 'air', targets: 'both', count: 3,
    },
  },
  {
    id: 'musketeer',
    name: 'Musketeer',
    kind: 'troop',
    cost: 4,
    icon: '🔫',
    color: '#4f7ab5',
    description: 'Starker Einzel-Fernkämpfer.',
    unit: {
      hp: 300, damage: 90, hitSpeed: 1.1, speed: 50, range: 160, radius: 10,
      sight: 300, targetType: 'ground', targets: 'both', count: 1,
    },
  },
  {
    id: 'barbarians',
    name: 'Barbarians',
    kind: 'troop',
    cost: 5,
    icon: '⚔️',
    color: '#b54f4f',
    description: 'Vier wütende Nahkämpfer.',
    unit: {
      hp: 280, damage: 65, hitSpeed: 1.0, speed: 55, range: 28, radius: 11,
      sight: 260, targetType: 'ground', targets: 'ground', count: 4,
    },
  },
  {
    id: 'minipekka',
    name: 'Mini P.E.K.K.A',
    kind: 'troop',
    cost: 4,
    icon: '🤖',
    color: '#616a75',
    description: 'Hoher Einzelschaden, wenig Leben.',
    unit: {
      hp: 700, damage: 220, hitSpeed: 1.6, speed: 55, range: 30, radius: 14,
      sight: 260, targetType: 'ground', targets: 'ground', count: 1,
    },
  },
  {
    id: 'goblins',
    name: 'Goblins',
    kind: 'troop',
    cost: 2,
    icon: '👺',
    color: '#4fb56b',
    description: 'Drei schnelle, günstige Nahkämpfer.',
    unit: {
      hp: 90, damage: 50, hitSpeed: 0.7, speed: 78, range: 24, radius: 8,
      sight: 220, targetType: 'ground', targets: 'ground', count: 3,
    },
  },
  {
    id: 'babydragon',
    name: 'Baby Dragon',
    kind: 'troop',
    cost: 4,
    icon: '🐉',
    color: '#c45fa0',
    description: 'Fliegend mit Flächenschaden.',
    unit: {
      hp: 800, damage: 65, hitSpeed: 1.2, speed: 55, range: 100, radius: 15,
      sight: 300, targetType: 'air', targets: 'both', splash: 42, count: 1,
    },
  },
  {
    id: 'skeletons',
    name: 'Skeletons',
    kind: 'troop',
    cost: 1,
    icon: '💀',
    color: '#d9d9d9',
    description: 'Drei winzige Einheiten, fast kostenlos.',
    unit: {
      hp: 35, damage: 40, hitSpeed: 0.9, speed: 68, range: 20, radius: 6,
      sight: 200, targetType: 'ground', targets: 'ground', count: 3,
    },
  },
  {
    id: 'valkyrie',
    name: 'Valkyrie',
    kind: 'troop',
    cost: 4,
    icon: '🪓',
    color: '#d4863c',
    description: 'Nahkämpferin mit 360°-Flächenschaden.',
    unit: {
      hp: 900, damage: 110, hitSpeed: 1.3, speed: 48, range: 30, radius: 14,
      sight: 260, targetType: 'ground', targets: 'ground', splash: 46, count: 1,
    },
  },
  {
    id: 'hogrider',
    name: 'Hog Rider',
    kind: 'troop',
    cost: 4,
    icon: '🐗',
    color: '#a15c2e',
    description: 'Schnell, springt über den Fluss, nur Gebäude.',
    unit: {
      hp: 800, damage: 130, hitSpeed: 1.4, speed: 95, range: 28, radius: 13,
      sight: 999, targetType: 'ground', targets: 'buildings', count: 1,
    },
  },
  {
    id: 'cannon',
    name: 'Cannon',
    kind: 'building',
    cost: 3,
    icon: '💣',
    color: '#5a5a5a',
    description: 'Defensivgebäude, greift nur Bodeneinheiten an.',
    unit: {
      hp: 380, damage: 80, hitSpeed: 0.8, speed: 0, range: 120, radius: 16,
      sight: 999, targetType: 'ground', targets: 'ground', count: 1, lifetime: 30,
    },
  },
  {
    id: 'tesla',
    name: 'Tesla',
    kind: 'building',
    cost: 4,
    icon: '⚡',
    color: '#3f8fc9',
    description: 'Defensivgebäude, greift Boden & Luft an.',
    unit: {
      hp: 400, damage: 95, hitSpeed: 0.9, speed: 0, range: 110, radius: 16,
      sight: 999, targetType: 'ground', targets: 'both', count: 1, lifetime: 35,
    },
  },
  {
    id: 'fireball',
    name: 'Fireball',
    kind: 'spell',
    cost: 4,
    icon: '🔥',
    color: '#e0622f',
    description: 'Flächenschaden auf einen Zielbereich.',
    spell: { radius: 65, damage: 300 },
  },
  {
    id: 'arrows',
    name: 'Arrows',
    kind: 'spell',
    cost: 3,
    icon: '🏹',
    color: '#7fae4f',
    description: 'Breiter, aber schwächerer Flächenschaden.',
    spell: { radius: 95, damage: 130 },
  },
];

export const CARD_MAP: Record<string, CardDef> = Object.fromEntries(
  CARD_DEFS.map((c) => [c.id, c]),
);

export function getCard(id: string): CardDef {
  const c = CARD_MAP[id];
  if (!c) throw new Error(`Unknown card id: ${id}`);
  return c;
}

export const STARTER_DECK = [
  'knight', 'archers', 'giant', 'minions',
  'musketeer', 'goblins', 'fireball', 'cannon',
];

export function levelMultiplier(level: number): number {
  return 1 + LEVEL_STAT_BONUS * (level - 1);
}

export function scaledUnitStats(unit: UnitStats, level: number): UnitStats {
  const m = levelMultiplier(level);
  return {
    ...unit,
    hp: Math.round(unit.hp * m),
    damage: Math.round(unit.damage * m),
  };
}

export function scaledSpellDamage(damage: number, level: number): number {
  return Math.round(damage * levelMultiplier(level));
}

export function upgradeCost(level: number): number {
  return UPGRADE_BASE_COST * level;
}
