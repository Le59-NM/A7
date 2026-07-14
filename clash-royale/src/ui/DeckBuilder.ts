import { CARD_DEFS, getCard } from '../cards.ts';
import { setDeck } from '../storage.ts';
import type { SaveData } from '../types.ts';

export interface DeckBuilderOptions {
  save: SaveData;
  onSaveChange: (save: SaveData) => void;
  onBack: () => void;
}

export function mountDeckBuilder(root: HTMLElement, opts: DeckBuilderOptions) {
  let save = opts.save;
  let deckArr = [...save.deck];

  function avgElixir(): string {
    if (!deckArr.length) return '0.0';
    const sum = deckArr.reduce((s, id) => s + getCard(id).cost, 0);
    return (sum / deckArr.length).toFixed(1);
  }

  function render() {
    root.innerHTML = `
      <div class="screen deck-screen">
        <div class="sub-header">
          <button class="btn btn-sm" id="btnBack">← Zurück</button>
          <div class="sub-title">Deck bauen</div>
          <div class="avg-elixir">⌀ ${avgElixir()}</div>
        </div>
        <div class="deck-slots" id="deckSlots"></div>
        <div class="collection-hint">Tippe auf eine Karte, um sie im Deck zu ersetzen (8 Karten nötig).</div>
        <div class="card-grid" id="cardGrid"></div>
        <button class="btn btn-primary btn-lg" id="btnSave" ${deckArr.length === 8 ? '' : 'disabled'}>Deck speichern</button>
      </div>
    `;

    const deckSlots = root.querySelector<HTMLElement>('#deckSlots')!;
    for (let i = 0; i < 8; i++) {
      const cardId = deckArr[i];
      const slot = document.createElement('div');
      slot.className = 'deck-slot' + (cardId ? '' : ' empty');
      if (cardId) {
        const card = getCard(cardId);
        const level = save.cardLevels[cardId] ?? 1;
        slot.innerHTML = `<div class="dc-icon">${card.icon}</div><div class="dc-cost">${card.cost}</div><div class="dc-level">Lv${level}</div>`;
        slot.addEventListener('click', () => {
          deckArr = deckArr.filter((id) => id !== cardId);
          render();
        });
      } else {
        slot.innerHTML = `<div class="dc-icon">+</div>`;
      }
      deckSlots.appendChild(slot);
    }

    const cardGrid = root.querySelector<HTMLElement>('#cardGrid')!;
    CARD_DEFS.forEach((card) => {
      const inDeck = deckArr.includes(card.id);
      const level = save.cardLevels[card.id] ?? 1;
      const div = document.createElement('div');
      div.className = 'collection-card' + (inDeck ? ' in-deck' : '');
      div.innerHTML = `
        <div class="cc-icon">${card.icon}</div>
        <div class="cc-name">${card.name}</div>
        <div class="cc-cost">${card.cost} 💧</div>
        <div class="cc-level">Lv${level}</div>
      `;
      div.addEventListener('click', () => {
        if (inDeck) {
          deckArr = deckArr.filter((id) => id !== card.id);
        } else if (deckArr.length < 8) {
          deckArr = [...deckArr, card.id];
        } else {
          div.classList.add('shake');
          setTimeout(() => div.classList.remove('shake'), 300);
          return;
        }
        render();
      });
      cardGrid.appendChild(div);
    });

    root.querySelector('#btnBack')!.addEventListener('click', opts.onBack);
    root.querySelector('#btnSave')!.addEventListener('click', () => {
      if (deckArr.length !== 8) return;
      save = setDeck(save, deckArr);
      opts.onSaveChange(save);
      opts.onBack();
    });
  }

  render();
}
