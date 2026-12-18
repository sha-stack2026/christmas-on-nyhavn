/**
 * Julehygge Sync V2 — Christmas on Nyhavn
 * Complete Host Show State Machine + Jackbox Sync + 3D Floating Vault + 2-Round White Elephant
 */
import QRCode from 'qrcode';
import { PLAYERS, buildSessionDeck, verifyAnswer, UNIVERSAL_LOGIC, PERSONAL_QUESTIONS } from './data/questions.js';
import { ROUND1_GIFTS, INITIAL_BOX_IDS, CUSTOMS_TIER_NAMES, CUSTOMS_TRACKS } from './data/gifts.js';
import { RoomSync, generateRoomCredentials, buildJoinUrl } from './sync.js';
import { initBackdrop, setBackdrop } from './snow.js';
import { show3D, hide3D } from './models/stage3d.js';
import { renderChestScene } from './chest.js';
import { playSfx, setAmbientBed, setMusicEnabled, isMusicEnabled, nextTrack, currentTrackName, duckMusic, setMuted, isMuted } from './audio.js';
import { downloadPostcard } from './postcard.js';

const CHAPTERS = [
  { id: 'nyhavn', num: '01', label: 'Nyhavn' },
  { id: 'chest', num: '02', label: 'Support Elves' },
  { id: 'vault', num: '03', label: 'White Elephant' },
  { id: 'almond', num: '04', label: 'Almond' },
  { id: 'toast', num: '05', label: 'Toast' },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function bootHost() {
  const root = document.getElementById('app');

  // Persist room credentials across accidental refreshes in same session
  let creds;
  try {
    creds = JSON.parse(sessionStorage.getItem('jh2-room-creds') || 'null');
  } catch {
    creds = null;
  }
  if (!creds?.code || !creds?.key) {
    creds = generateRoomCredentials();
    sessionStorage.setItem('jh2-room-creds', JSON.stringify(creds));
  }

  let dedications = {};
  try {
    dedications = JSON.parse(localStorage.getItem('jh2-dedications') || '{}');
  } catch {
    dedications = {};
  }

  const state = {
    started: false,
    chapter: 'nyhavn',
    includeAshley: true,
    questionMode: 'blended', // 'blended' | 'logic' | 'hp'
    players: PLAYERS.slice(),
    joined: new Set(),
    syncStatus: 'connecting',
    roomCode: creds.code,
    roomKey: creds.key,
    joinUrl: buildJoinUrl(creds.code, creds.key),
    qrDataUrl: '',
    showJoinCard: false,

    // Act 2: Escape Chest
    foundClues: new Set(),
    chestUnlocked: false,
    phoneGuesses: [],

    // Act 3: White Elephant
    // subphase: 'open' | 'reveal3d' | 'breather1' | 'ambush' | 'customsIntro' | 'breather2' | 'finalHaul'
    wePhase: 'open',
    boxes: [], // [{ boxNum, giftId, owner: string|null }]
    openTurnIdx: 0,
    activeReveal: null, // { giftId, owner, subKey, origin }
    deck: buildSessionDeck('blended'),
    r1Queue: [],
    r1Done: [],
    r1Gifts: {}, // player -> giftId (updated after R1!)
    r1OriginalGifts: {}, // player -> initial opened giftId
    r2Queue: [],
    r2Done: [],
    customsTier: 0, // 0..4
    breatherPaused: false,
    breatherRemainMs: 0,

    // Active ambush state
    ambush: null, // { round: 1|2, target, question, phase: 'ready'|'ask'|'verdict', readyCount, startedAt, endsAt, verdict, prevGiftId, prevTier }

    // Act 4: Hidden Almond
    cups: [], // array of player names length 3 or 4
    almondIdx: 0,
    almondLifted: false,

    // Act 5: Toast
    dedications,
    dedicationIdx: 0,
    showCreditsEnd: false,
  };

  let breatherTimer = null;
  let readyTimer = null;
  let askRaf = 0;
  let lastTickSec = -1;
  let verdictTimer = null;

  function resetGameData() {
    clearAllTimers();
    state.players = state.includeAshley ? PLAYERS.slice() : PLAYERS.slice(1);
    state.deck = buildSessionDeck(state.questionMode);

    // Build shuffled boxes (3 luxuries + book for 4p; 2 luxuries + book for 3p)
    const luxPool = shuffle(['rolex', 'burberry', 'tokyo']).slice(0, state.players.length - 1);
    const chosen = shuffle([...luxPool, 'book']);
    state.boxes = chosen.map((giftId, idx) => ({ boxNum: idx + 1, giftId, owner: null }));
    state.openTurnIdx = 0;
    state.wePhase = 'open';
    state.activeReveal = null;
    state.r1Queue = [];
    state.r1Done = [];
    state.r1Gifts = {};
    state.r1OriginalGifts = {};
    state.r2Queue = [];
    state.r2Done = [];
    state.customsTier = 0;
    state.ambush = null;

    state.cups = shuffle(state.players);
    state.almondIdx = Math.floor(Math.random() * state.players.length);
    state.almondLifted = false;
    state.dedicationIdx = 0;
    state.showCreditsEnd = false;
  }

  resetGameData();

  // Generate QR code once
  QRCode.toDataURL(state.joinUrl, {
    width: 260,
    margin: 2,
    color: { dark: '#071718', light: '#fff9ec' },
  })
    .then((url) => {
      state.qrDataUrl = url;
      const qrImg = document.getElementById('joinQrImg');
      if (qrImg) qrImg.src = url;
    })
    .catch(() => {});

  // Live Jackbox Sync
  const sync = new RoomSync({
    code: state.roomCode,
    key: state.roomKey,
    role: 'host',
    onStatus: (st) => {
      state.syncStatus = st;
      updateTopSyncPill();
    },
    onMessage: (msg) => handlePlayerMessage(msg),
  });
  sync.connect();

  function buildPublicState() {
    const myGifts = {};
    for (const p of state.players) {
      if (state.wePhase === 'breather2' || state.wePhase === 'customsIntro' || state.wePhase === 'finalHaul' || (state.ambush?.round === 2)) {
        const idx = state.players.indexOf(p);
        myGifts[p] = CUSTOMS_TRACKS[idx % 4][state.customsTier]?.name || '';
      } else if (state.r1Gifts[p]) {
        myGifts[p] = ROUND1_GIFTS[state.r1Gifts[p]]?.short || '';
      }
    }

    let pubAmbush = null;
    if (state.ambush) {
      const a = state.ambush;
      pubAmbush = {
        round: a.round,
        target: a.target,
        phase: a.phase,
        readyCount: a.readyCount,
        qId: a.question.id,
        category: a.question.category,
        // Never send prompt during 'ready' and NEVER send accepted answers over wire before verdict!
        prompt: a.phase === 'ready' ? '' : a.question.prompt,
        startedAt: a.startedAt,
        endsAt: a.endsAt,
        verdict: a.phase === 'verdict' ? a.verdict : null,
      };
    }

    return {
      chapter: state.chapter,
      players: state.players,
      joined: Array.from(state.joined),
      cluesFoundCount: state.foundClues.size,
      chestUnlocked: state.chestUnlocked,
      wePhase: state.wePhase,
      customsTier: state.customsTier,
      myGifts,
      ambush: pubAmbush,
      cups: state.cups,
      almondLifted: state.almondLifted,
    };
  }

  function broadcastState() {
    sync.send({ type: 'state', state: buildPublicState() });
  }

  function handlePlayerMessage(msg) {
    if (msg.type === 'hello') {
      broadcastState();
      return;
    }
    if (msg.type === 'join' && msg.player) {
      state.joined.add(msg.player);
      playSfx('click');
      spawnFloatingReaction(msg.player, '✨ Joined!');
      updateTopSyncPill();
      if (state.chapter === 'nyhavn' || state.showJoinCard) renderStage();
      broadcastState();
      return;
    }
    if (msg.type === 'react' && msg.player && msg.emoji) {
      spawnFloatingReaction(msg.player, msg.emoji);
      return;
    }
    if (msg.type === 'chestGuess' && msg.player && msg.code) {
      state.phoneGuesses.push({ player: msg.player, code: msg.code });
      spawnFloatingReaction(msg.player, `🔐 ${msg.code}`);
      if (state.chapter === 'chest') renderStage();
      return;
    }
    if (msg.type === 'cup' && msg.player && typeof msg.cupIndex === 'number') {
      if (state.chapter === 'almond' && !state.almondLifted) {
        const curIdx = state.cups.indexOf(msg.player);
        const targetIdx = msg.cupIndex;
        if (curIdx >= 0 && targetIdx >= 0 && targetIdx < state.cups.length && curIdx !== targetIdx) {
          [state.cups[curIdx], state.cups[targetIdx]] = [state.cups[targetIdx], state.cups[curIdx]];
          playSfx('click');
          renderStage();
          broadcastState();
        }
      }
      return;
    }
    if (msg.type === 'answer' && msg.player && msg.text) {
      const a = state.ambush;
      if (a && a.phase === 'ask' && a.target === msg.player && (!msg.qId || msg.qId === a.question.id)) {
        evaluateAnswer(msg.text, 'phone');
      }
    }
  }

  // Build base shell once
  root.innerHTML = `
    <canvas id="sceneCanvas" class="scene-canvas" aria-hidden="true"></canvas>
    <div id="reactionLayer" class="reaction-layer" aria-hidden="true"></div>
    <div id="confettiLayer" class="confetti-layer" aria-hidden="true"></div>

    <header id="topBar" class="top-bar hidden">
      <nav id="chapterNav" class="chapter-nav" aria-label="Show chapters"></nav>
      <div class="top-controls">
        <button id="joinPillBtn" class="top-pill join-pill" type="button">
          <span class="live-dot"></span>
          <span id="joinPillText">📱 Phones: 0/4</span>
        </button>
        <button id="musicBtn" class="top-pill" type="button">🥁 Music: Off</button>
        <button id="nextTrackBtn" class="top-pill" type="button" title="Next Safri-Hygge Track">⏭</button>
        <button id="muteBtn" class="top-pill" type="button">🔊 Sound</button>
        <button id="prepBtn" class="top-pill" type="button" title="Host Settings">⚙ Prep</button>
        <button id="fullBtn" class="top-pill" type="button" title="Fullscreen">⛶</button>
      </div>
    </header>

    <main id="stageHost" class="stage-host"></main>
    <div id="modalOverlay" class="modal-overlay hidden" role="dialog" aria-modal="true"></div>
  `;

  initBackdrop(document.getElementById('sceneCanvas'));

  const topBar = document.getElementById('topBar');
  const stageHost = document.getElementById('stageHost');
  const modalOverlay = document.getElementById('modalOverlay');

  function openModal(html) {
    modalOverlay.innerHTML = html;
    modalOverlay.classList.remove('hidden');
    modalOverlay.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.onclick = () => closeModal();
    });
  }

  function closeModal() {
    modalOverlay.classList.add('hidden');
    modalOverlay.innerHTML = '';
  }

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay && !modalOverlay.querySelector('.lock-modal')) {
      closeModal();
    }
  });

  // Top bar controls
  document.getElementById('joinPillBtn').onclick = () => {
    playSfx('click');
    openJoinModal();
  };
  document.getElementById('musicBtn').onclick = () => {
    const next = setMusicEnabled(!isMusicEnabled());
    document.getElementById('musicBtn').textContent = next ? `🥁 ${currentTrackName()}` : '🥁 Music: Off';
    document.getElementById('musicBtn').classList.toggle('active', next);
  };
  document.getElementById('nextTrackBtn').onclick = () => {
    const name = nextTrack();
    document.getElementById('musicBtn').textContent = `🥁 ${name}`;
    document.getElementById('musicBtn').classList.add('active');
  };
  document.getElementById('muteBtn').onclick = () => {
    const m = setMuted(!isMuted());
    document.getElementById('muteBtn').textContent = m ? '🔇 Muted' : '🔊 Sound';
    document.getElementById('muteBtn').classList.toggle('muted', m);
  };
  document.getElementById('prepBtn').onclick = () => {
    playSfx('click');
    openHostPrepModal();
  };
  document.getElementById('fullBtn').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // ignore
    }
  };

  function updateTopSyncPill() {
    const txt = document.getElementById('joinPillText');
    const dot = document.querySelector('#joinPillBtn .live-dot');
    if (txt) txt.textContent = `📱 Phones: ${state.joined.size}/${state.players.length}`;
    if (dot) dot.className = `live-dot ${state.syncStatus}`;
  }

  function renderNav() {
    const nav = document.getElementById('chapterNav');
    nav.innerHTML = CHAPTERS.map((c) => `
      <button class="nav-step ${state.chapter === c.id ? 'active' : ''}" data-go-chapter="${c.id}">
        <b>${c.num}</b><span>${c.label}</span>
      </button>
    `).join('');
    nav.querySelectorAll('[data-go-chapter]').forEach((b) => {
      b.onclick = () => {
        playSfx('click');
        goChapter(b.dataset.goChapter);
      };
    });
  }

  function clearAllTimers() {
    clearTimeout(breatherTimer);
    clearTimeout(readyTimer);
    clearTimeout(verdictTimer);
    cancelAnimationFrame(askRaf);
    duckMusic(false);
  }

  function goChapter(ch) {
    clearAllTimers();
    hide3D();
    closeModal();
    state.chapter = ch;

    if (ch === 'nyhavn') {
      setBackdrop('nyhavn');
      setAmbientBed('sea');
    } else if (ch === 'chest') {
      setBackdrop('cabin');
      setAmbientBed('salon');
    } else if (ch === 'vault') {
      setBackdrop(state.wePhase === 'customsIntro' ? 'wake' : 'vault');
      setAmbientBed('salon');
    } else if (ch === 'almond' || ch === 'toast') {
      setBackdrop('salon');
      setAmbientBed('salon');
    }

    renderNav();
    renderStage();
    broadcastState();
  }

  // ==================== FLOATING REACTIONS & CONFETTI ====================
  function spawnFloatingReaction(player, text) {
    const layer = document.getElementById('reactionLayer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'floating-reaction';
    el.style.left = `${14 + Math.random() * 72}%`;
    el.innerHTML = `<span>${esc(player)}</span><strong>${esc(text)}</strong>`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function spawnConfetti(goldOnly = false) {
    const layer = document.getElementById('confettiLayer');
    if (!layer) return;
    const colors = goldOnly
      ? ['#f7d98c', '#ffe8a8', '#e6b84c', '#ffffff']
      : ['#f7d98c', '#e63946', '#2a9d8f', '#fff6e3', '#f4a261'];
    for (let i = 0; i < 65; i++) {
      const p = document.createElement('i');
      p.className = 'confetti-bit';
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${Math.random() * 0.45}s`;
      p.style.animationDuration = `${1.9 + Math.random() * 1.4}s`;
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
      setTimeout(() => p.remove(), 3600);
    }
  }

  // ==================== JOIN / QR MODAL ====================
  function openJoinModal() {
    openModal(`
      <div class="modal-card join-modal">
        <div class="eyebrow">JACKBOX LIVE BUZZER · ROOM ${esc(state.roomCode)}</div>
        <h2>Join on Your Phone or Tab</h2>
        <p class="modal-sub">Scan the QR code with your phone camera or paste the link into Google Meet chat. When a 15-second ambush hits your name, your phone lights up to type your answer!</p>
        <div class="join-layout">
          <div class="qr-frame">
            <img id="joinQrImg" src="${state.qrDataUrl}" alt="Room QR Code" />
          </div>
          <div class="join-info">
            <div class="join-roster">
              ${state.players.map((p) => `
                <div class="roster-pill ${state.joined.has(p) ? 'connected' : ''}">
                  <span>${state.joined.has(p) ? '✓' : '○'}</span> ${esc(p)}
                </div>
              `).join('')}
            </div>
            <div class="join-link-box">
              <input type="text" readonly value="${esc(state.joinUrl)}" id="joinLinkInput" />
              <button class="btn btn-gold" id="copyJoinBtn">Copy Link</button>
            </div>
            <p class="join-note">End-to-end encrypted in your browser. Even if someone stays off their phone, there is a blind backup input right on Susanne’s screen.</p>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-minor" data-close-modal="1">Done</button>
        </div>
      </div>
    `);
    document.getElementById('copyJoinBtn')?.addEventListener('click', async () => {
      const btn = document.getElementById('copyJoinBtn');
      try {
        await navigator.clipboard.writeText(state.joinUrl);
        btn.textContent = 'Copied ✓';
      } catch {
        document.getElementById('joinLinkInput')?.select();
        btn.textContent = 'Selected!';
      }
      setTimeout(() => { if (btn) btn.textContent = 'Copy Link'; }, 1800);
    });
  }

  // ==================== PRIVATE HOST PREP MODAL ====================
  function openHostPrepModal() {
    let peekQuestions = false;

    const renderPrep = () => {
      openModal(`
        <div class="modal-card prep-modal">
          <div class="eyebrow">PRIVATE HOST PREP · KEEP OFF SHARED SCREEN</div>
          <h2>Before You Share Your Tab</h2>
          <div class="prep-grid">
            <section class="prep-block">
              <h3>1. Guest List & Questions</h3>
              <label class="prep-check">
                <input type="checkbox" id="prepAshley" ${state.includeAshley ? 'checked' : ''} />
                <span>Include Ashley Alvarado (4 players)</span>
              </label>
              <label class="prep-select-label">
                Question Theme
                <select id="prepTheme">
                  <option value="blended" ${state.questionMode === 'blended' ? 'selected' : ''}>Blended (Recommended: Quick-Logic + Personal Topics)</option>
                  <option value="logic" ${state.questionMode === 'logic' ? 'selected' : ''}>Universal Quick-Logic Only</option>
                  <option value="personal" ${state.questionMode === 'personal' ? 'selected' : ''}>Personal Topics Only (P&amp;P · LOTR/HP · Anatomy · Gen Z)</option>
                </select>
              </label>
              <div class="prep-row-btns">
                <button class="btn btn-minor" id="prepCopyLink">Copy Player Join Link</button>
                <button class="btn btn-minor" id="prepDemoAmbush">Test 15s Ambush Now ⚡</button>
              </div>
              <p class="prep-hint"><strong>Spoiler Shield ON:</strong> Questions stay hidden so YOU can play blind too! The game verifies typed answers automatically.</p>
              <button class="btn btn-text" id="prepPeekToggle">${peekQuestions ? 'Hide Question Bank ▲' : 'Peek at Question Bank (Spoilers!) ▼'}</button>
              ${peekQuestions ? renderQuestionPreview() : ''}
            </section>

            <section class="prep-block">
              <h3>2. Optional Finale Toasts (Act 05)</h3>
              <p class="prep-hint">Write one short loving line for each guest—or leave blank to speak live from the heart.</p>
              ${['Ashley', 'Megan', 'Caroline'].map((name) => `
                <label class="prep-ded">
                  <span>For ${name}</span>
                  <textarea rows="2" maxlength="190" data-ded-name="${name}" placeholder="I’m so proud of you this year…">${esc(state.dedications[name] || '')}</textarea>
                </label>
              `).join('')}
            </section>
          </div>

          <div class="modal-actions">
            <button class="btn btn-minor" id="prepResetBtn">Reset Full Game</button>
            <button class="btn btn-gold" id="prepSaveBtn">Save & Close</button>
          </div>
        </div>
      `);

      document.getElementById('prepCopyLink')?.addEventListener('click', async (e) => {
        try {
          await navigator.clipboard.writeText(state.joinUrl);
          e.target.textContent = 'Join Link Copied ✓';
          setTimeout(() => { e.target.textContent = 'Copy Player Join Link'; }, 1800);
        } catch {
          openJoinModal();
        }
      });

      document.getElementById('prepPeekToggle')?.addEventListener('click', () => {
        peekQuestions = !peekQuestions;
        renderPrep();
      });

      document.getElementById('prepDemoAmbush')?.addEventListener('click', () => {
        savePrepFields(false);
        closeModal();
        startShow();
        // Seed sample Round 1 gifts so demo ambush works immediately
        state.players.forEach((p, i) => {
          const gid = INITIAL_BOX_IDS[i % INITIAL_BOX_IDS.length];
          state.r1Gifts[p] = gid;
          state.r1OriginalGifts[p] = gid;
        });
        state.r1Queue = state.players.slice();
        state.chapter = 'vault';
        setBackdrop('vault');
        renderNav();
        launchNextAmbush(1);
      });

      document.getElementById('prepResetBtn')?.addEventListener('click', () => {
        savePrepFields(true);
        closeModal();
        if (state.started) goChapter('nyhavn');
      });

      document.getElementById('prepSaveBtn')?.addEventListener('click', () => {
        const prevAshley = state.includeAshley;
        const prevMode = state.questionMode;
        savePrepFields(false);
        if (prevAshley !== state.includeAshley || prevMode !== state.questionMode) {
          resetGameData();
        }
        closeModal();
        if (state.started) {
          updateTopSyncPill();
          renderStage();
          broadcastState();
        }
      });
    };

    const savePrepFields = (forceReset) => {
      const ashEl = document.getElementById('prepAshley');
      const themeEl = document.getElementById('prepTheme');
      if (ashEl) state.includeAshley = ashEl.checked;
      if (themeEl) state.questionMode = themeEl.value;
      document.querySelectorAll('[data-ded-name]').forEach((ta) => {
        state.dedications[ta.dataset.dedName] = ta.value.trim();
      });
      try {
        localStorage.setItem('jh2-dedications', JSON.stringify(state.dedications));
      } catch {
        // ignore
      }
      if (forceReset) resetGameData();
    };

    renderPrep();
  }

  function renderQuestionPreview() {
    return `
      <div class="q-preview-list">
        <div><strong>Universal Quick-Logic (${UNIVERSAL_LOGIC.length}):</strong> Deduction, wordplay, patterns &amp; quick wit (no math for Caroline).</div>
        <div><strong>Susanne (${PERSONAL_QUESTIONS.Susanne.length}):</strong> Pride &amp; Prejudice</div>
        <div><strong>Caroline (${PERSONAL_QUESTIONS.Caroline.length}):</strong> Pride &amp; Prejudice · Gen Z</div>
        <div><strong>Ashley (${PERSONAL_QUESTIONS.Ashley.length}):</strong> Harry Potter Books · Lord of the Rings Books · Pride &amp; Prejudice</div>
        <div><strong>Megan (${PERSONAL_QUESTIONS.Megan.length}):</strong> Human Anatomy &amp; Biology · Harry Potter Books</div>
      </div>
    `;
  }

  // ==================== START SHOW ====================
  function startShow() {
    state.started = true;
    topBar.classList.remove('hidden');
    setMusicEnabled(true);
    document.getElementById('musicBtn').textContent = `🥁 ${currentTrackName()}`;
    document.getElementById('musicBtn').classList.add('active');
    updateTopSyncPill();
    goChapter('nyhavn');
  }

  // ==================== RENDER CURRENT STAGE ====================
  function renderStage() {
    if (!state.started) {
      setBackdrop('nyhavn');
      stageHost.innerHTML = `
        <section class="curtain-hero">
          <div class="curtain-card glass">
            <div class="eyebrow">FRIDAY, DECEMBER 18, 2026  ·  COPENHAGEN, DENMARK</div>
            <h1 class="hero-title">Christmas on Nyhavn</h1>
            <p class="hero-lead">A cozy Danish harbor mystery, floating 3D luxury gifts, 15-second live ambushes, and the most chaotic Danish Maritime Customs downgrade of the year.</p>
            <div class="curtain-actions">
              <button class="btn btn-gold btn-lg" id="enterShowBtn">Enter Snowy Nyhavn (Share Tab) →</button>
              <button class="btn btn-minor" id="openPrepBtn">Host Prep & Join Link (Private)</button>
            </div>
            <div class="curtain-foot">
              <span>Crew: ${state.players.join(' · ')}</span>
              <span>Room: <code>${esc(state.roomCode)}</code></span>
            </div>
          </div>
        </section>
      `;
      document.getElementById('enterShowBtn').onclick = () => {
        playSfx('chime');
        startShow();
      };
      document.getElementById('openPrepBtn').onclick = () => {
        playSfx('click');
        openHostPrepModal();
      };
      return;
    }

    if (state.chapter === 'nyhavn') return renderNyhavn();
    if (state.chapter === 'chest') return renderChest();
    if (state.chapter === 'vault') return renderVault();
    if (state.chapter === 'almond') return renderAlmond();
    if (state.chapter === 'toast') return renderToast();
  }

  // ==================== ACT 1: NYHAVN HARBOR ====================
  function renderNyhavn() {
    stageHost.innerHTML = `
      <section class="scene-overlay nyhavn-overlay">
        <div class="story-card glass">
          <div class="eyebrow">ACT 01  ·  NYHAVN QUAY, COPENHAGEN</div>
          <h2>Glædelig Jul, Everyone.</h2>
          <p>Grab your coffee and get cozy—our wooden harbor boat is waiting right at the snowy pier. Before we step aboard, everyone can scan the QR code or tap the Meet chat link on their phone so they’re ready to buzz in later!</p>
          <div class="nyhavn-crew-row">
            ${state.players.map((p) => `
              <span class="crew-badge ${state.joined.has(p) ? 'live' : ''}">
                <i>${state.joined.has(p) ? '✓' : '○'}</i> ${esc(p)}
              </span>
            `).join('')}
          </div>
          <div class="story-actions">
            <button class="btn btn-minor" id="nyhavnQrBtn">📱 Show QR & Copy Link</button>
            <button class="btn btn-gold btn-lg" id="boardBoatBtn">Step Aboard the Harbor Boat →</button>
          </div>
        </div>

        <aside class="mini-qr glass">
          <div class="mini-qr-head">JOIN ON PHONE</div>
          <img src="${state.qrDataUrl}" alt="Scan to join room" />
          <div class="mini-qr-code">${esc(state.roomCode)}</div>
          <button class="btn btn-minor btn-sm" id="miniCopyBtn">Copy Join Link</button>
        </aside>
      </section>
    `;
    document.getElementById('nyhavnQrBtn').onclick = () => openJoinModal();
    document.getElementById('miniCopyBtn').onclick = async (e) => {
      try {
        await navigator.clipboard.writeText(state.joinUrl);
        e.target.textContent = 'Copied ✓';
        setTimeout(() => { e.target.textContent = 'Copy Join Link'; }, 1600);
      } catch {
        openJoinModal();
      }
    };
    document.getElementById('boardBoatBtn').onclick = () => {
      playSfx('bell');
      goChapter('chest');
    };
  }

  // ==================== ACT 2: CAPTAIN'S CHRISTMAS CHEST ====================
  function renderChest() {
    renderChestScene(stageHost, state, {
      openModal,
      closeModal,
      onInspectClue: (id) => {
        state.foundClues.add(id);
        renderChest();
        broadcastState();
      },
      onUnlockSuccess: () => {
        state.chestUnlocked = true;
        spawnConfetti(true);
        broadcastState();
      },
      onEnterVault: () => {
        goChapter('vault');
      },
    });
  }

  // ==================== ACT 3: REIMAGINED WHITE ELEPHANT ====================
  function renderVault() {
    hide3D();
    if (state.wePhase === 'open') return renderVaultOpenBoxes();
    if (state.wePhase === 'reveal3d') return renderVault3DReveal();
    if (state.wePhase === 'breather1') return renderRound1Breather();
    if (state.wePhase === 'ambush') return renderAmbushScreen();
    if (state.wePhase === 'customsIntro') return renderCustomsIntercept();
    if (state.wePhase === 'breather2') return renderRound2Board();
    if (state.wePhase === 'finalHaul') return renderFinalHaul();
  }

  // ---- 3A: Pick & Open 4 Mystery Boxes ----
  function renderVaultOpenBoxes() {
    const unopenedPlayers = state.players.filter((p) => !state.r1OriginalGifts[p]);
    if (unopenedPlayers.length === 0) {
      beginRound1Breather();
      return;
    }
    const picker = unopenedPlayers[0];
    const firstUnopenedIdx = state.boxes.findIndex((b) => !b.owner);
    if (state.selectedBoxIdx === undefined || state.boxes[state.selectedBoxIdx]?.owner) {
      state.selectedBoxIdx = firstUnopenedIdx;
    }
    const selBox = state.boxes[state.selectedBoxIdx];

    stageHost.innerHTML = `
      <section class="vault-open-layout">
        <div class="vault-left glass">
          <div class="eyebrow">ACT 03  ·  WHITE ELEPHANT VAULT</div>
          <h2>${esc(picker)}’s Pick</h2>
          <p>Three gifts are outrageously luxurious. One gift is hilariously dreadful. Choose a mystery parcel to unwrap in 3D!</p>
          <div class="opened-tracker">
            ${state.players.map((p) => {
              const gid = state.r1Gifts[p];
              return `<div class="tracker-row ${p === picker ? 'now' : ''}">
                <span>${esc(p)}</span>
                <strong>${gid ? esc(ROUND1_GIFTS[gid].short) : p === picker ? 'Picking now…' : 'Waiting'}</strong>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="vault-center">
          <div id="vault3dSlot" class="vault-3d-slot"></div>
          <div class="vault-3d-caption">
            <span class="drag-hint">Drag to spin 360°</span>
            <button class="btn btn-gold btn-lg" id="unwrapBoxBtn">Unwrap Parcel № ${selBox.boxNum} for ${esc(picker)} ✨</button>
          </div>
        </div>

        <div class="vault-right glass">
          <div class="eyebrow">CHOOSE A PARCEL</div>
          <div class="box-list">
            ${state.boxes.map((b, idx) => `
              <button class="box-row ${idx === state.selectedBoxIdx ? 'selected' : ''} ${b.owner ? 'opened' : ''}" data-select-box="${idx}" ${b.owner ? 'disabled' : ''}>
                <span class="box-num">№ ${b.boxNum}</span>
                <div>
                  <b>${b.owner ? esc(ROUND1_GIFTS[b.giftId].short) : 'Sealed Christmas Parcel'}</b>
                  <small>${b.owner ? `Opened by ${esc(b.owner)}` : 'Tap to inspect'}</small>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </section>
    `;

    show3D(`parcel${state.selectedBoxIdx}`, document.getElementById('vault3dSlot'));

    stageHost.querySelectorAll('[data-select-box]').forEach((btn) => {
      btn.onclick = () => {
        playSfx('click');
        state.selectedBoxIdx = Number(btn.dataset.selectBox);
        renderVaultOpenBoxes();
      };
    });

    document.getElementById('unwrapBoxBtn').onclick = () => {
      playSfx(selBox.giftId === 'book' ? 'poof' : 'tada');
      selBox.owner = picker;
      state.r1OriginalGifts[picker] = selBox.giftId;
      state.r1Gifts[picker] = selBox.giftId;
      if (selBox.giftId !== 'book') spawnConfetti(true);
      state.activeReveal = {
        giftId: selBox.giftId,
        owner: picker,
        subKey: ROUND1_GIFTS[selBox.giftId].model,
        origin: 'open',
      };
      state.wePhase = 'reveal3d';
      renderVault();
      broadcastState();
    };
  }

  // ---- 3D Full-Screen Floating Reveal ----
  function renderVault3DReveal() {
    const rev = state.activeReveal;
    const gift = ROUND1_GIFTS[rev.giftId];
    const allOpened = state.players.every((p) => !!state.r1OriginalGifts[p]);

    stageHost.innerHTML = `
      <section class="reveal3d-stage">
        <div class="reveal3d-top">
          <span class="reveal-owner-pill">${esc(rev.owner)}’S GIFT · ${esc(gift.eyebrow)}</span>
          <span class="drag-hint">Drag 3D gift to rotate 360°</span>
        </div>

        <div id="hero3dSlot" class="hero-3d-slot"></div>

        <div class="reveal3d-bottom glass">
          <div class="reveal3d-copy">
            <div class="eyebrow">${esc(gift.eyebrow)}</div>
            <h2>${esc(gift.title)}</h2>
            <p>${esc(gift.tagline)}</p>
          </div>
          <div class="reveal3d-actions">
            ${gift.subViews ? `
              <div class="subview-pills">
                ${gift.subViews.map((sv) => `
                  <button class="btn btn-minor btn-sm ${rev.subKey === sv.key ? 'active-sub' : ''}" data-subview="${sv.key}">${esc(sv.label)}</button>
                `).join('')}
              </div>
            ` : ''}
            <button class="btn btn-gold btn-lg" id="finishRevealBtn">
              ${rev.origin === 'open' ? (allOpened ? 'Admire Everyone’s Gifts →' : 'Next Player’s Turn →') : 'Back to Vault →'}
            </button>
          </div>
        </div>
      </section>
    `;

    show3D(rev.subKey, document.getElementById('hero3dSlot'), gift.thumb);

    stageHost.querySelectorAll('[data-subview]').forEach((b) => {
      b.onclick = () => {
        playSfx('click');
        rev.subKey = b.dataset.subview;
        renderVault3DReveal();
      };
    });

    document.getElementById('finishRevealBtn').onclick = () => {
      playSfx('click');
      hide3D();
      if (rev.origin === 'open') {
        if (allOpened) beginRound1Breather();
        else {
          state.wePhase = 'open';
          renderVault();
        }
      } else {
        state.wePhase = rev.origin;
        renderVault();
      }
    };
  }

  // ---- 3B: Round 1 Conversation Breather (Natural Gap Before Sudden Ambush!) ----
  function beginRound1Breather() {
    clearAllTimers();
    if (state.r1Queue.length === 0 && state.r1Done.length === 0) {
      // Put luxury holders in random order, mixing in the dud holder at slot 2 or 3 for max surprise!
      const luxHolders = shuffle(state.players.filter((p) => state.r1Gifts[p] !== 'book'));
      const dudHolder = state.players.find((p) => state.r1Gifts[p] === 'book');
      if (dudHolder) {
        const insertAt = Math.min(luxHolders.length, 2);
        luxHolders.splice(insertAt, 0, dudHolder);
      }
      state.r1Queue = luxHolders;
    }

    if (state.r1Queue.length === 0) {
      // Round 1 complete! Trigger Round 2 Customs Twist!
      triggerCustomsIntercept();
      return;
    }

    state.wePhase = 'breather1';
    state.ambush = null;
    state.breatherPaused = false;
    // Generous natural chat window: 38s before 1st ambush so everyone screams & talks, 24s between later turns
    const gapMs = state.r1Done.length === 0 ? 38000 : 24000;
    state.breatherRemainMs = gapMs;
    renderVault();
    broadcastState();
    scheduleBreather(1);
  }

  function scheduleBreather(roundNum) {
    clearTimeout(breatherTimer);
    if (state.breatherPaused) return;
    const wait = state.breatherRemainMs;
    breatherTimer = setTimeout(() => {
      launchNextAmbush(roundNum);
    }, wait);
  }

  function renderRound1Breather() {
    const doneCount = state.r1Done.length;
    stageHost.innerHTML = `
      <section class="lineup-stage">
        <header class="lineup-header">
          <div class="eyebrow">WHITE ELEPHANT VAULT  ·  ${doneCount === 0 ? 'ALL GIFTS UNWRAPPED' : `${doneCount} OF ${state.players.length} AUDITED`}</div>
          <h2>${doneCount === 0 ? 'Look what everyone won…' : 'Catch your breath…'}</h2>
          <p>${doneCount === 0
            ? 'Take a moment to admire your totally real, extremely expensive gifts. (And maybe send a hug to whoever got the coloring book.)'
            : 'Keep your phones handy—you never know whose name flashes next!'}</p>
        </header>

        <div class="gift-grid">
          ${state.players.map((p) => {
            const gid = state.r1Gifts[p];
            const g = ROUND1_GIFTS[gid];
            const audited = state.r1Done.includes(p);
            return `
              <article class="gift-card glass ${g.kind} ${audited ? 'audited' : ''}" data-inspect-r1="${p}">
                <div class="gift-card-img-wrap">
                  <img src="${g.thumb}" alt="${esc(g.title)}" />
                  ${audited ? `<span class="gift-status-tag ${g.kind}">${g.kind === 'penalty' ? 'POOF!' : g.kind === 'upgrade' ? 'GLOW-UP ★' : g.kind === 'dud' ? 'STILL GRAY' : 'SAFE ✓'}</span>` : ''}
                </div>
                <div class="gift-card-body">
                  <div class="gift-owner">${esc(p)}</div>
                  <h3>${esc(g.short)}</h3>
                  <small>Click to spin in 3D</small>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <footer class="host-stealth-bar">
          <span class="stealth-note">Surprise timer running silently in background…</span>
          <div class="stealth-actions">
            <button class="btn btn-minor btn-sm" id="togglePauseBreather">${state.breatherPaused ? '▶ Resume Timer' : '⏸ Pause Chat'}</button>
            <button class="btn btn-gold btn-sm" id="fireAmbushNow">Trigger Next Ambush Now ⚡</button>
          </div>
        </footer>
      </section>
    `;

    stageHost.querySelectorAll('[data-inspect-r1]').forEach((card) => {
      card.onclick = () => {
        const p = card.dataset.inspectR1;
        const gid = state.r1Gifts[p];
        clearTimeout(breatherTimer);
        state.activeReveal = { giftId: gid, owner: p, subKey: ROUND1_GIFTS[gid].model, origin: 'breather1' };
        state.wePhase = 'reveal3d';
        renderVault();
      };
    });

    document.getElementById('togglePauseBreather').onclick = () => {
      state.breatherPaused = !state.breatherPaused;
      if (state.breatherPaused) {
        clearTimeout(breatherTimer);
      } else {
        state.breatherRemainMs = 18000;
        scheduleBreather(1);
      }
      renderRound1Breather();
    };

    document.getElementById('fireAmbushNow').onclick = () => {
      clearTimeout(breatherTimer);
      launchNextAmbush(1);
    };
  }

  // ---- LAUNCH AUTOMATIC 15-SECOND AMBUSH (Round 1 & Round 2!) ----
  function launchNextAmbush(roundNum) {
    clearAllTimers();
    const queue = roundNum === 1 ? state.r1Queue : state.r2Queue;
    if (!queue.length) {
      if (roundNum === 1) triggerCustomsIntercept();
      else enterFinalHaul();
      return;
    }

    const target = queue.shift();
    const playerDeck = state.deck[target] || UNIVERSAL_LOGIC;
    const question = playerDeck[roundNum - 1] || playerDeck[0];

    duckMusic(true);
    playSfx('ambush');

    state.wePhase = 'ambush';
    state.ambush = {
      round: roundNum,
      target,
      question,
      phase: 'ready',
      readyCount: 3,
      startedAt: Date.now(),
      endsAt: 0,
      verdict: null,
      prevGiftId: state.r1Gifts[target],
      prevTier: state.customsTier,
    };

    renderVault();
    broadcastState();

    // Automatic non-interactive "Are you ready? 3 ... 2 ... 1 ... GO!" lead-in!
    const stepReady = (count) => {
      if (!state.ambush || state.ambush.phase !== 'ready') return;
      state.ambush.readyCount = count;
      renderAmbushScreen();
      broadcastState();
      if (count > 0) {
        playSfx('readyBeep');
        readyTimer = setTimeout(() => stepReady(count - 1), 1050);
      } else {
        startAskPhase();
      }
    };

    readyTimer = setTimeout(() => stepReady(2), 1400);
  }

  function startAskPhase() {
    const a = state.ambush;
    if (!a) return;
    playSfx('goBeep');
    a.phase = 'ask';
    a.startedAt = Date.now();
    a.endsAt = a.startedAt + 15000;
    lastTickSec = -1;
    renderAmbushScreen();
    broadcastState();

    const loop = () => {
      if (!state.ambush || state.ambush.phase !== 'ask') return;
      const rem = Math.max(0, a.endsAt - Date.now());
      const secCeil = Math.ceil(rem / 1000);
      if (secCeil !== lastTickSec && secCeil <= 5 && secCeil > 0) {
        lastTickSec = secCeil;
        playSfx('countdownTick');
      }
      const numEl = document.getElementById('ambushTimerNum');
      const ringEl = document.getElementById('ambushRing');
      if (numEl) {
        numEl.textContent = (rem / 1000).toFixed(1);
        numEl.classList.toggle('hot', rem <= 4000);
      }
      if (ringEl) {
        const pct = Math.max(0, Math.min(100, (rem / 15000) * 100));
        ringEl.style.setProperty('--pct', `${pct.toFixed(1)}%`);
        ringEl.classList.toggle('hot', rem <= 4000);
      }
      if (rem <= 0) {
        evaluateAnswer('', 'timeout');
        return;
      }
      askRaf = requestAnimationFrame(loop);
    };
    askRaf = requestAnimationFrame(loop);
  }

  function evaluateAnswer(rawText, source, forcedOk = null) {
    const a = state.ambush;
    if (!a || (a.phase !== 'ask' && forcedOk === null)) return;
    cancelAnimationFrame(askRaf);
    clearTimeout(verdictTimer);

    const timeout = source === 'timeout';
    const ok = forcedOk !== null ? forcedOk : (!timeout && verifyAnswer(rawText, a.question));
    const target = a.target;

    let headline = '';
    let detail = '';
    let show3dKey = null;
    let show3dFallback = '';

    if (a.round === 1) {
      if (!state.r1Done.includes(target)) state.r1Done.push(target);
      const origGiftId = a.prevGiftId;
      const wasDud = origGiftId === 'book';

      if (wasDud) {
        if (ok) {
          state.r1Gifts[target] = 'porsche';
          headline = `CINDERELLA GLOW-UP! ${target} wins a Porsche 911!`;
          detail = `The sad gray coloring book explodes into gold—enjoy a forest green Porsche 911 Turbo S + a year of Unlimited Starbucks!`;
          show3dKey = 'porsche';
          show3dFallback = ROUND1_GIFTS.porsche.thumb;
          playSfx('unlock');
          spawnConfetti(true);
        } else {
          state.r1Gifts[target] = 'book';
          headline = `${target} stays with the Coloring Book.`;
          detail = `Still 2 × 3 inches. Still shades of beige and gray. Still zero markers.`;
          show3dKey = 'book';
          show3dFallback = ROUND1_GIFTS.book.thumb;
          playSfx('poof');
        }
      } else {
        if (ok) {
          state.r1Gifts[target] = origGiftId;
          headline = `VERIFIED! ${target} keeps the ${ROUND1_GIFTS[origGiftId].short}!`;
          detail = `Cool under pressure. Luxury status preserved!`;
          show3dKey = ROUND1_GIFTS[origGiftId].model;
          show3dFallback = ROUND1_GIFTS[origGiftId].thumb;
          playSfx('verified');
          spawnConfetti(false);
        } else {
          state.r1Gifts[target] = 'chickfila';
          headline = `POOF!! Goodbye ${ROUND1_GIFTS[origGiftId].short}…`;
          detail = `${target} now proudly owns a $5 Chick-fil-A Gift Card. (Waffle fries sold separately.)`;
          show3dKey = 'chickfila';
          show3dFallback = ROUND1_GIFTS.chickfila.thumb;
          playSfx('poof');
        }
      }
    } else {
      // Round 2: Collective Customs Stakes!
      if (!state.r2Done.includes(target)) state.r2Done.push(target);
      if (ok) {
        state.customsTier = a.prevTier;
        headline = `CUSTOMS CLEARED! Nothing happens!`;
        detail = `${target} nailed it! Everyone’s gifts survive at ${CUSTOMS_TIER_NAMES[state.customsTier].badge}.`;
        playSfx('verified');
        spawnConfetti(false);
      } else {
        state.customsTier = Math.min(4, a.prevTier + 1);
        headline = `CUSTOMS DOWNGRADE!! Everyone drops a tier!`;
        detail = `${CUSTOMS_TIER_NAMES[state.customsTier].note}`;
        playSfx('stamp');
      }
    }

    a.phase = 'verdict';
    a.verdict = {
      ok,
      timeout,
      submitted: rawText,
      acceptedDisplay: a.question.displayAnswer,
      headline,
      detail,
      show3dKey,
      show3dFallback,
      source,
    };

    duckMusic(false);
    renderAmbushScreen();
    broadcastState();
  }

  function renderAmbushScreen() {
    const a = state.ambush;
    if (!a) return;
    hide3D();

    if (a.phase === 'ready') {
      const targetGiftLabel = a.round === 1
        ? (a.prevGiftId === 'book' ? 'CINDERELLA GLOW-UP SHOT ★' : `DEFENDING: ${ROUND1_GIFTS[a.prevGiftId].short.toUpperCase()}`)
        : 'ROUND 2 · COLLECTIVE FAMILY STAKES';

      stageHost.innerHTML = `
        <section class="ambush-stage ambush-ready">
          <div class="ambush-card glass">
            <div class="eyebrow">${esc(targetGiftLabel)}</div>
            <div class="ambush-alert-tag">QUESTION FOR</div>
            <h1 class="ambush-name">${esc(a.target)}</h1>
            <p class="ambush-sub">You have <strong>15 seconds</strong> to answer. Check your phone—are you ready?</p>
            <div class="ready-pulse">${a.readyCount > 0 ? a.readyCount : 'GO!'}</div>
          </div>
        </section>
      `;
      return;
    }

    if (a.phase === 'ask') {
      const rem = Math.max(0, a.endsAt - Date.now());
      const pct = (rem / 15000) * 100;
      const phoneConnected = state.joined.has(a.target);

      stageHost.innerHTML = `
        <section class="ambush-stage ambush-ask">
          <div class="ambush-ask-card glass">
            <div class="ambush-ask-left">
              <div class="eyebrow">ROUND 0${a.round} · ${esc(a.question.category)} · ${esc(a.target.toUpperCase())}</div>
              <h2 class="ambush-prompt">${esc(a.question.prompt)}</h2>
              <p class="ambush-phone-hint">
                ${phoneConnected
                  ? `📱 <strong>${esc(a.target)}</strong> is live on her phone—type and hit Lock In!`
                  : `Type ${esc(a.target)}’s answer below (or on her phone if connected):`}
              </p>

              <form id="hostBackupForm" class="host-backup-form" autocomplete="off">
                <input
                  id="hostBackupInput"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="Blind backup box: type answer & hit Enter…"
                />
                <button type="submit" class="btn btn-gold">Verify ⚡</button>
              </form>
            </div>

            <div class="ambush-ask-right">
              <div class="timer-ring" id="ambushRing" style="--pct:${pct.toFixed(1)}%">
                <div class="timer-ring-inner">
                  <span id="ambushTimerNum">${(rem / 1000).toFixed(1)}</span>
                  <small>SECONDS</small>
                </div>
              </div>
            </div>
          </div>
        </section>
      `;

      const form = document.getElementById('hostBackupForm');
      const inp = document.getElementById('hostBackupInput');
      if (!phoneConnected) setTimeout(() => inp?.focus(), 60);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = inp.value.trim();
        if (!val) return;
        evaluateAnswer(val, 'host');
      });
      return;
    }

    if (a.phase === 'verdict' && a.verdict) {
      const v = a.verdict;
      const isR1 = a.round === 1;
      const moreLeft = isR1 ? state.r1Queue.length > 0 : state.r2Queue.length > 0;
      const nextLabel = isR1
        ? (moreLeft ? 'Back to Vault (Chat Before Next) →' : 'Continue to Final Twist →')
        : (moreLeft ? 'See Everyone’s Gifts →' : 'Lock In Final Gifts →');

      stageHost.innerHTML = `
        <section class="ambush-stage ambush-verdict ${v.ok ? 'is-ok' : 'is-bad'}">
          <div class="verdict-card glass ${!v.ok ? 'shake-poof' : ''}">
            <div class="verdict-top-row">
              <span class="verdict-stamp ${v.ok ? 'ok' : 'bad'}">${v.ok ? 'VERIFIED ✓' : v.timeout ? 'TIME’S UP!' : 'POOF · WRONG!'}</span>
              <span class="verdict-answer-chip">
                ${v.submitted ? `${esc(a.target)} typed: <strong>“${esc(v.submitted)}”</strong> · ` : 'No answer in time · '}
                Accepted: <strong>${esc(v.acceptedDisplay)}</strong>
              </span>
            </div>

            <div class="verdict-body ${v.show3dKey ? 'with-3d' : ''}">
              ${v.show3dKey ? `<div id="verdict3dSlot" class="verdict-3d-slot"></div>` : ''}
              <div class="verdict-copy">
                <h2>${esc(v.headline)}</h2>
                <p>${esc(v.detail)}</p>
                ${!isR1 ? renderCompactCustomsStrip() : ''}
              </div>
            </div>

            <div class="verdict-actions">
              ${!v.ok ? `<button class="btn btn-minor" id="graceOverrideBtn">Wait — Count It! ✓</button>` : ''}
              <button class="btn btn-gold btn-lg" id="verdictNextBtn">${nextLabel}</button>
            </div>
          </div>
        </section>
      `;

      if (v.show3dKey) {
        show3D(v.show3dKey, document.getElementById('verdict3dSlot'), v.show3dFallback);
      }

      document.getElementById('graceOverrideBtn')?.addEventListener('click', () => {
        evaluateAnswer(v.submitted || 'Host Override', 'override', true);
      });

      document.getElementById('verdictNextBtn').onclick = () => {
        playSfx('click');
        hide3D();
        if (isR1) {
          if (state.r1Queue.length > 0) beginRound1Breather();
          else triggerCustomsIntercept();
        } else {
          if (state.r2Queue.length > 0) beginRound2Breather();
          else enterFinalHaul();
        }
      };
    }
  }

  function renderCompactCustomsStrip() {
    const tierInfo = CUSTOMS_TIER_NAMES[state.customsTier];
    return `
      <div class="customs-mini-strip">
        <div class="customs-tier-pill tone-${tierInfo.tone}">${esc(tierInfo.badge)}</div>
        <div class="customs-mini-grid">
          ${state.players.map((p, i) => {
            const item = CUSTOMS_TRACKS[i % 4][state.customsTier];
            return `<div class="c-mini-item"><span>${item.icon}</span><b>${esc(p)}</b><small>${esc(item.name)}</small></div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ---- 3C: MAJOR PLOT TWIST — ROUND 2: DANISH MARITIME CUSTOMS ----
  function triggerCustomsIntercept() {
    clearAllTimers();
    hide3D();
    state.wePhase = 'customsIntro';
    state.ambush = null;
    state.customsTier = 0;
    state.r2Queue = shuffle(state.players);
    state.r2Done = [];
    setBackdrop('wake');
    playSfx('customs');
    renderVault();
    broadcastState();
  }

  function renderCustomsIntercept() {
    stageHost.innerHTML = `
      <section class="customs-intro-stage">
        <div class="customs-alert-card glass">
          <div class="customs-siren-badge">⚠ DANISH MARITIME CUSTOMS · PORT OF COPENHAGEN</div>
          <h1>HOLD EVERYTHING!</h1>
          <p class="customs-lead">
            Unlicensed luxury cargo (Rolexes, Burberry, First-Class Tokyo, and suspicious Porsches) has been <strong>IMPOUNDED BY DANISH CUSTOMS!</strong>
          </p>
          <p class="customs-sub">
            Everyone’s gifts have just been swapped for <strong>genuinely nice, normal gifts</strong>.
            Now comes the final <strong>Collective Reality Check</strong>:
          </p>
          <div class="customs-rules-split">
            <div class="c-rule ok">
              <strong>✓ Answer RIGHT</strong>
              <span>Nothing happens! Everyone’s gifts stay safe.</span>
            </div>
            <div class="c-rule bad">
              <strong>✕ Answer WRONG or Time Out</strong>
              <span>ALL FOUR GIFTS downgrade together—getting more and more hilariously normal every time!</span>
            </div>
          </div>
          <button class="btn btn-gold btn-lg" id="revealCustomsGiftsBtn">Inspect Our New Gifts →</button>
        </div>
      </section>
    `;

    document.getElementById('revealCustomsGiftsBtn').onclick = () => {
      playSfx('tada');
      setBackdrop('vault');
      beginRound2Breather();
    };
  }

  function beginRound2Breather() {
    clearAllTimers();
    if (state.r2Queue.length === 0) {
      enterFinalHaul();
      return;
    }
    state.wePhase = 'breather2';
    state.ambush = null;
    state.breatherPaused = false;
    state.breatherRemainMs = state.r2Done.length === 0 ? 22000 : 18000;
    renderVault();
    broadcastState();
    scheduleBreather(2);
  }

  function renderRound2Board() {
    const tierInfo = CUSTOMS_TIER_NAMES[state.customsTier];
    const remaining = state.r2Queue.length;

    stageHost.innerHTML = `
      <section class="lineup-stage customs-board">
        <header class="lineup-header">
          <div class="customs-ladder">
            ${CUSTOMS_TIER_NAMES.map((t) => `
              <span class="ladder-step ${t.tier === state.customsTier ? 'now tone-' + t.tone : t.tier < state.customsTier ? 'passed' : ''}">
                ${t.tier + 1}. ${t.badge.split('·')[1].trim()}
              </span>
            `).join('')}
          </div>
          <h2>${esc(tierInfo.badge)}</h2>
          <p>${esc(tierInfo.note)} (${remaining} ${remaining === 1 ? 'player' : 'players'} left to survive!)</p>
        </header>

        <div class="gift-grid customs-grid">
          ${state.players.map((p, idx) => {
            const item = CUSTOMS_TRACKS[idx % 4][state.customsTier];
            const went = state.r2Done.includes(p);
            return `
              <article class="customs-card glass tone-${tierInfo.tone}">
                <div class="customs-emoji">${item.icon}</div>
                <div class="gift-owner">${esc(p)} ${went ? '<span class="went-tag">DONE</span>' : ''}</div>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.subtitle)}</p>
              </article>
            `;
          }).join('')}
        </div>

        <footer class="host-stealth-bar">
          <span class="stealth-note">Next 15-second Customs check incoming…</span>
          <div class="stealth-actions">
            <button class="btn btn-minor btn-sm" id="togglePauseR2">${state.breatherPaused ? '▶ Resume Timer' : '⏸ Pause Chat'}</button>
            <button class="btn btn-gold btn-sm" id="fireR2Now">Trigger Next Question Now ⚡</button>
          </div>
        </footer>
      </section>
    `;

    document.getElementById('togglePauseR2').onclick = () => {
      state.breatherPaused = !state.breatherPaused;
      if (state.breatherPaused) clearTimeout(breatherTimer);
      else {
        state.breatherRemainMs = 15000;
        scheduleBreather(2);
      }
      renderRound2Board();
    };
    document.getElementById('fireR2Now').onclick = () => {
      clearTimeout(breatherTimer);
      launchNextAmbush(2);
    };
  }

  // ---- FINAL HAUL SOUVENIR SCREEN ----
  function enterFinalHaul() {
    clearAllTimers();
    state.wePhase = 'finalHaul';
    state.ambush = null;
    playSfx('chime');
    spawnConfetti(true);
    renderVault();
    broadcastState();
  }

  function renderFinalHaul() {
    const tierInfo = CUSTOMS_TIER_NAMES[state.customsTier];
    stageHost.innerHTML = `
      <section class="lineup-stage final-haul-stage">
        <header class="lineup-header">
          <div class="eyebrow">WHITE ELEPHANT COMPLETE  ·  TAKE A SCREENSHOT! 📸</div>
          <h2>Your Official Christmas Haul</h2>
          <p>Imaginary gifts, permanent memories. Screenshot your prize now before Danish Customs changes its mind—we’ll also put it on your keepsake postcard!</p>
        </header>

        <div class="gift-grid customs-grid">
          ${state.players.map((p, idx) => {
            const item = CUSTOMS_TRACKS[idx % 4][state.customsTier];
            const r1 = ROUND1_GIFTS[state.r1Gifts[p] || state.r1OriginalGifts[p] || 'book'];
            return `
              <article class="customs-card final-card glass tone-${tierInfo.tone}">
                <div class="customs-emoji">${item.icon}</div>
                <div class="gift-owner">${esc(p)}</div>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.subtitle)}</p>
                <div class="almost-won">Almost won: <strong>${esc(r1.short)}</strong></div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="haul-actions">
          <button class="btn btn-minor" id="haulSavePostcard">Download Souvenir Postcard ↓</button>
          <button class="btn btn-gold btn-lg" id="goAlmondBtn">Next: The Danish Hidden Almond →</button>
        </div>
      </section>
    `;

    document.getElementById('haulSavePostcard').onclick = () => triggerPostcardDownload();
    document.getElementById('goAlmondBtn').onclick = () => {
      playSfx('bell');
      goChapter('almond');
    };
  }

  // ==================== ACT 4: DANISH HIDDEN ALMOND (MANDELGAVE) ====================
  function renderAlmond() {
    const positions = [
      [27, 65],
      [71, 65],
      [30, 50],
      [69, 50],
    ];
    const winner = state.cups[state.almondIdx];

    stageHost.innerHTML = `
      <section class="almond-stage">
        <div class="hotspot-layer">
          ${state.cups.map((owner, idx) => {
            const [x, y] = positions[idx];
            const isWin = state.almondLifted && idx === state.almondIdx;
            return `
              <button class="cup-spot ${isWin ? 'winner' : ''}" style="left:${x}%;top:${y}%" data-cup-idx="${idx}">
                <span class="cup-badge">${isWin ? '★ ALMOND!' : `Cup ${idx + 1}`}</span>
                <strong>${esc(owner)}</strong>
              </button>
            `;
          }).join('')}
        </div>

        <div class="story-card glass almond-hud">
          <div>
            <div class="eyebrow">ACT 04  ·  DANISH TRADITION · MANDELGAVE</div>
            <h2>${state.almondLifted ? `${esc(winner)} found the almond!` : 'Who gets the lucky almond?'}</h2>
            <p>${state.almondLifted
              ? `The whole almond was hiding under Cup ${state.almondIdx + 1}! ${esc(winner)} wins the mandelgave bragging rights (and tomorrow’s coffee treat!).`
              : 'In Denmark, we hide one whole almond in Christmas risalamande. Click any teacup (or pick from your phone!) to swap seats, then lift all cups together.'}</p>
          </div>
          <div class="story-actions">
            ${state.almondLifted
              ? `<button class="btn btn-gold btn-lg" id="goToastBtn">Continue to Closing Toast →</button>`
              : `<button class="btn btn-minor" id="shuffleCupsBtn">Shuffle Seats</button>
                 <button class="btn btn-gold btn-lg" id="liftCupsBtn">Lift All Cups ✨</button>`}
          </div>
        </div>
      </section>
    `;

    stageHost.querySelectorAll('[data-cup-idx]').forEach((btn) => {
      btn.onclick = () => {
        if (state.almondLifted) return;
        const idx = Number(btn.dataset.cupIdx);
        const nextIdx = (idx + 1) % state.cups.length;
        [state.cups[idx], state.cups[nextIdx]] = [state.cups[nextIdx], state.cups[idx]];
        playSfx('click');
        renderAlmond();
        broadcastState();
      };
    });

    document.getElementById('shuffleCupsBtn')?.addEventListener('click', () => {
      playSfx('click');
      state.cups = shuffle(state.cups);
      renderAlmond();
      broadcastState();
    });

    document.getElementById('liftCupsBtn')?.addEventListener('click', () => {
      state.almondLifted = true;
      playSfx('unlock');
      spawnConfetti(true);
      renderAlmond();
      broadcastState();
    });

    document.getElementById('goToastBtn')?.addEventListener('click', () => {
      playSfx('click');
      goChapter('toast');
    });
  }

  // ==================== ACT 5: HEARTFELT TOAST & KEEPSAKE POSTCARD ====================
  function renderToast() {
    const notes = state.players
      .filter((p) => p !== 'Susanne' && state.dedications[p])
      .map((p) => [p, state.dedications[p]]);
    const activeNote = !state.showCreditsEnd ? notes[state.dedicationIdx] : null;

    stageHost.innerHTML = `
      <section class="toast-stage">
        <div class="story-card glass toast-card">
          ${activeNote ? `
            <div class="eyebrow">A NOTE FROM SUSANNE  ·  ${state.dedicationIdx + 1} OF ${notes.length}</div>
            <h2>For ${esc(activeNote[0])}</h2>
            <p class="toast-quote">“${esc(activeNote[1])}”</p>
            <div class="story-actions">
              <button class="btn btn-gold btn-lg" id="nextDedBtn">${state.dedicationIdx + 1 < notes.length ? 'Next Note →' : 'Raise a Glass →'}</button>
            </div>
          ` : `
            <div class="eyebrow">ACT 05  ·  VI HOLDER FRI NU</div>
            <h2>Glædelig Jul — We’re off the clock now.</h2>
            <p>Thank you for laughing, sleuthing through Nyhavn, and surviving Danish Maritime Customs together. The coffee’s warm, the snow’s falling, and we have all the time in the world.</p>
            <div class="story-actions">
              <button class="btn btn-gold btn-lg" id="savePostcardBtn">Download Christmas Postcard (PNG) ↓</button>
              <button class="btn btn-minor" id="replayGameBtn">Play Again</button>
            </div>
          `}
        </div>
      </section>
    `;

    document.getElementById('nextDedBtn')?.addEventListener('click', () => {
      playSfx('click');
      state.dedicationIdx++;
      if (state.dedicationIdx >= notes.length) state.showCreditsEnd = true;
      renderToast();
    });

    document.getElementById('savePostcardBtn')?.addEventListener('click', () => {
      playSfx('chime');
      triggerPostcardDownload();
    });

    document.getElementById('replayGameBtn')?.addEventListener('click', () => {
      playSfx('click');
      resetGameData();
      state.foundClues.clear();
      state.chestUnlocked = false;
      state.phoneGuesses = [];
      goChapter('nyhavn');
    });
  }

  function triggerPostcardDownload() {
    const round1Summary = {};
    const finalSummary = {};
    state.players.forEach((p, idx) => {
      const r1Id = state.r1Gifts[p] || state.r1OriginalGifts[p] || 'book';
      round1Summary[p] = ROUND1_GIFTS[r1Id]?.short || 'Mystery Gift';
      finalSummary[p] = CUSTOMS_TRACKS[idx % 4][state.customsTier]?.name || 'Cozy Gift';
    });
    downloadPostcard({
      players: state.players,
      round1Summary,
      finalSummary,
      almondWinner: state.almondLifted ? state.cups[state.almondIdx] : '',
    });
  }

  // Initial render
  renderStage();
}
