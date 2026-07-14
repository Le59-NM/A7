import './style.css';
import { CARD_DEFS } from './cards.ts';
import { applyMatchResult, loadSave, writeSave } from './storage.ts';
import { mountMenu } from './ui/Menu.ts';
import { mountDeckBuilder } from './ui/DeckBuilder.ts';
import { mountCollection } from './ui/Collection.ts';
import { mountBattle } from './ui/Battle.ts';
import type { SaveData } from './types.ts';

const app = document.querySelector<HTMLDivElement>('#app')!;

let save: SaveData = loadSave();
let battleCleanup: (() => void) | null = null;

function setSave(next: SaveData) {
  save = next;
  writeSave(save);
}

function pickEnemyDeck(): string[] {
  const pool = CARD_DEFS.map((c) => c.id);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 8);
}

function enemyLevelFor(save: SaveData): number {
  const levels = save.deck.map((id) => save.cardLevels[id] ?? 1);
  const avg = levels.reduce((a, b) => a + b, 0) / levels.length;
  return Math.max(1, Math.min(5, Math.round(avg)));
}

function goMenu() {
  if (battleCleanup) { battleCleanup(); battleCleanup = null; }
  mountMenu(app, {
    save,
    onSaveChange: setSave,
    onPlay: goBattle,
    onDeck: goDeck,
    onCollection: goCollection,
  });
}

function goDeck() {
  mountDeckBuilder(app, {
    save,
    onSaveChange: setSave,
    onBack: goMenu,
  });
}

function goCollection() {
  mountCollection(app, {
    save,
    onSaveChange: setSave,
    onBack: goMenu,
  });
}

function goBattle() {
  battleCleanup = mountBattle(app, {
    save,
    enemyDeck: pickEnemyDeck(),
    enemyLevel: enemyLevelFor(save),
    onFinish: (result) => {
      setSave(applyMatchResult(save, result));
    },
    onQuit: goMenu,
  });
}

goMenu();
