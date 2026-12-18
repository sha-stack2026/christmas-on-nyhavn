/**
 * Blended Question Bank (Universal LSAT-lite Quick-Logic + Tailored Harry Potter)
 * - Mostly crisp, fair 15-second universal logic, deduction, patterns & quick-wit puzzles.
 * - Harry Potter mixed in: fun/classic for Megan & Ashley; EXTRA-EXTRA-EASY for Caroline & Susanne.
 * - Every answer is 1-2 words or a single number, verified with smart fuzzy matching.
 */

export const PLAYERS = ['Ashley', 'Megan', 'Caroline', 'Susanne'];

export const UNIVERSAL_LOGIC = [
  {
    id: 'u1',
    category: 'Quick Logic',
    prompt: 'You overtake the runner in 2nd place right before the finish line. What place are you in now?',
    displayAnswer: '2nd',
    accepted: ['2nd', 'second', '2', '2nd place', 'second place'],
  },
  {
    id: 'u2',
    category: 'Quick Logic',
    prompt: 'Anna is taller than Bella. Claire is shorter than Bella. Who is the shortest?',
    displayAnswer: 'Claire',
    accepted: ['claire'],
  },
  {
    id: 'u3',
    category: 'Quick Logic',
    prompt: 'If the day after tomorrow is Sunday, what day is today?',
    displayAnswer: 'Friday',
    accepted: ['friday', 'fri'],
  },
  {
    id: 'u4',
    category: 'Quick Logic',
    prompt: 'A watch and its box cost $110 total. The watch costs $100 more than the box. How much is the box?',
    displayAnswer: '$5',
    accepted: ['5', '$5', 'five', '5 dollars', 'five dollars', '5.00', '$5.00'],
  },
  {
    id: 'u5',
    category: 'Quick Logic',
    prompt: 'Three cabin lights are OFF. You flip switch 1, then switch 2, then switch 1 again. How many lights are ON?',
    displayAnswer: '1',
    accepted: ['1', 'one', '1 light', 'one light'],
  },
  {
    id: 'u6',
    category: 'Quick Logic',
    prompt: 'If 3 elves wrap 3 gifts in 3 minutes, how many minutes does it take 1 elf to wrap 1 gift?',
    displayAnswer: '3',
    accepted: ['3', 'three', '3 minutes', 'three minutes', '3 min'],
  },
  {
    id: 'u7',
    category: 'Deduction',
    prompt: 'Every red parcel is heavy. Parcel B is light. Can Parcel B be red? (Yes or No)',
    displayAnswer: 'No',
    accepted: ['no', 'nope', 'false', 'never'],
  },
  {
    id: 'u8',
    category: 'Quick Logic',
    prompt: 'A ferry departs Nyhavn at 11:45 and the crossing takes 35 minutes. What time does it dock?',
    displayAnswer: '12:20',
    accepted: ['12:20', '1220', '12:20 pm', '12:20pm', '12 20'],
  },
  {
    id: 'u9',
    category: 'Quick Logic',
    prompt: 'Megan has twice as many cookies as Caroline. Together they have 12. How many does Megan have?',
    displayAnswer: '8',
    accepted: ['8', 'eight', '8 cookies'],
  },
  {
    id: 'u10',
    category: 'Deduction',
    prompt: 'Four chairs in a row: A is left of B, C is right of B, and D sits between B and C. Who is 3rd from the left?',
    displayAnswer: 'D',
    accepted: ['d', 'chair d', 'person d'],
  },
  {
    id: 'u11',
    category: 'Word Logic',
    prompt: 'Reverse the letters of the word FLOW. What four-letter animal do you get?',
    displayAnswer: 'WOLF',
    accepted: ['wolf'],
  },
  {
    id: 'u12',
    category: 'Quick Logic',
    prompt: 'Every box holds 2 mittens. You have 5 boxes, and 3 mittens are missing. How many mittens are left?',
    displayAnswer: '7',
    accepted: ['7', 'seven', '7 mittens'],
  },
  {
    id: 'u13',
    category: 'Deduction',
    prompt: 'No penguins can fly. Every bird on Deck C is a penguin. How many birds on Deck C can fly?',
    displayAnswer: '0',
    accepted: ['0', 'zero', 'none', 'no', '0 birds'],
  },
  {
    id: 'u14',
    category: 'Word Logic',
    prompt: 'What 3-letter word sounds like "two" and means "also"?',
    displayAnswer: 'too',
    accepted: ['too'],
  },
  {
    id: 'u15',
    category: 'Quick Logic',
    prompt: 'Four lattes cost $6 each. You pay with a $50 bill. How much change do you get back?',
    displayAnswer: '$26',
    accepted: ['26', '$26', 'twenty six', 'twenty-six', '26 dollars'],
  },
  {
    id: 'u16',
    category: 'Pattern',
    prompt: 'What number comes next in this pattern: 2, 6, 12, 20, 30, ___ ?',
    displayAnswer: '42',
    accepted: ['42', 'forty two', 'forty-two'],
  },
  {
    id: 'u17',
    category: 'Quick Logic',
    prompt: 'You keep one quarter of a box of 24 Danish chocolates. How many chocolates are yours?',
    displayAnswer: '6',
    accepted: ['6', 'six', '6 chocolates'],
  },
  {
    id: 'u18',
    category: 'Deduction',
    prompt: 'If some scarves are wool, and all wool is warm, must all scarves be warm? (Yes or No)',
    displayAnswer: 'No',
    accepted: ['no', 'nope', 'false'],
  },
  {
    id: 'u19',
    category: 'Quick Logic',
    prompt: 'Three decks have 8 cabins each. Five cabins are empty. How many cabins are occupied?',
    displayAnswer: '19',
    accepted: ['19', 'nineteen', '19 cabins'],
  },
  {
    id: 'u20',
    category: 'Quick Logic',
    prompt: 'If you are facing North and turn 90° clockwise, then 180° around, which compass direction are you facing?',
    displayAnswer: 'West',
    accepted: ['west', 'w'],
  },
  {
    id: 'u21',
    category: 'Word Logic',
    prompt: 'Rearrange the letters of "HEART" to spell the planet we live on.',
    displayAnswer: 'Earth',
    accepted: ['earth'],
  },
  {
    id: 'u22',
    category: 'Quick Logic',
    prompt: 'A candle burns 1 inch every 2 hours. After 6 hours, how many inches shorter is it?',
    displayAnswer: '3',
    accepted: ['3', 'three', '3 inches', '3 in'],
  },
  {
    id: 'u23',
    category: 'Deduction',
    prompt: 'Sam finished ahead of Lea. Kai finished behind Lea. Who finished first?',
    displayAnswer: 'Sam',
    accepted: ['sam'],
  },
  {
    id: 'u24',
    category: 'Quick Logic',
    prompt: 'How many months in a calendar year have at least 28 days?',
    displayAnswer: '12',
    accepted: ['12', 'twelve', 'all', 'all 12', 'every month', 'all of them'],
  },
];

// Fun/classic HP for Megan & Ashley; EXTRA-EXTRA-EASY HP for Caroline & Susanne
export const HP_QUESTIONS = {
  Megan: [
    {
      id: 'hp-m1',
      category: 'Harry Potter',
      prompt: 'Which Gringotts vault number did Hagrid empty for Dumbledore in Book 1?',
      displayAnswer: '713',
      accepted: ['713', 'vault 713'],
    },
    {
      id: 'hp-m2',
      category: 'Harry Potter',
      prompt: 'What is the password to the prefects’ bathroom in Goblet of Fire?',
      displayAnswer: 'Pine fresh',
      accepted: ['pine fresh', 'pinefresh'],
    },
    {
      id: 'hp-m3',
      category: 'Harry Potter',
      prompt: 'What unlocking charm opens locked doors at Hogwarts?',
      displayAnswer: 'Alohomora',
      accepted: ['alohomora', 'alohamora'],
    },
  ],
  Ashley: [
    {
      id: 'hp-a1',
      category: 'Harry Potter',
      prompt: 'What magical creatures did Bulgaria bring as mascots to the Quidditch World Cup?',
      displayAnswer: 'Veela',
      accepted: ['veela', 'veelas'],
    },
    {
      id: 'hp-a2',
      category: 'Harry Potter',
      prompt: 'Which five-letter word do the Ministry’s visitor-entrance keypad digits (62442) spell?',
      displayAnswer: 'MAGIC',
      accepted: ['magic', '62442'],
    },
    {
      id: 'hp-a3',
      category: 'Harry Potter',
      prompt: 'What is the name of the tiny winged golden ball that ends a Quidditch match?',
      displayAnswer: 'Golden Snitch',
      accepted: ['snitch', 'golden snitch', 'the snitch', 'the golden snitch'],
    },
  ],
  Caroline: [
    {
      id: 'hp-c1',
      category: 'Harry Potter (Easy)',
      prompt: 'What is the name of Harry Potter’s white snowy owl?',
      displayAnswer: 'Hedwig',
      accepted: ['hedwig', 'headwig'],
    },
    {
      id: 'hp-c2',
      category: 'Harry Potter (Easy)',
      prompt: 'What shape is the famous scar on Harry Potter’s forehead?',
      displayAnswer: 'Lightning bolt',
      accepted: ['lightning', 'lightning bolt', 'bolt', 'a lightning bolt', 'lighting bolt'],
    },
    {
      id: 'hp-c3',
      category: 'Harry Potter (Easy)',
      prompt: 'Which Hogwarts house is Harry Potter sorted into?',
      displayAnswer: 'Gryffindor',
      accepted: ['gryffindor', 'griffindor', 'gryfindor', 'griffendor'],
    },
  ],
  Susanne: [
    {
      id: 'hp-s1',
      category: 'Harry Potter (Easy)',
      prompt: 'What is the name of the magical boarding school Harry Potter attends?',
      displayAnswer: 'Hogwarts',
      accepted: ['hogwarts', 'hogwarts school'],
    },
    {
      id: 'hp-s2',
      category: 'Harry Potter (Easy)',
      prompt: 'Which train platform number does the Hogwarts Express leave from?',
      displayAnswer: '9 3/4',
      accepted: ['9 3/4', '9¾', '9.75', 'nine and three quarters', 'nine and three-quarters', '9 and 3/4', 'platform 9 3/4', '934'],
    },
    {
      id: 'hp-s3',
      category: 'Harry Potter (Easy)',
      prompt: 'What is the last name of Harry’s red-haired best friend Ron?',
      displayAnswer: 'Weasley',
      accepted: ['weasley', 'wesley', 'weasly'],
    },
  ],
};

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[$€£]/g, '')
    .replace(/['’".,!?;:()\-]/g, ' ')
    .replace(/\b(the|a|an|it is|its|it s|is|answer|my answer)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * Smart instant auto-verification for 15-second typed answers.
 * Forgives capitalization, punctuation, articles, symbols, and minor typos on words >= 5 chars,
 * while staying strict on numbers & short answers (like Yes/No or single letters).
 */
export function verifyAnswer(rawInput, question) {
  if (!rawInput || !question) return false;
  const rawLower = String(rawInput).trim().toLowerCase();
  const normInput = normalize(rawInput);
  if (!normInput && !rawLower) return false;

  for (const candidate of question.accepted || []) {
    const rawCand = String(candidate).trim().toLowerCase();
    const normCand = normalize(candidate);
    if (rawLower === rawCand || normInput === normCand) return true;

    // Compact alphanumeric comparison (helps "12:20" vs "1220" or "9 3/4" vs "93/4")
    const compactIn = normInput.replace(/\s+/g, '');
    const compactCand = normCand.replace(/\s+/g, '');
    if (compactIn && compactIn === compactCand) return true;

    // Fuzzy typo forgiveness for alphabetic words of length >= 5 (never fuzzy-match pure numbers or Yes/No!)
    const isAlphaWord = /^[a-z ]+$/.test(normCand) && normCand.length >= 5;
    if (isAlphaWord && /^[a-z ]+$/.test(normInput)) {
      const maxDist = normCand.length >= 8 ? 2 : 1;
      if (levenshtein(normInput, normCand) <= maxDist) return true;
    }
  }
  return false;
}

/**
 * Builds a fresh, non-repeating 2-round question assignment (8 questions total)
 * matching Susanne's "Blended" choice:
 * - Round 1: Universal Quick-Logic for 3 players + 1 tailored HP surprise (or 2+2)
 * - Round 2: Balanced so every player gets mostly Universal Quick-Logic + at most 1 tailored HP question!
 */
export function buildSessionDeck(mode = 'blended') {
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const logicPool = shuffle(UNIVERSAL_LOGIC);
  let logicIdx = 0;
  const nextLogic = () => logicPool[logicIdx++ % logicPool.length];

  const deck = {};
  // Blended: mostly universal quick-logic (~70%), plus tailored HP (~30%: 1 HP for Megan & Ashley, 1 extra-easy HP for either Caroline or Susanne in one round)
  const easyHpLucky = Math.random() < 0.5 ? 'Caroline' : 'Susanne';
  for (const name of PLAYERS) {
    const hpPool = shuffle(HP_QUESTIONS[name] || []);
    if (mode === 'logic') {
      deck[name] = [nextLogic(), nextLogic(), nextLogic()];
    } else if (mode === 'hp') {
      deck[name] = [hpPool[0], hpPool[1], hpPool[2]];
    } else {
      const getsHp = name === 'Megan' || name === 'Ashley' || name === easyHpLucky;
      if (getsHp) {
        const pair = Math.random() < 0.5 ? [nextLogic(), hpPool[0]] : [hpPool[0], nextLogic()];
        deck[name] = [pair[0], pair[1], nextLogic()];
      } else {
        deck[name] = [nextLogic(), nextLogic(), hpPool[0]];
      }
    }
  }
  return deck;
}
