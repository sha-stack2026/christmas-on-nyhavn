/**
 * Mobile-First Jackbox Player Controller (#join=ROOM&k=KEY)
 * Players open this link on their phone or second browser tab, pick their name,
 * and type answers directly into the live synced 15-second ambush verifier!
 */
import { RoomSync } from './sync.js';
import { PLAYERS } from './data/questions.js';

export function bootController({ code, key }) {
  document.body.classList.add('controller-mode');
  const root = document.getElementById('app');

  const storedName = sessionStorage.getItem(`jh2-name-${code}`) || '';
  let myName = PLAYERS.includes(storedName) ? storedName : '';
  let syncStatus = 'connecting';
  let publicState = null;
  let lastSubmittedQKey = '';
  let lastSubmittedText = '';
  let countdownRaf = 0;

  const sync = new RoomSync({
    code,
    key,
    role: 'player',
    onStatus: (st) => {
      syncStatus = st;
      updateStatusBadge();
    },
    onMessage: (msg) => {
      if (msg.type === 'state' && msg.state) {
        publicState = msg.state;
        render();
      }
    },
  });

  sync.connect().then(() => {
    if (myName) sync.send({ type: 'join', player: myName });
    else sync.send({ type: 'hello' });
  });

  function updateStatusBadge() {
    const dot = document.getElementById('ctrlStatus');
    if (!dot) return;
    dot.textContent = syncStatus === 'live' ? `● Live · ${code}` : syncStatus === 'connecting' ? 'Connecting…' : 'Reconnecting…';
    dot.className = `ctrl-status ${syncStatus}`;
  }

  function render() {
    cancelAnimationFrame(countdownRaf);

    if (!myName) {
      const taken = new Set(publicState?.joined || []);
      const roster = publicState?.players || PLAYERS;
      root.innerHTML = `
        <div class="ctrl-shell">
          <div class="ctrl-top">
            <span class="eyebrow">CHRISTMAS ON NYHAVN</span>
            <span id="ctrlStatus" class="ctrl-status ${syncStatus}">${syncStatus === 'live' ? `● Live · ${code}` : 'Connecting…'}</span>
          </div>
          <div class="ctrl-card">
            <h1>Who’s boarding?</h1>
            <p class="ctrl-sub">Tap your name to connect to Susanne’s screen.</p>
            <div class="name-grid">
              ${roster.map((n) => `
                <button class="name-pick ${taken.has(n) ? 'joined' : ''}" data-pick-name="${n}">
                  <span class="name-pick-title">${n}</span>
                  <span class="name-pick-meta">${taken.has(n) ? 'Rejoin ✓' : 'Tap to join'}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      root.querySelectorAll('[data-pick-name]').forEach((btn) => {
        btn.onclick = () => {
          myName = btn.dataset.pickName;
          sessionStorage.setItem(`jh2-name-${code}`, myName);
          sync.send({ type: 'join', player: myName });
          render();
        };
      });
      return;
    }

    const st = publicState || { chapter: 'nyhavn', players: PLAYERS, joined: [myName] };
    const ambush = st.ambush;
    const isMyTurn = ambush && ambush.target === myName;
    const qKey = ambush ? `${ambush.round}-${ambush.qId}-${ambush.startedAt}` : '';
    const alreadySent = qKey && lastSubmittedQKey === qKey;

    let bodyHtml = '';

    // 1. MY ACTIVE 15-SECOND AMBUSH!
    if (isMyTurn && ambush.phase === 'ready') {
      bodyHtml = `
        <div class="ctrl-card ctrl-alert-ready">
          <div class="eyebrow">INCOMING QUESTION FOR YOU!</div>
          <h1 class="ctrl-big-name">${myName}, GET READY!</h1>
          <div class="ctrl-ready-count">${ambush.readyCount || 3}</div>
          <p class="ctrl-sub">You’ll have <strong>15 seconds</strong> to type your answer as soon as the question appears.</p>
        </div>
      `;
    } else if (isMyTurn && ambush.phase === 'ask') {
      if (alreadySent) {
        bodyHtml = `
          <div class="ctrl-card ctrl-sent">
            <div class="eyebrow">ANSWER LOCKED IN</div>
            <h2>“${escapeHtml(lastSubmittedText)}”</h2>
            <p class="ctrl-sub">Verifying live on the big screen…</p>
          </div>
        `;
      } else {
        bodyHtml = `
          <div class="ctrl-card ctrl-alert-ask">
            <div class="ctrl-q-top">
              <span class="eyebrow">${escapeHtml(ambush.category || '15-SECOND AUDIT')}</span>
              <span class="ctrl-timer-num" id="ctrlTimerNum">15.0s</span>
            </div>
            <div class="ctrl-timer-track"><div class="ctrl-timer-bar" id="ctrlTimerBar"></div></div>
            <h2 class="ctrl-question-text">${escapeHtml(ambush.prompt)}</h2>
            <form id="ctrlAnswerForm" class="ctrl-answer-form" autocomplete="off">
              <input
                id="ctrlAnswerInput"
                type="text"
                inputmode="text"
                autocomplete="off"
                autocorrect="off"
                spellcheck="false"
                placeholder="Type your answer…"
                required
              />
              <button type="submit" class="btn btn-gold btn-lg ctrl-submit-btn">LOCK IN ANSWER ⚡</button>
            </form>
          </div>
        `;
      }
    } else if (ambush && ambush.phase === 'verdict' && ambush.verdict) {
      const v = ambush.verdict;
      const mine = ambush.target === myName;
      bodyHtml = `
        <div class="ctrl-card ${v.ok ? 'ctrl-verdict-ok' : 'ctrl-verdict-bad'}">
          <div class="eyebrow">${v.ok ? 'VERIFIED RIGHT ✓' : v.timeout ? 'TIME’S UP!' : 'WRONG ANSWER · POOF!'}</div>
          <h2>${escapeHtml(v.headline)}</h2>
          <p class="ctrl-sub">${escapeHtml(v.detail)}</p>
          ${mine ? '' : renderReactionBar()}
        </div>
      `;
    } else if (ambush && (ambush.phase === 'ready' || ambush.phase === 'ask')) {
      bodyHtml = `
        <div class="ctrl-card ctrl-spectate">
          <div class="eyebrow">HOLD YOUR BREATH!</div>
          <h2>${escapeHtml(ambush.target)} is on the 15-second clock!</h2>
          <p class="ctrl-sub">Watch Susanne’s screen and send live reactions below:</p>
          ${renderReactionBar(['😱', '🔥', '😂', '👏', '🙏'])}
        </div>
      `;
    } else if (st.chapter === 'chest' && !st.chestUnlocked) {
      bodyHtml = `
        <div class="ctrl-card">
          <div class="eyebrow">ACT 02 · ELF HOSTAGE STANDOFF</div>
          <h2>Heckle the Support Elves!</h2>
          <p class="ctrl-sub">Digits cracked: <strong>${st.cluesFoundCount || 0} of 4</strong>. Send a 4-digit code suggestion—or bribe the elves with gløgg below!</p>
          <form id="chestGuessForm" class="ctrl-answer-form">
            <input id="chestGuessInput" type="tel" maxlength="4" pattern="[0-9]{4}" placeholder="4-digit code…" required />
            <button type="submit" class="btn btn-gold">Send Code Suggestion</button>
          </form>
          ${renderReactionBar(['🍷', '🕯️', '👀', '😂', '😱'])}
        </div>
      `;
    } else if (st.chapter === 'almond' && !st.almondLifted) {
      const cups = st.cups || [];
      bodyHtml = `
        <div class="ctrl-card">
          <div class="eyebrow">ACT 04 · MANDELGAVE</div>
          <h2>Pick Your Teacup!</h2>
          <p class="ctrl-sub">One cup hides the Danish lucky almond. Tap a cup to claim or swap seats:</p>
          <div class="cup-pick-grid">
            ${cups.map((owner, idx) => `
              <button class="cup-pick-btn ${owner === myName ? 'mine' : ''}" data-pick-cup="${idx}">
                <span class="cup-icon">☕</span>
                <strong>Cup ${idx + 1}</strong>
                <small>${owner ? escapeHtml(owner) : 'Open'}</small>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const myGift = st.myGifts?.[myName];
      bodyHtml = `
        <div class="ctrl-card">
          <div class="eyebrow">ABOARD IN NYHAVN</div>
          <h2>You’re connected, ${escapeHtml(myName)}!</h2>
          ${myGift ? `<div class="ctrl-gift-pill"><span>Current gift</span><strong>${escapeHtml(myGift)}</strong></div>` : ''}
          <p class="ctrl-sub">Keep this tab open! Whenever a 15-second ambush hits your name, your answer box will light up right here automatically.</p>
          ${renderReactionBar(['🥂', '😂', '😱', '💎', '❄️', '🎄'])}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="ctrl-shell">
        <div class="ctrl-top">
          <span class="ctrl-who">🎄 ${escapeHtml(myName)}</span>
          <div class="ctrl-top-right">
            <span id="ctrlStatus" class="ctrl-status ${syncStatus}">${syncStatus === 'live' ? `● Live · ${code}` : 'Connecting…'}</span>
            <button class="ctrl-switch" id="switchNameBtn">Switch</button>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;

    document.getElementById('switchNameBtn')?.addEventListener('click', () => {
      myName = '';
      sessionStorage.removeItem(`jh2-name-${code}`);
      render();
    });

    // Wire reactions
    root.querySelectorAll('[data-react]').forEach((btn) => {
      btn.onclick = () => {
        sync.send({ type: 'react', player: myName, emoji: btn.dataset.react });
        btn.classList.add('popped');
        setTimeout(() => btn.classList.remove('popped'), 260);
      };
    });

    // Wire chest guess
    document.getElementById('chestGuessForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('chestGuessInput');
      const val = inp?.value.trim();
      if (!val) return;
      sync.send({ type: 'chestGuess', player: myName, code: val });
      inp.value = '';
      inp.placeholder = `Sent "${val}"!`;
    });

    // Wire almond cup pick
    root.querySelectorAll('[data-pick-cup]').forEach((btn) => {
      btn.onclick = () => {
        sync.send({ type: 'cup', player: myName, cupIndex: Number(btn.dataset.pickCup) });
      };
    });

    // Wire active answer input + live countdown bar
    const form = document.getElementById('ctrlAnswerForm');
    if (form && ambush) {
      const inp = document.getElementById('ctrlAnswerInput');
      setTimeout(() => inp?.focus(), 60);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = inp?.value.trim();
        if (!text) return;
        lastSubmittedQKey = qKey;
        lastSubmittedText = text;
        sync.send({
          type: 'answer',
          player: myName,
          qId: ambush.qId,
          round: ambush.round,
          text,
        });
        render();
      });

      const endsAt = ambush.endsAt || (Date.now() + 15000);
      const tick = () => {
        const rem = Math.max(0, endsAt - Date.now());
        const numEl = document.getElementById('ctrlTimerNum');
        const barEl = document.getElementById('ctrlTimerBar');
        if (numEl) {
          numEl.textContent = `${(rem / 1000).toFixed(1)}s`;
          numEl.classList.toggle('hot', rem <= 4000);
        }
        if (barEl) {
          barEl.style.width = `${Math.min(100, (rem / 15000) * 100)}%`;
          barEl.classList.toggle('hot', rem <= 4000);
        }
        if (rem > 0 && document.getElementById('ctrlTimerNum')) {
          countdownRaf = requestAnimationFrame(tick);
        }
      };
      tick();
    }
  }

  function renderReactionBar(emojis = ['🥂', '😂', '😱', '🔥', '💎']) {
    return `
      <div class="react-bar">
        ${emojis.map((em) => `<button type="button" class="react-btn" data-react="${em}">${em}</button>`).join('')}
      </div>
    `;
  }

  render();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
