import { Arena } from '../game/Arena.ts';
import { AIController } from '../game/AI.ts';
import { getCard } from '../cards.ts';
import { renderArena } from './render.ts';
import { ARENA_H, ARENA_W } from '../game/constants.ts';
import type { MatchResult, SaveData, Vec2 } from '../types.ts';

export interface BattleOptions {
  save: SaveData;
  enemyDeck: string[];
  enemyLevel: number;
  onFinish: (result: MatchResult) => void;
  onQuit: () => void;
}

export function mountBattle(root: HTMLElement, opts: BattleOptions) {
  root.innerHTML = `
    <div class="screen battle-screen">
      <div class="battle-top">
        <div class="crown-row" id="crownsEnemy"></div>
        <div class="timer" id="timer">3:00</div>
        <div class="crown-row" id="crownsPlayer"></div>
      </div>
      <div class="arena-wrap" id="arenaWrap">
        <canvas id="arenaCanvas"></canvas>
        <div class="deploy-ghost hidden" id="deployGhost"></div>
        <div class="overlay hidden" id="gameOverOverlay">
          <div class="overlay-card">
            <div class="overlay-title" id="overlayTitle">Sieg!</div>
            <div class="overlay-crowns" id="overlayCrowns"></div>
            <div class="overlay-gold" id="overlayGold"></div>
            <div class="overlay-actions">
              <button class="btn" id="btnMenu">Zum Menü</button>
            </div>
          </div>
        </div>
      </div>
      <div class="battle-bottom">
        <div class="elixir-row">
          <div class="elixir-bar"><div class="elixir-fill" id="elixirFill"></div><span class="elixir-num" id="elixirNum">5</span></div>
        </div>
        <div class="hand-row" id="handRow"></div>
      </div>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('#arenaCanvas')!;
  const arenaWrap = root.querySelector<HTMLElement>('#arenaWrap')!;
  const ctx = canvas.getContext('2d')!;
  const timerEl = root.querySelector<HTMLElement>('#timer')!;
  const crownsPlayerEl = root.querySelector<HTMLElement>('#crownsPlayer')!;
  const crownsEnemyEl = root.querySelector<HTMLElement>('#crownsEnemy')!;
  const elixirFill = root.querySelector<HTMLElement>('#elixirFill')!;
  const elixirNum = root.querySelector<HTMLElement>('#elixirNum')!;
  const handRow = root.querySelector<HTMLElement>('#handRow')!;
  const ghost = root.querySelector<HTMLElement>('#deployGhost')!;
  const overlay = root.querySelector<HTMLElement>('#gameOverOverlay')!;
  const overlayTitle = root.querySelector<HTMLElement>('#overlayTitle')!;
  const overlayCrowns = root.querySelector<HTMLElement>('#overlayCrowns')!;
  const overlayGold = root.querySelector<HTMLElement>('#overlayGold')!;
  const btnMenu = root.querySelector<HTMLButtonElement>('#btnMenu')!;

  function setupCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = ARENA_W * dpr;
    canvas.height = ARENA_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupCanvas();

  const arena = new Arena(opts.save.deck, opts.save.cardLevels, opts.enemyDeck, opts.enemyLevel);
  const ai = new AIController();

  let dragCardId: string | null = null;
  let dragPos: Vec2 | null = null;
  let dragValid = false;
  let finished = false;

  function arenaCoordsFromClient(clientX: number, clientY: number): Vec2 {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * ARENA_W;
    const y = ((clientY - rect.top) / rect.height) * ARENA_H;
    return { x, y };
  }

  let lastHandKey = '';

  function renderHand() {
    const hand = arena.getHand('player');
    const key = hand.join(',') + '|' + Math.floor(arena.elixir.player) + '|' + dragCardId;
    if (key === lastHandKey) return;
    lastHandKey = key;
    handRow.innerHTML = '';
    hand.forEach((cardId) => {
      const card = getCard(cardId);
      const affordable = arena.elixir.player >= card.cost;
      const level = opts.save.cardLevels[cardId] ?? 1;
      const div = document.createElement('div');
      div.className = 'hand-card' + (affordable ? '' : ' disabled') + (dragCardId === cardId ? ' selected' : '');
      div.draggable = false;
      div.innerHTML = `
        <div class="hc-icon">${card.icon}</div>
        <div class="hc-cost">${card.cost}</div>
        <div class="hc-level">Lv${level}</div>
      `;
      div.addEventListener('dragstart', (ev) => ev.preventDefault());
      div.addEventListener('pointerdown', (ev) => { ev.preventDefault(); startDrag(cardId, ev); });
      handRow.appendChild(div);
    });
  }

  function startDrag(cardId: string, ev: PointerEvent) {
    if (finished) return;
    if (arena.elixir.player < getCard(cardId).cost) return;
    dragCardId = cardId;
    ghost.textContent = getCard(cardId).icon;
    ghost.classList.remove('hidden');
    renderHand();
    updateDrag(ev.clientX, ev.clientY);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
  }

  function onDragMove(ev: PointerEvent) {
    updateDrag(ev.clientX, ev.clientY);
  }

  function updateDrag(clientX: number, clientY: number) {
    if (!dragCardId) return;
    const wrapRect = arenaWrap.getBoundingClientRect();
    ghost.style.left = `${clientX - wrapRect.left}px`;
    ghost.style.top = `${clientY - wrapRect.top}px`;
    dragPos = arenaCoordsFromClient(clientX, clientY);
    const card = getCard(dragCardId);
    dragValid = card.kind === 'spell'
      ? dragPos.x >= 0 && dragPos.x <= ARENA_W && dragPos.y >= 0 && dragPos.y <= ARENA_H
      : arena.isValidDeployPos('player', dragPos);
    ghost.classList.toggle('invalid', !dragValid);
  }

  function onDragEnd(ev: PointerEvent) {
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    if (dragCardId && dragPos && dragValid) {
      arena.playCard('player', dragCardId, dragPos, getCard(dragCardId).kind === 'spell');
    }
    dragCardId = null;
    dragPos = null;
    ghost.classList.add('hidden');
    renderHand();
    void ev;
  }

  btnMenu.addEventListener('click', () => opts.onQuit());

  function formatTime(s: number): string {
    const t = Math.max(0, Math.ceil(s));
    const m = Math.floor(t / 60);
    const sec = t % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function crownIcons(count: number): string {
    return '👑'.repeat(count) + '<span class="crown-dim">' + '👑'.repeat(Math.max(0, 3 - count)) + '</span>';
  }

  let lastTs = performance.now();
  let raf = 0;

  function loop(ts: number) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!arena.gameOver) {
      arena.update(dt);
      ai.update(dt, arena);
    }

    const isSpellDrag = dragCardId ? getCard(dragCardId).kind === 'spell' : false;
    const highlight = dragCardId && !isSpellDrag
      ? { valid: dragValid, team: 'player' as const }
      : null;
    renderArena(ctx, arena, highlight);

    timerEl.textContent = formatTime(arena.timeLeft);
    crownsPlayerEl.innerHTML = crownIcons(arena.crowns.player);
    crownsEnemyEl.innerHTML = crownIcons(arena.crowns.enemy);
    const pct = (arena.elixir.player / 10) * 100;
    elixirFill.style.width = `${pct}%`;
    elixirNum.textContent = Math.floor(arena.elixir.player).toString();
    renderHand();

    if (arena.gameOver && !finished) {
      finished = true;
      showResult();
    }

    raf = requestAnimationFrame(loop);
  }

  function showResult() {
    const result = arena.result!;
    overlayTitle.textContent = result.outcome === 'win' ? 'Sieg!' : result.outcome === 'loss' ? 'Niederlage' : 'Unentschieden';
    overlayTitle.className = 'overlay-title ' + result.outcome;
    overlayCrowns.textContent = `${result.playerCrowns} : ${result.enemyCrowns} Kronen`;
    overlayGold.textContent = `+${result.goldEarned} 🪙 Gold`;
    overlay.classList.remove('hidden');
    opts.onFinish(result);
  }

  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
  };
}
