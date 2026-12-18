/**
 * Act 2: The Emotional Julehygge Support Elves — Cabin Hostage Standoff
 * Four deadpan-unhinged Danish nisser have padlocked the White Elephant Gift Vault.
 * Outsmart all four to crack the 4-digit brass combination: 3 - 7 - 4 - 6.
 */
import { playSfx } from './audio.js';

export const CHEST_CODE = '3746';

export const CHEST_CLUES = [
  {
    id: 'bjorn',
    slot: 1,
    name: 'Bjørn',
    role: 'Chief Hygge Compliance Officer',
    portrait: './assets/elves/bjorn.jpg?v=3',
    hook: '“I lit 17 soy candles and I am STILL vibrating with rage.”',
    monologue: '“Nobody touches a single luxury gift until you survive basic Scandinavian logic. Three crates sit below deck—one holds Digit One, and EXACTLY ONE of our sworn statements is true. I am calm. I AM CALM.”',
    digit: '3',
    roast: '“Wrong. Take three deep Nordic breaths and test each crate against all three statements.”',
    surrender: '“Fine. Crate 3. Digit ONE is 3. I am booking a silent retreat in Jutland immediately.”',
  },
  {
    id: 'sille',
    slot: 2,
    name: 'Sille',
    role: 'VP of Unsolicited Advice & Gløgg',
    portrait: './assets/elves/sille.jpg?v=2',
    hook: '“Don’t make me donate your Rolex to my pilates instructor.”',
    monologue: '“Darling, someone left powdered sugar all over the brass vault dial while stealing the Captain’s last æbleskive. Eliminate the innocent fools—the guilty suspect’s badge number is Digit Two.”',
    digit: '7',
    roast: '“Honey, no. Check the scarf, the hat color, AND the teacup. Try again before I cancel brunch.”',
    surrender: '“Ugh, fine—Suspect #7! Digit TWO is 7. Honestly, I respect a thief who pairs cashmere with Royal Copenhagen.”',
  },
  {
    id: 'torben',
    slot: 3,
    name: 'Torben',
    role: 'Senior Maritime Conspiracy Theorist',
    portrait: './assets/elves/torben.jpg?v=3',
    hook: '“The Nyhavn seagulls aren’t birds—they’re Tax Authority drones!”',
    monologue: '“Wake up! I scrambled Digit Three inside our military-grade harbor transmission table. Decode the final word GOLD before this boat crosses into Swedish waters!”',
    digit: '4',
    roast: '“NEGATIVE! Stop overthinking the seagulls and count what’s actually right in front of your eyes!”',
    surrender: '“HOW DID YOU BREAK MY UNBREAKABLE CIPHER?! Fine—Digit THREE is 4. I’m shredding my corkboard.”',
  },
  {
    id: 'freja',
    slot: 4,
    name: 'Freja',
    role: 'Director of Aggressive Cozy',
    portrait: './assets/elves/freja.jpg?v=2',
    hook: '“Miss this and I play humpback whale sounds for the rest of the hour.”',
    monologue: '“Every civilized Dane knows real Christmas is Christmas Eve (December 24th)—and do NOT ask me why Americans wait until the 25th or I will cry dramatically. Subtract today (December 18th) from Danish Christmas Eve to claim Digit Four!”',
    digit: '6',
    roast: '“Tragic. Literally insulting to Denmark. Count from December 18 to December 24 again!”',
    surrender: '“BRAVO! Digit FOUR is 6! Glædelig Jul—now crack that brass chest before Bjørn cries into the gløgg!”',
  },
];

export function renderChestScene(container, state, callbacks) {
  const { foundClues, chestUnlocked, phoneGuesses } = state;
  const solvedCount = foundClues.size;

  const guessBanner = phoneGuesses.length
    ? `<span class="phone-guess-inline">📱 ${escapeHtml(phoneGuesses[phoneGuesses.length - 1].player)} tried <code>${escapeHtml(phoneGuesses[phoneGuesses.length - 1].code)}</code></span>`
    : '';

  container.innerHTML = `
    <section class="tribunal-stage">
      <header class="tribunal-header glass">
        <div class="eyebrow">ACT 02  ·  CABIN HOSTAGE STANDOFF</div>
        <h2>The Emotional Julehygge Support Elves</h2>
        <p>${chestUnlocked
          ? 'All four elves have dramatically surrendered! The brass chest is wide open and the White Elephant Vault awaits.'
          : 'Four unhinged Danish <em>nisser</em> have padlocked the White Elephant Gift Vault. Interrogate each elf to squeeze out their secret vault digit.'}</p>
      </header>

      <div class="elf-grid">
        ${CHEST_CLUES.map((elf) => {
          const solved = foundClues.has(elf.id);
          return `
            <article class="elf-card glass ${solved ? 'solved' : ''}" data-elf-id="${elf.id}">
              <div class="elf-portrait-wrap">
                <img src="${elf.portrait}" alt="${elf.name} — ${elf.role}" />
                <span class="elf-digit-badge ${solved ? 'cracked' : ''}">
                  ${solved ? `DIGIT 0${elf.slot} · ${elf.digit} ✓` : `DIGIT 0${elf.slot} · ?`}
                </span>
              </div>
              <div class="elf-body">
                <div class="elf-role">${elf.role}</div>
                <h3>${elf.name}</h3>
                <p class="elf-hook">${elf.hook}</p>
                <span class="elf-cta">${solved ? 'Cracked · View Again' : 'Interrogate Elf →'}</span>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <footer class="tribunal-footer glass">
        <div class="vault-code-preview">
          <span class="eyebrow" style="margin:0">BRASS LOCK</span>
          <div class="mini-tumblers">
            ${CHEST_CLUES.map((elf) => `
              <span class="mini-tumbler ${foundClues.has(elf.id) ? 'cracked' : ''}">${foundClues.has(elf.id) ? elf.digit : '?'}</span>
            `).join('')}
          </div>
          ${guessBanner}
        </div>
        <div class="tribunal-actions">
          ${chestUnlocked
            ? `<button class="btn btn-gold btn-lg" data-action="enterVault">Enter White Elephant Vault →</button>`
            : `<button class="btn btn-gold btn-lg" data-chest-open="1">🔒 Dial Brass Lock (${solvedCount}/4 cracked)</button>`}
        </div>
      </footer>
    </section>
  `;

  container.querySelectorAll('[data-elf-id]').forEach((card) => {
    card.onclick = () => {
      playSfx('click');
      const elf = CHEST_CLUES.find((e) => e.id === card.dataset.elfId);
      if (elf) openElfModal(elf, state, callbacks);
    };
  });

  container.querySelectorAll('[data-chest-open]').forEach((btn) => {
    btn.onclick = () => {
      playSfx('dial');
      openLockModal(state, callbacks);
    };
  });

  const enterBtn = container.querySelector('[data-action="enterVault"]');
  if (enterBtn) enterBtn.onclick = () => callbacks.onEnterVault();
}

function openElfModal(elf, state, callbacks) {
  let solved = state.foundClues.has(elf.id);
  let feedback = solved ? { ok: true, text: elf.surrender } : null;

  const renderChallenge = () => {
    if (elf.id === 'bjorn') {
      return `
        <div class="elf-puzzle-box">
          <div class="puzzle-label">SWORN STATEMENTS — EXACTLY ONE IS TRUE</div>
          <ul class="sworn-list">
            <li><strong>Bjørn:</strong> “It is <em>NOT</em> in Crate 1.”</li>
            <li><strong>Sille:</strong> “It <em>IS</em> in Crate 1.”</li>
            <li><strong>Torben:</strong> “It is <em>NOT</em> in Crate 3.”</li>
          </ul>
          <div class="choice-row">
            <button class="choice-btn" data-elf-answer="1">Crate 1</button>
            <button class="choice-btn" data-elf-answer="2">Crate 2</button>
            <button class="choice-btn" data-elf-answer="3">Crate 3</button>
          </div>
        </div>
      `;
    }
    if (elf.id === 'sille') {
      return `
        <div class="elf-puzzle-box">
          <div class="puzzle-label">POWDERED-SUGAR EVIDENCE</div>
          <div class="evidence-pills">
            <span>✓ Wearing a scarf</span>
            <span>✕ NOT a red hat</span>
            <span>✓ Holding a teacup</span>
          </div>
          <div class="suspect-grid">
            <button class="suspect-btn" data-elf-answer="2">
              <b>#2 · Entitled Seagull</b>
              <small>No scarf · No hat · Croissant</small>
            </button>
            <button class="suspect-btn" data-elf-answer="5">
              <b>#5 · Wired Pastry Chef</b>
              <small>Wool scarf · Red hat · Whisk</small>
            </button>
            <button class="suspect-btn" data-elf-answer="7">
              <b>#7 · Polite Chimney Sweep</b>
              <small>Cashmere scarf · Green cap · Teacup</small>
            </button>
            <button class="suspect-btn" data-elf-answer="9">
              <b>#9 · Lost Influencer</b>
              <small>Plaid scarf · Red beanie · Ring light</small>
            </button>
          </div>
        </div>
      `;
    }
    if (elf.id === 'torben') {
      return `
        <div class="elf-puzzle-box">
          <div class="puzzle-label">INTERCEPTED NYHAVN CIPHER TABLE</div>
          <div class="cipher-table">
            <div><code>FERRY</code><span>→ 5</span></div>
            <div><code>COPENHAGEN</code><span>→ 10</span></div>
            <div><code>GLØGG</code><span>→ 5</span></div>
            <div><code>JUL</code><span>→ 3</span></div>
            <div class="cipher-target"><code>GOLD</code><span>→ ?</span></div>
          </div>
          <div class="choice-row">
            <button class="choice-btn" data-elf-answer="2">2</button>
            <button class="choice-btn" data-elf-answer="4">4</button>
            <button class="choice-btn" data-elf-answer="6">6</button>
            <button class="choice-btn" data-elf-answer="8">8</button>
          </div>
        </div>
      `;
    }
    return `
      <div class="elf-puzzle-box">
        <div class="puzzle-label">DANISH JULEAFTEN TRIBUNAL</div>
        <div class="juleaften-equation">
          <span>DEC 24 <em>(Juleaften)</em></span>
          <b>−</b>
          <span>DEC 18 <em>(Tonight)</em></span>
          <b>=</b>
          <span class="eq-q">?</span>
        </div>
        <div class="choice-row">
          <button class="choice-btn" data-elf-answer="5">5</button>
          <button class="choice-btn" data-elf-answer="6">6</button>
          <button class="choice-btn" data-elf-answer="7">7</button>
          <button class="choice-btn" data-elf-answer="12">12</button>
        </div>
      </div>
    `;
  };

  const paint = () => {
    callbacks.openModal(`
      <div class="modal-card elf-modal">
        <div class="elf-modal-grid">
          <div class="elf-modal-left">
            <img src="${elf.portrait}" alt="${elf.name}" class="elf-modal-portrait" />
            <div class="eyebrow">DIGIT 0${elf.slot}  ·  ${elf.role}</div>
            <h2>${elf.name}</h2>
            <p class="elf-monologue">${elf.monologue}</p>
          </div>

          <div class="elf-modal-right">
            ${renderChallenge()}
            ${feedback ? `
              <div class="elf-feedback ${feedback.ok ? 'ok' : 'bad'}">
                <strong>${feedback.ok ? `✓ DIGIT 0${elf.slot} CRACKED: ${elf.digit}` : '✕ ELF REJECTED THAT!'}</strong>
                <p>${feedback.text}</p>
              </div>
            ` : ''}
            <div class="modal-actions" style="margin-top:16px">
              <button class="btn ${solved ? 'btn-gold' : 'btn-minor'}" data-close-modal="1">
                ${solved ? 'Take Digit Back to Chest →' : 'Back to Cabin'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `);

    document.querySelectorAll('[data-elf-answer]').forEach((btn) => {
      btn.onclick = () => {
        const pick = btn.dataset.elfAnswer;
        if (pick === elf.digit) {
          solved = true;
          feedback = { ok: true, text: elf.surrender };
          playSfx('verified');
          callbacks.onInspectClue(elf.id);
          paint();
        } else {
          feedback = { ok: false, text: elf.roast };
          playSfx('stamp');
          paint();
        }
      };
    });
  };

  paint();
}

export function openLockModal(state, callbacks) {
  // Pre-fill any digits the crew already cracked from the elves for zero tedium, or let them dial!
  const digits = CHEST_CLUES.map((e) => (state.foundClues.has(e.id) ? Number(e.digit) : 0));
  let errorMsg = '';

  const renderDialHtml = () => `
    <div class="modal-card lock-modal">
      <div class="eyebrow">CAPTAIN'S COMBINATION LOCK</div>
      <h2>Crack the Brass Vault Chest</h2>
      <p class="modal-sub">Dial the 4 digits surrendered by Bjørn, Sille, Torben, and Freja.</p>
      <div class="brass-dials">
        ${digits.map((d, i) => `
          <div class="dial-col">
            <button class="dial-step" data-dial-up="${i}" aria-label="Increase digit ${i + 1}">▲</button>
            <div class="dial-window">${d}</div>
            <button class="dial-step" data-dial-down="${i}" aria-label="Decrease digit ${i + 1}">▼</button>
            <span class="dial-tag">${CHEST_CLUES[i].name}</span>
          </div>
        `).join('')}
      </div>
      ${errorMsg ? `<div class="lock-error">${errorMsg}</div>` : '<div class="lock-hint">Tip: You can also type the 4 numbers directly on your keyboard.</div>'}
      <div class="modal-actions">
        <button class="btn btn-minor" data-close-modal="1">Back to Elves</button>
        <button class="btn btn-minor" id="lockHintBtn">Emergency Elf Hint</button>
        <button class="btn btn-gold" id="tryUnlockBtn">Pop the Brass Latch →</button>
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
      errorMsg = 'Bjørn (Crate 3) · Sille (Suspect #7) · Torben (GOLD = 4) · Freja (24 − 18 = 6).';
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
          <div class="eyebrow">3 · 7 · 4 · 6  —  THE ELVES SURRENDER!</div>
          <h2>The Brass Chest Bursts Open!</h2>
          <p>Bjørn is sobbing happily into his gløgg, Torben burned his conspiracy board, and inside rests the gleaming <strong>Master Brass Key to Deck B — The White Elephant Gift Vault</strong>!</p>
          <div class="modal-actions" style="justify-content:center">
            <button class="btn btn-gold btn-lg" id="descendVaultBtn">Descend to the White Elephant Vault →</button>
          </div>
        </div>
      `);
      document.getElementById('descendVaultBtn')?.addEventListener('click', () => {
        callbacks.closeModal();
        callbacks.onEnterVault();
      });
    } else {
      playSfx('stamp');
      errorMsg = `“${entered}” didn’t budge! Bjørn looks smugly disappointed—check the elves’ digits!`;
      paint();
    }
  };

  paint();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
