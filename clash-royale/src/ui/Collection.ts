import { CARD_DEFS, MAX_CARD_LEVEL, upgradeCost } from '../cards.ts';
import { upgradeCard } from '../storage.ts';
import type { SaveData } from '../types.ts';

export interface CollectionOptions {
  save: SaveData;
  onSaveChange: (save: SaveData) => void;
  onBack: () => void;
}

export function mountCollection(root: HTMLElement, opts: CollectionOptions) {
  let save = opts.save;

  function render() {
    root.innerHTML = `
      <div class="screen collection-screen">
        <div class="sub-header">
          <button class="btn btn-sm" id="btnBack">← Zurück</button>
          <div class="sub-title">Sammlung</div>
          <div class="gold-badge">🪙 ${save.gold}</div>
        </div>
        <div class="upgrade-list" id="upgradeList"></div>
      </div>
    `;

    const list = root.querySelector<HTMLElement>('#upgradeList')!;
    CARD_DEFS.forEach((card) => {
      const level = save.cardLevels[card.id] ?? 1;
      const maxed = level >= MAX_CARD_LEVEL;
      const cost = upgradeCost(level);
      const affordable = save.gold >= cost;
      const row = document.createElement('div');
      row.className = 'upgrade-row';
      row.innerHTML = `
        <div class="ur-icon">${card.icon}</div>
        <div class="ur-info">
          <div class="ur-name">${card.name}</div>
          <div class="ur-desc">${card.description}</div>
          <div class="ur-level">Level ${level} / ${MAX_CARD_LEVEL}</div>
        </div>
        <button class="btn btn-sm" ${maxed || !affordable ? 'disabled' : ''}>
          ${maxed ? 'Max' : `⬆️ ${cost} 🪙`}
        </button>
      `;
      row.querySelector('button')!.addEventListener('click', () => {
        save = upgradeCard(save, card.id, cost, MAX_CARD_LEVEL);
        opts.onSaveChange(save);
        render();
      });
      list.appendChild(row);
    });

    root.querySelector('#btnBack')!.addEventListener('click', opts.onBack);
  }

  render();
}
