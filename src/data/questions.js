/**
 * Blended Question Bank (Fresh Universal Quick-Logic + Personalized Topics)
 * - Universal Quick-Logic: fresh 15-second deduction, wordplay, spatial & quick-math puzzles
 *   (math questions are automatically excluded for Caroline).
 * - Personalized Pools:
 *     - Susanne: Pride & Prejudice
 *     - Caroline: Pride & Prejudice · Gen Z
 *     - Ashley: Literary Harry Potter · Lord of the Rings (books) · Pride & Prejudice
 *     - Megan: Human Anatomy & Biology · Literary Harry Potter
 */

export const PLAYERS = ['Ashley', 'Megan', 'Caroline', 'Susanne'];

export const UNIVERSAL_LOGIC = [
  {
    id: 'u1',
    category: 'Deduction',
    isMath: false,
    prompt: 'Every oak tree is tall. This tree is short. Can this tree be an oak? (Yes or No)',
    displayAnswer: 'No',
    accepted: ['no', 'nope', 'false', 'never'],
  },
  {
    id: 'u2',
    category: 'Quick Logic',
    isMath: false,
    prompt: 'Maya is older than Noah. Noah is older than Zoe. Who is the youngest?',
    displayAnswer: 'Zoe',
    accepted: ['zoe', 'zoey'],
  },
  {
    id: 'u3',
    category: 'Quick Logic',
    isMath: false,
    prompt: 'If yesterday was Thursday, what day will tomorrow be?',
    displayAnswer: 'Saturday',
    accepted: ['saturday', 'sat'],
  },
  {
    id: 'u4',
    category: 'Word Logic',
    isMath: false,
    prompt: 'Reverse the letters of the word STAR. What four-letter animals do you get?',
    displayAnswer: 'RATS',
    accepted: ['rats'],
  },
  {
    id: 'u5',
    category: 'Deduction',
    isMath: false,
    prompt: 'All jazz records on this shelf are blue. You grab a red record. Is it from this shelf? (Yes or No)',
    displayAnswer: 'No',
    accepted: ['no', 'nope', 'false'],
  },
  {
    id: 'u6',
    category: 'Deduction',
    isMath: false,
    prompt: 'Four boats moor left to right: Red is left of Gold, Blue is right of Gold, and Green sits between Red and Gold. Which boat is 2nd from the left?',
    displayAnswer: 'Green',
    accepted: ['green', 'green boat'],
  },
  {
    id: 'u7',
    category: 'Word Logic',
    isMath: false,
    prompt: 'Rearrange the letters of "LISTEN" to spell a six-letter word meaning completely quiet.',
    displayAnswer: 'SILENT',
    accepted: ['silent'],
  },
  {
    id: 'u8',
    category: 'Deduction',
    isMath: false,
    prompt: 'No reptiles have feathers. Every pet in Cabin 2 is a reptile. How many pets in Cabin 2 have feathers?',
    displayAnswer: '0',
    accepted: ['0', 'zero', 'none', 'no', '0 pets'],
  },
  {
    id: 'u9',
    category: 'Word Logic',
    isMath: false,
    prompt: 'What 5-letter word sounds like "knight" and means the dark hours after sunset?',
    displayAnswer: 'night',
    accepted: ['night'],
  },
  {
    id: 'u10',
    category: 'Quick Logic',
    isMath: false,
    prompt: 'You face South, turn 90° clockwise, then turn 180° around. Which compass direction are you facing?',
    displayAnswer: 'East',
    accepted: ['east', 'e'],
  },
  {
    id: 'u11',
    category: 'Deduction',
    isMath: false,
    prompt: 'If some muffins are blueberry and all blueberries are fruit, must every muffin contain fruit? (Yes or No)',
    displayAnswer: 'No',
    accepted: ['no', 'nope', 'false'],
  },
  {
    id: 'u12',
    category: 'Deduction',
    isMath: false,
    prompt: 'Three keys hang in a row: Brass is right of Silver, and Copper is left of Silver. Which key is in the middle?',
    displayAnswer: 'Silver',
    accepted: ['silver', 'silver key'],
  },
  {
    id: 'u13',
    category: 'Pattern',
    isMath: false,
    prompt: 'What letter comes next in this pattern: A, C, E, G, I, ___ ?',
    displayAnswer: 'K',
    accepted: ['k', 'letter k'],
  },
  {
    id: 'u14',
    category: 'Word Logic',
    isMath: false,
    prompt: 'Reverse the letters of "STOPS". What five-letter word for dots or locations do you get?',
    displayAnswer: 'SPOTS',
    accepted: ['spots'],
  },
  {
    id: 'u15',
    category: 'Quick Logic',
    isMath: false,
    prompt: 'You overtake the runner in 3rd place right before the finish line. What place are you in now?',
    displayAnswer: '3rd',
    accepted: ['3rd', 'third', '3', '3rd place', 'third place'],
  },
  {
    id: 'u16',
    category: 'Quick Logic',
    isMath: false,
    prompt: 'Two lanterns are ON and one is OFF. You flip all three switches once. How many lanterns are now ON?',
    displayAnswer: '1',
    accepted: ['1', 'one', '1 lantern', 'one lantern'],
  },
  {
    id: 'u17',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'A scarf and hat cost $60 total. The scarf costs $40 more than the hat. How much is the hat?',
    displayAnswer: '$10',
    accepted: ['10', '$10', 'ten', '10 dollars', 'ten dollars', '10.00', '$10.00'],
  },
  {
    id: 'u18',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'A harbor boat leaves Nyhavn at 2:35 and docks 45 minutes later. What time does it arrive?',
    displayAnswer: '3:20',
    accepted: ['3:20', '320', '3:20 pm', '3:20pm', '3 20'],
  },
  {
    id: 'u19',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'Five elves build 5 toys in 5 minutes. How many minutes does 1 elf need to build 1 toy?',
    displayAnswer: '5',
    accepted: ['5', 'five', '5 minutes', 'five minutes', '5 min'],
  },
  {
    id: 'u20',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'Liam has three times as many snowballs as Ava. Together they have 16. How many does Ava have?',
    displayAnswer: '4',
    accepted: ['4', 'four', '4 snowballs'],
  },
  {
    id: 'u21',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'Six mugs of cocoa cost $5 each. You pay with a $40 bill. How much change do you get back?',
    displayAnswer: '$10',
    accepted: ['10', '$10', 'ten', '10 dollars', 'ten dollars'],
  },
  {
    id: 'u22',
    category: 'Pattern',
    isMath: true,
    prompt: 'What number comes next in this pattern: 3, 6, 12, 24, ___ ?',
    displayAnswer: '48',
    accepted: ['48', 'forty eight', 'forty-eight'],
  },
  {
    id: 'u23',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'You eat one third of a tray of 18 cinnamon rolls. How many cinnamon rolls are left on the tray?',
    displayAnswer: '12',
    accepted: ['12', 'twelve', '12 rolls', '12 cinnamon rolls'],
  },
  {
    id: 'u24',
    category: 'Quick Logic',
    isMath: true,
    prompt: 'A snowy harbor lane has 4 brass lampposts on each side. How many lampposts are on the lane in total?',
    displayAnswer: '8',
    accepted: ['8', 'eight', '8 lampposts'],
  },
];

export const PERSONAL_QUESTIONS = {
  Susanne: [
    {
      id: 'ps-1',
      category: 'Pride & Prejudice',
      prompt: 'In Pride and Prejudice, what is the name of Mr. Darcy’s grand Derbyshire estate?',
      displayAnswer: 'Pemberley',
      accepted: ['pemberley', 'pemberly', 'pemberley estate'],
    },
    {
      id: 'ps-2',
      category: 'Pride & Prejudice',
      prompt: 'How many Bennet sisters are there in Pride and Prejudice?',
      displayAnswer: '5',
      accepted: ['5', 'five', '5 sisters', 'five sisters'],
    },
    {
      id: 'ps-3',
      category: 'Pride & Prejudice',
      prompt: 'What is Elizabeth Bennet’s affectionate family nickname in the novel?',
      displayAnswer: 'Lizzy',
      accepted: ['lizzy', 'lizzie', 'eliza'],
    },
    {
      id: 'ps-4',
      category: 'Pride & Prejudice',
      prompt: 'Which wealthy young bachelor rents Netherfield Park at the start of Pride and Prejudice?',
      displayAnswer: 'Mr. Bingley',
      accepted: ['bingley', 'mr bingley', 'charles bingley', 'charles'],
    },
  ],
  Caroline: [
    {
      id: 'pc-1',
      category: 'Pride & Prejudice',
      prompt: 'Who is the eldest Bennet sister, who falls in love with Mr. Bingley?',
      displayAnswer: 'Jane',
      accepted: ['jane', 'jane bennet'],
    },
    {
      id: 'pc-2',
      category: 'Pride & Prejudice',
      prompt: 'Which pompous clergyman cousin proposes to Elizabeth Bennet before marrying Charlotte Lucas?',
      displayAnswer: 'Mr. Collins',
      accepted: ['collins', 'mr collins', 'william collins'],
    },
    {
      id: 'pc-3',
      category: 'Gen Z',
      prompt: 'Two coffees on her Story, his sleeve in frame, no face and no tag. What kind of relationship reveal is this?',
      displayAnswer: 'Soft launch',
      accepted: ['soft launch', 'softlaunch', 'a soft launch'],
    },
    {
      id: 'pc-4',
      category: 'Gen Z',
      prompt: '“He watched my Story, so we’re basically engaged.” Which six-letter Gen Z slang word starts with D?',
      displayAnswer: 'Delulu',
      accepted: ['delulu'],
    },
    {
      id: 'pc-5',
      category: 'Gen Z',
      prompt: 'You clip the start of someone’s TikTok and add your own reaction right after it. Which TikTok feature is that?',
      displayAnswer: 'Stitch',
      accepted: ['stitch', 'a stitch', 'stitching'],
    },
  ],
  Ashley: [
    {
      id: 'pa-1',
      category: 'Harry Potter Books',
      prompt: 'At the Quidditch World Cup, Ireland brought leprechauns. What magical creatures did Bulgaria bring?',
      displayAnswer: 'Veela',
      accepted: ['veela', 'veelas'],
    },
    {
      id: 'pa-2',
      category: 'Harry Potter Books',
      prompt: 'In Order of the Phoenix, what harmless plant was the Devil’s Snare at St. Mungo’s mistaken for?',
      displayAnswer: 'Flitterbloom',
      accepted: ['flitterbloom', 'a flitterbloom'],
    },
    {
      id: 'pa-3',
      category: 'Lord of the Rings',
      prompt: 'What Elvish word for “friend” opens the Doors of Durin outside Moria?',
      displayAnswer: 'Mellon',
      accepted: ['mellon', 'melon'],
    },
    {
      id: 'pa-4',
      category: 'Lord of the Rings',
      prompt: 'In The Fellowship of the Ring book, who rescues the hobbits from Old Man Willow in the Old Forest?',
      displayAnswer: 'Tom Bombadil',
      accepted: ['tom bombadil', 'bombadil'],
    },
    {
      id: 'pa-5',
      category: 'Lord of the Rings',
      prompt: 'What is the name of the elven waybread that sustains Frodo and Sam on their quest?',
      displayAnswer: 'Lembas',
      accepted: ['lembas', 'lembas bread'],
    },
    {
      id: 'pa-6',
      category: 'Pride & Prejudice',
      prompt: 'Which charming but deceitful militia officer elopes with Lydia Bennet in Pride and Prejudice?',
      displayAnswer: 'Mr. Wickham',
      accepted: ['wickham', 'mr wickham', 'george wickham'],
    },
  ],
  Megan: [
    {
      id: 'pm-1',
      category: 'Human Anatomy',
      prompt: 'What is the longest and strongest bone in the human body?',
      displayAnswer: 'Femur',
      accepted: ['femur', 'thigh bone', 'thighbone'],
    },
    {
      id: 'pm-2',
      category: 'Human Anatomy',
      prompt: 'Which chamber of the heart pumps oxygenated blood out through the aorta to the body?',
      displayAnswer: 'Left ventricle',
      accepted: ['left ventricle'],
    },
    {
      id: 'pm-3',
      category: 'Human Biology',
      prompt: 'What is the largest organ of the human body?',
      displayAnswer: 'Skin',
      accepted: ['skin', 'the skin', 'epidermis'],
    },
    {
      id: 'pm-4',
      category: 'Human Anatomy',
      prompt: 'Which cranial nerve (Cranial Nerve X) is the main parasympathetic highway between the brain and the gut?',
      displayAnswer: 'Vagus nerve',
      accepted: ['vagus', 'vagus nerve', 'the vagus nerve'],
    },
    {
      id: 'pm-5',
      category: 'Harry Potter Books',
      prompt: 'Which Gringotts vault number did Hagrid empty for Dumbledore in Book 1?',
      displayAnswer: '713',
      accepted: ['713', 'vault 713'],
    },
    {
      id: 'pm-6',
      category: 'Harry Potter Books',
      prompt: 'What is the password to the prefects’ bathroom in Goblet of Fire?',
      displayAnswer: 'Pine fresh',
      accepted: ['pine fresh', 'pinefresh'],
    },
  ],
};

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[$€£]/g, '')
    .replace(/['’".,!?;:()\-]/g, ' ')
    .replace(/\b(the|a|an|mr|mrs|ms|it is|its|it s|is|answer|my answer)\b/g, ' ')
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

    const compactIn = normInput.replace(/\s+/g, '');
    const compactCand = normCand.replace(/\s+/g, '');
    if (compactIn && compactIn === compactCand) return true;

    const isAlphaWord = /^[a-z ]+$/.test(normCand) && normCand.length >= 5;
    if (isAlphaWord && /^[a-z ]+$/.test(normInput)) {
      const maxDist = normCand.length >= 8 ? 2 : 1;
      if (levenshtein(normInput, normCand) <= maxDist) return true;
    }
  }
  return false;
}

/**
 * Builds a fresh, non-repeating 2-round question assignment (with 3rd backup per player):
 * - 'blended': 1 Universal Quick-Logic (no math for Caroline) + 1 Personalized Topic (random order)
 * - 'logic': 3 Universal Quick-Logic (no math for Caroline)
 * - 'personal': 3 Personalized Topic questions per player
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

  const nonMathPool = shuffle(UNIVERSAL_LOGIC.filter((q) => !q.isMath));
  const allLogicPool = shuffle(UNIVERSAL_LOGIC);
  const usedIds = new Set();

  const takeLogic = (allowMath) => {
    const pool = allowMath ? allLogicPool : nonMathPool;
    const found = pool.find((q) => !usedIds.has(q.id)) || pool[0];
    usedIds.add(found.id);
    return found;
  };

  const deck = {};
  for (const name of PLAYERS) {
    const allowMath = name !== 'Caroline';
    const persPool = shuffle(PERSONAL_QUESTIONS[name] || []);

    if (mode === 'logic') {
      deck[name] = [takeLogic(allowMath), takeLogic(allowMath), takeLogic(allowMath)];
    } else if (mode === 'personal') {
      deck[name] = [persPool[0], persPool[1], persPool[2]];
    } else {
      const logicQ = takeLogic(allowMath);
      const persQ = persPool[0];
      const backupLogic = takeLogic(allowMath);
      const pair = Math.random() < 0.5 ? [logicQ, persQ] : [persQ, logicQ];
      deck[name] = [pair[0], pair[1], backupLogic];
    }
  }
  return deck;
}
