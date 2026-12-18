/**
 * Act 2: The Captain's Christmas Chest — Cozy 4-Clue Nyhavn Escape Room
 * Code: 3 - 7 - 4 - 6
 *   1. Snowy Nyhavn Postcard: count ONLY the golden-yellow Danish townhouses -> 3
 *   2. Nyhavn Bageri Pastry Basket: 12 æbleskiver - 2 Captain - 1 seagull - 2 galley -> 7
 *   3. Interactive Brass Compass: N -> +90° CW -> +180° -> +90° CW = North (numeral 4) -> 4
 *   4. Danish Advent Candle (Kalenderlys): Dec 24 (Juleaften) - Dec 18 -> 6
 */
import { playSfx } from './audio.js';

export const CHEST_CODE = '3746';

export const CHEST_CLUES = [
  { id: 'postcard', slot: 1, title: 'Nyhavn Postcard', x: 24, y: 88, label: 'Postcard', digit: '3' },
  { id: 'pastries', slot: 2, title: 'Danish Pastry Basket', x: 71, y: 69, label: 'Pastries', digit: '7' },
  { id: 'compass', slot: 3, title: 'Brass Ship’s Compass', x: 34, y: 82, label: 'Compass', digit: '4' },
  { id: 'candle', slot: 4, title: 'Advent Candle', x: 81, y: 61, label: 'Advent Candle', digit: '6' },
];

export function renderChestScene(container, state, callbacks) {
  const { foundClues, chestUnlocked, phoneGuesses } = state;
  const foundCount = foundClues.size;

  const hotspots = CHEST_CLUES.map((c) => {
    const seen = foundClues.has(c.id);
    return `
      <button class="hotspot ${seen ? 'seen' : ''}" style="left:${c.x}%;top:${c.y}%" data-chest-clue="${c.id}">
        <span class="hotspot-dot">${seen ? '✓' : c.slot}</span>
        <span class="hotspot-label">${c.label}</span>
      </button>
    `;
  }).join('');

  const chestHotspot = `
    <button class="hotspot hotspot-chest ${chestUnlocked ? 'unlocked' : ''}" style="left:50%;top:62%" data-chest-open="1">
      <span class="hotspot-dot">${chestUnlocked ? '🔓' : '🔒'}</span>
      <span class="hotspot-label">${chestUnlocked ? 'Chest Unlocked!' : 'Unlock Brass Chest'}</span>
    </button>
  `;

  const guessBanner = phoneGuesses.length
    ? `<div class="phone-guess-pill">📱 Phone suggestion: <strong>${escapeHtml(phoneGuesses[phoneGuesses.length - 1].player)}</strong> tried <code>${escapeHtml(phoneGuesses[phoneGuesses.length - 1].code)}</code></div>`
    : '';

  container.innerHTML = `
    <div class="chest-stage">
      <div class="hotspot-layer">
        ${hotspots}
        ${chestHotspot}
      </div>

      <div class="clue-hud glass">
        <div class="eyebrow">ACT 02 · COZY SLEUTHING</div>
        <h3>The Captain’s Christmas Chest</h3>
        <p>${chestUnlocked
          ? 'The brass lock popped right open! The Master Key to the White Elephant Gift Vault is yours.'
          : 'Inspect the four cozy clues on the cabin table together to crack the 4-digit brass combination.'}</p>
        <div class="clue-checklist">
          ${CHEST_CLUES.map((c) => `
            <button class="clue-chip ${foundClues.has(c.id) ? 'found' : ''}" data-chest-clue="${c.id}">
              <span>${foundClues.has(c.id) ? '✓' : c.slot}</span>
              ${c.label}
            </button>
          `).join('')}
        </div>
        ${guessBanner}
        <div class="clue-hud-actions">
          ${chestUnlocked
            ? `<button class="btn btn-gold" data-action="enterVault">Unlock White Elephant Vault →</button>`
            : `<button class="btn btn-gold" data-chest-open="1">Try Combination Lock (${foundCount}/4 clues)</button>`}
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-chest-clue]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.chestClue;
      playSfx('click');
      callbacks.onInspectClue(id);
      openClueModal(id, callbacks);
    };
  });

  container.querySelectorAll('[data-chest-open]').forEach((btn) => {
    btn.onclick = () => {
      playSfx('dial');
      if (state.chestUnlocked) {
        callbacks.onEnterVault();
      } else {
        openLockModal(state, callbacks);
      }
    };
  });

  const enterBtn = container.querySelector('[data-action="enterVault"]');
  if (enterBtn) enterBtn.onclick = () => callbacks.onEnterVault();
}

function openClueModal(clueId, callbacks) {
  let title = '';
  let eyebrow = '';
  let visual = '';
  let caption = '';

  if (clueId === 'postcard') {
    eyebrow = 'CLUE 01  ·  FIRST DIGIT';
    title = 'Postcard from Nyhavn Quay';
    visual = `
      <div class="clue-artifact postcard-art">
        <svg viewBox="0 0 640 240" class="nyhavn-svg" role="img" aria-label="Six snowy Nyhavn townhouses along the canal">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f253c"/><stop offset="100%" stop-color="#21466b"/>
            </linearGradient>
            <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0b1e30"/><stop offset="100%" stop-color="#07131f"/>
            </linearGradient>
          </defs>
          <rect width="640" height="190" fill="url(#sky)"/>
          <rect y="186" width="640" height="54" fill="url(#water)"/>
          <!-- House 1: Golden Yellow (#1) -->
          <polygon points="34,76 80,38 126,76" fill="#2c3e50"/>
          <rect x="34" y="76" width="92" height="110" fill="#e5b13a"/>
          <polyline points="34,76 80,38 126,76" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- House 2: Terracotta Red -->
          <polygon points="130,66 178,28 226,66" fill="#2a2d36"/>
          <rect x="130" y="66" width="96" height="120" fill="#a83b2e"/>
          <polyline points="130,66 178,28 226,66" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- House 3: Golden Yellow (#2) -->
          <polygon points="230,82 276,44 322,82" fill="#2c3e50"/>
          <rect x="230" y="82" width="92" height="104" fill="#eab842"/>
          <polyline points="230,82 276,44 322,82" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- House 4: Copenhagen Blue -->
          <polygon points="326,62 374,24 422,62" fill="#243140"/>
          <rect x="326" y="62" width="96" height="124" fill="#3b6b8c"/>
          <polyline points="326,62 374,24 422,62" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- House 5: Slate Charcoal -->
          <polygon points="426,78 472,42 518,78" fill="#1e242c"/>
          <rect x="426" y="78" width="92" height="108" fill="#4e5964"/>
          <polyline points="426,78 472,42 518,78" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- House 6: Golden Yellow (#3) -->
          <polygon points="522,70 568,34 614,70" fill="#2c3e50"/>
          <rect x="522" y="70" width="92" height="116" fill="#e5b13a"/>
          <polyline points="522,70 568,34 614,70" fill="none" stroke="#f5f8fc" stroke-width="6"/>
          <!-- Warm glowing windows on all 6 houses -->
          ${[50,86,146,184,246,282,342,380,442,478,538,574].map((wx) => `
            <rect x="${wx}" y="96" width="22" height="28" rx="2" fill="#ffe194"/>
            <rect x="${wx}" y="138" width="22" height="28" rx="2" fill="#ffd473"/>
          `).join('')}
          <!-- Snow quay line -->
          <rect x="0" y="182" width="640" height="8" fill="#e8f1f8"/>
        </svg>
      </div>
    `;
    caption = `<em>“For the first dial, look closely along Nyhavn quay: count <strong>ONLY the warm golden-yellow houses</strong> glowing beside the canal.”</em>`;
  } else if (clueId === 'pastries') {
    eyebrow = 'CLUE 02  ·  SECOND DIGIT';
    title = 'Nyhavn Bageri Receipt';
    visual = `
      <div class="clue-artifact paper-receipt">
        <div class="receipt-head">NYHAVN BAGERI · COPENHAGEN</div>
        <div class="receipt-item"><span>1 Dozen Warm Æbleskiver</span><strong>12</strong></div>
        <hr/>
        <p class="receipt-handwriting">
          “Picked up a dozen fresh æbleskiver for the four of us!<br/>
          The Captain snuck <strong>2</strong> on the pier,<br/>
          a very bold Copenhagen seagull stole <strong>1</strong>,<br/>
          and I hid <strong>2</strong> in the galley for tomorrow.<br/>
          <strong>How many are left in the basket right now?</strong>”
        </p>
      </div>
    `;
    caption = 'The leftover count on the plate is the <strong>second digit</strong> of the brass lock.';
  } else if (clueId === 'compass') {
    eyebrow = 'CLUE 03  ·  THIRD DIGIT';
    title = 'The Captain’s Brass Compass';
    visual = `
      <div class="clue-artifact compass-box">
        <div class="compass-dial" id="compassDial" data-angle="0">
          <div class="compass-ring">
            <span class="c-dir c-n">N <b>4</b></span>
            <span class="c-dir c-e">E <b>9</b></span>
            <span class="c-dir c-s">S <b>2</b></span>
            <span class="c-dir c-w">W <b>8</b></span>
            <div class="compass-needle" id="compassNeedle"></div>
            <div class="compass-hub"></div>
          </div>
        </div>
        <div class="compass-controls">
          <button class="btn btn-minor" id="turn90">Turn 90° Clockwise ↻</button>
          <button class="btn btn-minor" id="turn180">Turn 180° Around ⇄</button>
          <button class="btn btn-minor" id="resetCompass">Reset to North</button>
        </div>
      </div>
    `;
    caption = `<em>“Start pointing <strong>North</strong>. Turn <strong>90° clockwise</strong>, then <strong>180° around</strong>, then <strong>90° clockwise</strong> one final time. Read the golden numeral under the red tip of the needle!”</em>`;
  } else if (clueId === 'candle') {
    eyebrow = 'CLUE 04  ·  FOURTH DIGIT';
    title = 'Danish Calendar Candle (Kalenderlys)';
    visual = `
      <div class="clue-artifact candle-card">
        <div class="candle-graphic">
          <div class="candle-flame"></div>
          <div class="candle-body">
            <div class="candle-mark current">DEC 18 ← TONIGHT</div>
            <div class="candle-mark">19</div>
            <div class="candle-mark">20</div>
            <div class="candle-mark">21</div>
            <div class="candle-mark">22</div>
            <div class="candle-mark">23</div>
            <div class="candle-mark eve">DEC 24 · JULEAFTEN ★</div>
          </div>
        </div>
        <div class="candle-note">
          <strong>A Danish Tradition</strong>
          <p>In Denmark, we light the <em>kalenderlys</em> every December evening as it burns toward Christmas Eve on <strong>December 24th</strong>.</p>
          <p>Tonight is <strong>December 18th</strong>. How many days remain until Christmas Eve?</p>
        </div>
      </div>
    `;
    caption = 'That number of days is the <strong>fourth and final digit</strong> of the brass lock.';
  }

  callbacks.openModal(`
    <div class="modal-card clue-modal">
      <div class="eyebrow">${eyebrow}</div>
      <h2>${title}</h2>
      ${visual}
      <p class="clue-caption">${caption}</p>
      <div class="modal-actions">
        <button class="btn btn-gold" data-close-modal="1">Got it — Back to Cabin</button>
      </div>
    </div>
  `);

  // Wire up interactive compass if present
  if (clueId === 'compass') {
    let angle = 0;
    const needle = document.getElementById('compassNeedle');
    const update = (delta, reset = false) => {
      playSfx('dial');
      angle = reset ? 0 : angle + delta;
      if (needle) needle.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    };
    document.getElementById('turn90')?.addEventListener('click', () => update(90));
    document.getElementById('turn180')?.addEventListener('click', () => update(180));
    document.getElementById('resetCompass')?.addEventListener('click', () => update(0, true));
  }
}

export function openLockModal(state, callbacks) {
  const digits = [0, 0, 0, 0];
  let errorMsg = '';

  const renderDialHtml = () => `
    <div class="modal-card lock-modal">
      <div class="eyebrow">CAPTAIN'S COMBINATION LOCK</div>
      <h2>Crack the Christmas Chest</h2>
      <p class="modal-sub">Dial the 4 clues in order: Postcard · Pastries · Compass · Calendar Candle.</p>
      <div class="brass-dials">
        ${digits.map((d, i) => `
          <div class="dial-col">
            <button class="dial-step" data-dial-up="${i}" aria-label="Increase digit ${i + 1}">▲</button>
            <div class="dial-window">${d}</div>
            <button class="dial-step" data-dial-down="${i}" aria-label="Decrease digit ${i + 1}">▼</button>
            <span class="dial-tag">0${i + 1}</span>
          </div>
        `).join('')}
      </div>
      ${errorMsg ? `<div class="lock-error">${errorMsg}</div>` : '<div class="lock-hint">Tip: You can also type the 4 numbers on your keyboard.</div>'}
      <div class="modal-actions">
        <button class="btn btn-minor" data-close-modal="1">Back to Clues</button>
        <button class="btn btn-minor" id="lockHintBtn">Gentle Hint</button>
        <button class="btn btn-gold" id="tryUnlockBtn">Try Brass Latch →</button>
      </div>
    </div>
  `;

  const paint = () => {
    callbacks.openModal(renderDialHtml());
    document.querySelectorAll('[data-dial-up]').forEach((b) => {
      b.onclick = () => {
        playSfx('dial');
        const idx = Number(b.dataset.dialUp);
        digits[idx] = (digits[idx] + 1) % 10;
        errorMsg = '';
        paint();
      };
    });
    document.querySelectorAll('[data-dial-down]').forEach((b) => {
      b.onclick = () => {
        playSfx('dial');
        const idx = Number(b.dataset.dialDown);
        digits[idx] = (digits[idx] + 9) % 10;
        errorMsg = '';
        paint();
      };
    });
    document.getElementById('lockHintBtn')?.addEventListener('click', () => {
      errorMsg = 'Yellow Nyhavn houses (3) · Æbleskiver left (7) · Compass pointing North (4) · Days to Dec 24 (6).';
      paint();
    });
    document.getElementById('tryUnlockBtn')?.addEventListener('click', tryCode);
  };

  let typedPos = 0;
  const onKey = (e) => {
    if (!document.getElementById('tryUnlockBtn')) {
      window.removeEventListener('keydown', onKey);
      return;
    }
    if (/^[0-9]$/.test(e.key)) {
      playSfx('dial');
      digits[typedPos % 4] = Number(e.key);
      typedPos++;
      errorMsg = '';
      paint();
    } else if (e.key === 'Enter') {
      tryCode();
    }
  };
  window.addEventListener('keydown', onKey);

  const tryCode = () => {
    const entered = digits.join('');
    if (entered === CHEST_CODE) {
      window.removeEventListener('keydown', onKey);
      playSfx('unlock');
      callbacks.onUnlockSuccess();
      callbacks.openModal(`
        <div class="modal-card unlock-celebration">
          <div class="key-badge">🗝️</div>
          <div class="eyebrow">3 · 7 · 4 · 6  —  UNLOCKED!</div>
          <h2>The Brass Chest Swings Open!</h2>
          <p>Inside, wrapped in red velvet, rests the gleaming <strong>Master Brass Key to Deck B — The White Elephant Gift Vault</strong>.</p>
          <div class="modal-actions">
            <button class="btn btn-gold btn-lg" id="descendVaultBtn">Enter the White Elephant Vault →</button>
          </div>
        </div>
      `);
      document.getElementById('descendVaultBtn')?.addEventListener('click', () => {
        callbacks.closeModal();
        callbacks.onEnterVault();
      });
    } else {
      playSfx('stamp');
      errorMsg = `“${entered}” didn’t budge the latch — double-check the four cabin clues!`;
      paint();
    }
  };

  paint();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
