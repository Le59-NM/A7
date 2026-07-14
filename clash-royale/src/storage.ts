import { CARD_DEFS, STARTER_DECK } from './cards.ts';
import type { ChestReward, MatchResult, SaveData } from './types.ts';

const STORAGE_KEY = 'cr-clone-save-v1';

function defaultSave(): SaveData {
  return {
    gold: 200,
    cardLevels: Object.fromEntries(CARD_DEFS.map((c) => [c.id, 1])),
    deck: [...STARTER_DECK],
    chests: [],
    wins: 0,
    losses: 0,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    return {
      gold: parsed.gold ?? base.gold,
      cardLevels: { ...base.cardLevels, ...(parsed.cardLevels ?? {}) },
      deck: parsed.deck && parsed.deck.length === 8 ? parsed.deck : base.deck,
      chests: parsed.chests ?? [],
      wins: parsed.wins ?? 0,
      losses: parsed.losses ?? 0,
    };
  } catch {
    return defaultSave();
  }
}

export function writeSave(data: SaveData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let chestSeq = 1;

export function applyMatchResult(save: SaveData, result: MatchResult): SaveData {
  const next: SaveData = { ...save, chests: [...save.chests] };
  next.gold += result.goldEarned;
  if (result.outcome === 'win') next.wins += 1;
  if (result.outcome === 'loss') next.losses += 1;
  const chestGold = result.outcome === 'win' ? 60 + Math.floor(Math.random() * 60) : 20 + Math.floor(Math.random() * 20);
  next.chests.push({ id: `chest-${Date.now()}-${chestSeq++}`, gold: chestGold, opened: false });
  writeSave(next);
  return next;
}

export function openChest(save: SaveData, chestId: string): SaveData {
  const chest = save.chests.find((c) => c.id === chestId);
  if (!chest || chest.opened) return save;
  const next: SaveData = {
    ...save,
    gold: save.gold + chest.gold,
    chests: save.chests.map((c): ChestReward => (c.id === chestId ? { ...c, opened: true } : c)),
  };
  next.chests = next.chests.filter((c) => !c.opened);
  writeSave(next);
  return next;
}

export function setDeck(save: SaveData, deck: string[]): SaveData {
  const next: SaveData = { ...save, deck };
  writeSave(next);
  return next;
}

export function upgradeCard(save: SaveData, cardId: string, cost: number, maxLevel: number): SaveData {
  const level = save.cardLevels[cardId] ?? 1;
  if (level >= maxLevel || save.gold < cost) return save;
  const next: SaveData = {
    ...save,
    gold: save.gold - cost,
    cardLevels: { ...save.cardLevels, [cardId]: level + 1 },
  };
  writeSave(next);
  return next;
}
