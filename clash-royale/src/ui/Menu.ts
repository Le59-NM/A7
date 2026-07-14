import type { SaveData } from '../types.ts';
import { openChest } from '../storage.ts';

export interface MenuOptions {
  save: SaveData;
  onSaveChange: (save: SaveData) => void;
  onPlay: () => void;
  onDeck: () => void;
  onCollection: () => void;
}

export function mountMenu(root: HTMLElement, opts: MenuOptions) {
  let save = opts.save;

  function render() {
    root.innerHTML = `
      <div class="screen menu-screen">
        <div class="menu-header">
          <div class="menu-title">👑 ROYALE CLONE</div>
          <div class="gold-badge">🪙 <span>${save.gold}</span></div>
        </div>
        <div class="menu-stats">Siege: ${save.wins} · Niederlagen: ${save.losses}</div>

        <button class="btn btn-primary btn-lg" id="btnPlay">⚔️ Kampf starten</button>
        <div class="menu-row">
          <button class="btn" id="btnDeck">🗂️ Deck</button>
          <button class="btn" id="btnCollection">📚 Sammlung</button>
        </div>

        <div class="chest-section">
          <div class="chest-title">Truhen</div>
          <div class="chest-list" id="chestList"></div>
        </div>
      </div>
    `;

    const chestList = root.querySelector<HTMLElement>('#chestList')!;
    if (!save.chests.length) {
      chestList.innerHTML = '<div class="chest-empty">Noch keine Truhen — spiel ein Match!</div>';
    } else {
      save.chests.forEach((chest) => {
        const div = document.createElement('div');
        div.className = 'chest-card';
        div.innerHTML = `<div class="chest-icon">📦</div><div class="chest-gold">+${chest.gold} 🪙</div><button class="btn btn-sm">Öffnen</button>`;
        div.querySelector('button')!.addEventListener('click', () => {
          save = openChest(save, chest.id);
          opts.onSaveChange(save);
          render();
        });
        chestList.appendChild(div);
      });
    }

    root.querySelector('#btnPlay')!.addEventListener('click', opts.onPlay);
    root.querySelector('#btnDeck')!.addEventListener('click', opts.onDeck);
    root.querySelector('#btnCollection')!.addEventListener('click', opts.onCollection);
  }

  render();
}
