// "Mirror" versions of every DFA question: the opposite / flipped language
// (contains ↔ does not contain, at least ↔ at most, even ↔ odd, AND ↔ OR, starts ↔ ends …).
// Each mirror: { rel, lang, pred, how } → tools/build.mjs builds and verifies its minimal DFA
// like any other question, and marks it as an exact complement when it is one.
// { rel, see: 'id', how } instead points at a question that is already on the page.

const cnt = (w, c) => w.split(c).length - 1;
const lead = (w, c) => { let i = 0; while (i < w.length && w[i] === c) i++; return i; };
const trail = (w, c) => { let i = 0; while (i < w.length && w[w.length - 1 - i] === c) i++; return i; };
const nzEven = n => n >= 2 && n % 2 === 0;

const NOT = 'NOT (complement)';
const LEAST = 'at least ↔ at most';
const PAR = 'even ↔ odd';
const ANDOR = 'AND ↔ OR';
const SE = 'starts ↔ ends';
const CONT = 'contains ↔ does not contain';
const SD = 'same ↔ different';

export const mirrors = {
  // ---------- count ----------
  'n-odd-a': [
    { rel: PAR, lang: 'L = { w | w contains an even number of a’s }', pred: w => cnt(w, 'a') % 2 === 0,
      how: 'Same two states. Only the double circle moves to the start state (zero a’s is even), so ε is now accepted.' },
  ],
  '183-1b': [
    { rel: NOT, lang: 'L = { w | the number of a’s is NOT divisible by 3 }', pred: w => cnt(w, 'a') % 3 !== 0 },
    { rel: 'change the remainder', lang: 'L = { w | the number of a’s leaves remainder 2 when divided by 3 }', pred: w => cnt(w, 'a') % 3 === 2,
      how: 'The same 3-state cycle. Only the accepting state changes: remainder 2 instead of remainder 0.' },
  ],
  '191-1a': [
    { rel: LEAST, lang: 'L = { w | w contains at most two 1’s }', pred: w => cnt(w, '1') <= 2,
      how: 'States 0, 1, 2 are all accepting. A third 1 goes to a dead state. “At most” always needs a dead state; “at least” never does.' },
    { rel: NOT, lang: 'L = { w | w contains at most one 1 }', pred: w => cnt(w, '1') <= 1,
      how: 'NOT(at least two) = at most one. Flip the double circles: states “0 ones” and “1 one” accept, and the “2+” state becomes a trap that rejects.' },
  ],
  '222-1b': [
    { rel: LEAST, lang: 'L = { w | w contains at most two a’s and at least one b }', pred: w => cnt(w, 'a') <= 2 && cnt(w, 'b') >= 1,
      how: 'Swap both limits. The grid is still (a-count) × (b-count), but now too many a’s → dead, and enough b’s → stay.' },
    { rel: NOT, lang: 'L = { w | w contains fewer than two a’s OR more than one b }', pred: w => cnt(w, 'a') < 2 || cnt(w, 'b') > 1,
      how: 'De Morgan: NOT(A and B) = (NOT A) or (NOT B). The same grid with every double circle flipped.' },
  ],
  '202-1a': [
    { rel: LEAST, lang: 'L = { w | w starts with 1 and contains at least three 0’s }', pred: w => w.startsWith('1') && cnt(w, '0') >= 3,
      how: 'The “starts with 1” gate is unchanged. After it, count 0’s up to 3 and stay there; no dead state for too many 0’s.' },
    { rel: NOT, lang: 'L = { w | w does not start with 1, or contains more than three 0’s }', pred: w => !w.startsWith('1') || cnt(w, '0') > 3,
      how: 'Flip every state: ε and strings starting with 0 now land in an accepting trap.' },
  ],

  // ---------- product ----------
  'n-odd-y': [
    { rel: PAR, lang: 'L = { w | w contains an even number of y’s }', pred: w => cnt(w, 'y') % 2 === 0,
      how: 'Same 2 states, swap the double circle onto the start.' },
  ],
  '182-1a': [
    { rel: ANDOR, lang: 'L = { w | w has an odd number of 0’s OR an even number of 1’s }', pred: w => cnt(w, '0') % 2 === 1 || cnt(w, '1') % 2 === 0,
      how: 'The same 2 × 2 square. AND accepted 1 corner; OR accepts every corner where at least one part is true (3 corners).' },
    { rel: PAR, lang: 'L = { w | w has an even number of 0’s and an odd number of 1’s }', pred: w => cnt(w, '0') % 2 === 0 && cnt(w, '1') % 2 === 1,
      how: 'Still one accepting corner, just the opposite one: (even 0, odd 1).' },
  ],
  '192-1a': [
    { rel: ANDOR, lang: 'L = { w | w contains an even number of a’s AND an odd number of b’s }', pred: w => cnt(w, 'a') % 2 === 0 && cnt(w, 'b') % 2 === 1,
      how: 'Same square, only the corner (even a, odd b) accepts.' },
    { rel: NOT, lang: 'L = { w | w contains an odd number of a’s and an even number of b’s }', pred: w => cnt(w, 'a') % 2 === 1 && cnt(w, 'b') % 2 === 0,
      how: 'De Morgan: NOT(even a OR odd b) = odd a AND even b. Exactly the one corner the original rejected.' },
  ],
  '233-1a': [
    { rel: ANDOR, lang: 'L = { w | w has an even number of a’s AND an odd number of b’s }', pred: w => cnt(w, 'a') % 2 === 0 && cnt(w, 'b') % 2 === 1,
      how: 'Same square, one accepting corner instead of three.' },
    { rel: NOT, lang: 'L = { w | w has an odd number of a’s and an even number of b’s }', pred: w => cnt(w, 'a') % 2 === 1 && cnt(w, 'b') % 2 === 0,
      how: 'De Morgan turns the OR into an AND of the opposite conditions.' },
  ],
  '222-1c': [
    { rel: ANDOR, lang: 'L = { w | w contains an even number of 0’s AND an odd number of 2’s }', pred: w => cnt(w, '0') % 2 === 0 && cnt(w, '2') % 2 === 1,
      how: 'Same square; 1 keeps every state in place. Only one corner accepts.' },
    { rel: NOT, lang: 'L = { w | w contains an odd number of 0’s and an even number of 2’s }', pred: w => cnt(w, '0') % 2 === 1 && cnt(w, '2') % 2 === 0 },
  ],

  // ---------- length ----------
  'n-len3': [
    { rel: NOT, lang: 'L = { w | |w| is NOT a multiple of 3 }', pred: w => w.length % 3 !== 0 },
  ],
  '191-1b': [
    { rel: 'change the remainder', lang: 'L = { w | |w| leaves remainder 1 when divided by 3 }', pred: w => w.length % 3 === 1,
      how: 'Same 3-cycle; the accepting state moves one step along the cycle.' },
  ],
  '223-1d': [
    { rel: NOT, lang: 'L = { w | |w| does NOT leave remainder 2 when divided by 4 }', pred: w => w.length % 4 !== 2 },
  ],
  '243-1c': [
    { rel: 'swap the two conditions', lang: 'L = { w | |w| is divisible by 2 but not divisible by 3 }', pred: w => w.length % 2 === 0 && w.length % 3 !== 0,
      how: 'Still a mod-6 cycle. Accept remainders 2 and 4 (even, not a multiple of 3) instead of 3.' },
    { rel: NOT, lang: 'L = { w | |w| is not divisible by 3, or is divisible by 2 }', pred: w => !(w.length % 3 === 0 && w.length % 2 !== 0) },
  ],
  '252-1a': [
    { rel: LEAST, lang: 'L = { w | |w| ≤ 2 }  (at most 2)', pred: w => w.length <= 2,
      how: 'Same chain of states 0, 1, 2 and a dead state, but now every state before the dead state accepts.' },
    { rel: LEAST, lang: 'L = { w | |w| ≥ 2 }  (at least 2)', pred: w => w.length >= 2,
      how: 'Chain 0 → 1 → 2 and the last state loops on everything. No dead state.' },
  ],
  '223-1b': [
    { rel: 'drop “exactly”', lang: 'L = { w | |w| ≥ 3 and the 3rd symbol from the left is a }', pred: w => w.length >= 3 && w[2] === 'a',
      how: 'After a correct 3rd symbol, loop on everything instead of going to the dead state.' },
    { rel: NOT, lang: 'L = { w | |w| ≠ 3, or the 3rd symbol is not a }', pred: w => !(w.length === 3 && w[2] === 'a') },
  ],
  '232-1c': [
    { rel: NOT, lang: 'L = { w | w is NOT a palindrome of length at most 3 }', pred: w => !(w.length <= 3 && w === [...w].reverse().join('')),
      how: 'Flip the tree: every short non-palindrome accepts, and the old dead state (length > 3) becomes an accepting trap.' },
  ],

  // ---------- runs ----------
  'n-start-odd-a': [
    { rel: PAR, lang: 'L = { w | w starts with a non-zero even number of a’s }', pred: w => nzEven(lead(w, 'a')),
      how: 'The same a-counting pair. Leaving on b/c from the “odd” state now goes dead, and from the “even” state (after at least two a’s) goes to the accepting trap.' },
    { rel: SE, see: 'n-end-odd-a', how: 'Ends instead of starts: you can never know which a’s are the last, so the a-parity resets on every b or c.' },
  ],
  'n-end-odd-a': [
    { rel: PAR, lang: 'L = { w | w ends with a non-zero even number of a’s }', pred: w => nzEven(trail(w, 'a')),
      how: 'Count the current run of a’s mod 2, but the run must be non-empty, so you need 3 states: no run, odd run, even run.' },
    { rel: SE, see: 'n-start-odd-a', how: 'Starts instead of ends: the first non-a symbol decides everything, and then the DFA sits in a trap state.' },
  ],
  '253-1b': [
    { rel: PAR, lang: 'L = { w | w starts with an odd number of b’s and |w| is odd }', pred: w => lead(w, 'b') % 2 === 1 && w.length % 2 === 1 },
    { rel: SE, lang: 'L = { w | w ends with an odd number of b’s and |w| is even }', pred: w => trail(w, 'b') % 2 === 1 && w.length % 2 === 0 },
  ],
  '261-1c': [
    { rel: PAR, lang: 'L = { w | w starts with an odd number of a’s and ends with a non-zero even number of b’s }', pred: w => lead(w, 'a') % 2 === 1 && nzEven(trail(w, 'b')) },
  ],
  '251-1a': [
    { rel: PAR, lang: 'L = { w | w starts with an odd number of a’s and ends with an odd number of b’s }', pred: w => lead(w, 'a') % 2 === 1 && trail(w, 'b') % 2 === 1 },
  ],
  '233-1b': [
    { rel: PAR, lang: 'L = { w | w starts with a non-zero even number of r’s and ends with “brb” }', pred: w => nzEven(lead(w, 'r')) && w.endsWith('brb') },
    { rel: SE, lang: 'L = { w | w starts with “brb” and ends with an odd number of r’s }', pred: w => w.startsWith('brb') && trail(w, 'r') % 2 === 1 },
  ],
  '252-1b': [
    { rel: PAR, lang: 'L = { w | w starts with an odd number of 0’s and ends with “112” }', pred: w => lead(w, '0') % 2 === 1 && w.endsWith('112') },
  ],
  '232-1b': [
    { rel: PAR, lang: 'L = { w | w starts with an odd number of a’s, contains “ba” and ends with “baa” }', pred: w => lead(w, 'a') % 2 === 1 && w.includes('ba') && w.endsWith('baa') },
  ],

  // ---------- substr ----------
  'n-001': [{ rel: CONT, lang: 'L = { w | w does NOT contain 001 }', pred: w => !w.includes('001') }],
  '192-1b': [{ rel: CONT, lang: 'L = { w | w does NOT contain 0010 }', pred: w => !w.includes('0010') }],
  '202-1b': [{ rel: CONT, lang: 'L = { w | w contains 1011 }', pred: w => w.includes('1011') }],
  '232-1a': [{ rel: CONT, lang: 'L = { w | w contains “101” }', pred: w => w.includes('101') }],
  '213-1b': [{ rel: CONT, lang: 'L = { w | w contains “0121” }', pred: w => w.includes('0121') }],
  '231-1b': [{ rel: CONT, lang: 'L = { w | w contains “mnm” }', pred: w => w.includes('mnm') }],
  '182-1b': [{ rel: CONT, lang: 'L = { w | w contains the word “fear” }', pred: w => w.includes('fear') }],
  '183-1a': [
    { rel: NOT, lang: 'L = { w | w has no “11”, or has three 1’s in a row }', pred: w => !w.includes('11') || w.includes('111') },
    { rel: 'change the run length', lang: 'L = { w | w contains three consecutive 1’s but never four }', pred: w => w.includes('111') && !w.includes('1111'),
      how: 'One more state in each half: count the run up to 3 before “found”, and up to 4 before dead.' },
  ],

  // ---------- ends ----------
  '241-1b': [
    { rel: SE, lang: 'L = { w | w starts with either “01” or “10” }', pred: w => w.startsWith('01') || w.startsWith('10'),
      how: 'Starts-with is decided after 2 symbols, so it is a short tree ending in an accepting trap and a dead state.' },
    { rel: NOT, lang: 'L = { w | w does not end with “01” or “10” }  (ends with 00, 11, or |w| < 2)', pred: w => !(w.endsWith('01') || w.endsWith('10')) },
  ],
  '233-1c': [
    { rel: SD, lang: 'L = { w | the last two symbols of w are the same }', pred: w => w.length >= 2 && w[w.length - 1] === w[w.length - 2],
      how: 'Not the exact complement, because strings shorter than 2 are in neither language.' },
    { rel: SE, lang: 'L = { w | the first two symbols of w are different }', pred: w => w.length >= 2 && w[0] !== w[1] },
  ],
  '212-1': [
    { rel: SE, lang: 'L = { w | w starts with pq and ends with r }', pred: w => w.startsWith('pq') && w.endsWith('r') },
  ],

  // ---------- sce: keep start & end, flip the middle ----------
  'n-abb-bac-cac': [{ rel: CONT, lang: 'L = { w | w starts with “abb”, does NOT contain “bac”, and ends with “cac” }', pred: w => w.startsWith('abb') && !w.includes('bac') && w.endsWith('cac') }],
  '223-1a': [{ rel: CONT, lang: 'L = { w | w starts with “ab”, does NOT contain “bba”, and ends with “bb” }', pred: w => w.startsWith('ab') && !w.includes('bba') && w.endsWith('bb') }],
  '231-1c': [{ rel: CONT, lang: 'L = { w | w starts with “gh”, does NOT contain “kgh”, and ends with “gh” }', pred: w => w.startsWith('gh') && !w.includes('kgh') && w.endsWith('gh') }],
  '241-1a': [{ rel: CONT, lang: 'L = { w | w starts with “23”, does NOT contain “443”, and ends with “32” }', pred: w => w.startsWith('23') && !w.includes('443') && w.endsWith('32') }],
  '242-1b': [{ rel: CONT, lang: 'L = { w | w starts with “ab”, does NOT contain “cca”, and ends with “aba” }', pred: w => w.startsWith('ab') && !w.includes('cca') && w.endsWith('aba') }],
  '243-1b': [{ rel: CONT, lang: 'L = { w | w starts with “ab”, does NOT contain “bac”, and ends with “ba” }', pred: w => w.startsWith('ab') && !w.includes('bac') && w.endsWith('ba') }],
  '251-1b': [{ rel: CONT, lang: 'L = { w | w starts with “aab”, does NOT contain “bab”, and ends with “aa” }', pred: w => w.startsWith('aab') && !w.includes('bab') && w.endsWith('aa') }],
  '252-1c': [{ rel: CONT, lang: 'L = { w | w starts with “011”, does NOT contain “120”, and ends with “12” }', pred: w => w.startsWith('011') && !w.includes('120') && w.endsWith('12') }],
  '253-1a': [{ rel: CONT, lang: 'L = { w | w starts with “101”, does NOT contain “010”, and ends with “11” }', pred: w => w.startsWith('101') && !w.includes('010') && w.endsWith('11') }],
  '261-1a': [{ rel: CONT, lang: 'L = { w | w starts with “ab”, does NOT contain “aab”, and ends with “bab” }', pred: w => w.startsWith('ab') && !w.includes('aab') && w.endsWith('bab') }],
  '213-1c': [{ rel: CONT, lang: 'L = { w | w starts with “mn”, does NOT contain “xm”, and ends with “x” }', pred: w => w.startsWith('mn') && !w.includes('xm') && w.endsWith('x') }],
  '221-1a': [{ rel: CONT, lang: 'L = { w | w starts with “0”, does NOT contain “110”, and ends with “01” }', pred: w => w.startsWith('0') && !w.includes('110') && w.endsWith('01') }],
  '221-1b': [{ rel: CONT, lang: 'L = { w | w starts with “c”, contains neither “abc” nor “bca”, and ends with “b” }', pred: w => w.startsWith('c') && !w.includes('abc') && !w.includes('bca') && w.endsWith('b') }],
  '213-1a': [{ rel: CONT, lang: 'L = { w | w does NOT contain “zyx” and ends with “zy” }', pred: w => !w.includes('zyx') && w.endsWith('zy') }],

  // ---------- cond-end ----------
  'n-oddb-ac': [{ rel: PAR, lang: 'L = { w | w starts with a non-zero even number of b’s and ends with “ac” }', pred: w => nzEven(lead(w, 'b')) && w.endsWith('ac') }],
  '241-1c': [{ rel: ANDOR, lang: 'L = { w | w contains an odd number of b’s OR ends with “ac” }', pred: w => cnt(w, 'b') % 2 === 1 || w.endsWith('ac'),
    how: 'The same product (b-parity × suffix progress); accept every pair where either part is satisfied.' }],
  '231-1a': [{ rel: ANDOR, lang: 'L = { w | w contains an even number of a’s OR ends with “bc” }', pred: w => cnt(w, 'a') % 2 === 0 || w.endsWith('bc') }],
  '261-1b': [{ rel: PAR, lang: 'L = { w | the total number of a’s is odd and w ends with “bba” }', pred: w => cnt(w, 'a') % 2 === 1 && w.endsWith('bba') }],
  '212-2': [{ rel: CONT, lang: 'L = { w | w ends with 0 and contains “101” }', pred: w => w.endsWith('0') && w.includes('101') }],
  '243-1a': [{ rel: CONT, lang: 'L = { w | w contains “001” and ends with “11” }', pred: w => w.includes('001') && w.endsWith('11') }],
  '221-1c': [{ rel: CONT, lang: 'L = { w | w contains “xyz” and ends with “yy” }', pred: w => w.includes('xyz') && w.endsWith('yy') }],

  // ---------- same-diff ----------
  'n-same': [
    { rel: SD, see: 'n-diff', how: 'The same drawing with the double circles swapped inside each branch (the start state stays non-accepting).' },
    { rel: NOT, lang: 'L = { w | w is empty, or starts and ends with different symbols }', pred: w => !(w.length >= 1 && w[0] === w[w.length - 1]),
      how: 'The exact complement also contains ε, so the start state becomes accepting too. “Different” is not quite NOT “same”.' },
  ],
  'n-diff': [
    { rel: SD, see: 'n-same', how: 'The same drawing with the double circles swapped inside each branch.' },
  ],
  '222-1a': [
    { rel: SD, lang: 'L = { w | w starts and ends with the same symbol and |w| is even }', pred: w => w.length % 2 === 0 && w.length >= 2 && w[0] === w[w.length - 1] },
    { rel: PAR, lang: 'L = { w | w starts and ends with different symbols and |w| is odd }', pred: w => w.length % 2 === 1 && w[0] !== w[w.length - 1] },
  ],
  '242-1a': [
    { rel: PAR, lang: 'L = { w | w starts and ends with different symbols; |w| odd if it starts with a, |w| even if it starts with b }',
      pred: w => w.length >= 2 && w[0] !== w[w.length - 1] && (w[0] === 'a' ? w.length % 2 === 1 : w.length % 2 === 0) },
  ],
  '251-1c': [
    { rel: NOT, lang: 'L = { w | w is empty or contains at least two different symbols }', pred: w => new Set(w).size !== 1,
      how: 'Flip: the start (ε) and the old dead state both accept; the “only a / only b / only c” states reject.' },
  ],

  // ---------- consec ----------
  '242-1c': [
    { rel: CONT, lang: 'L = { w | w contains “aa” or “bb” }', pred: w => w.includes('aa') || w.includes('bb'),
      how: 'Exact complement: the old dead state becomes the only accepting (trap) state.' },
    { rel: ANDOR, lang: 'L = { w | w contains both “aa” and “bb” }', pred: w => w.includes('aa') && w.includes('bb') },
  ],
  '223-1c': [
    { rel: CONT, lang: 'L = { w | w has “00” or “11” as a substring }', pred: w => w.includes('00') || w.includes('11') },
  ],

  // ---------- aibj ----------
  '193-1a': [
    { rel: '> 0 ↔ ≥ 0', lang: 'L = { aᵐbⁿ | m, n ≥ 0 }  (= a*b*)', pred: w => /^a*b*$/.test(w),
      how: 'No minimum any more: the start state accepts (ε), and both the a-phase and b-phase states accept.' },
    { rel: 'swap the order', lang: 'L = { bᵐaⁿ | m, n > 0 }', pred: w => /^b+a+$/.test(w) },
  ],
  '232-1d': [
    { rel: PAR, lang: 'L = { aⁱbʲ | i ≥ 0, j ≥ 0, i + j is even }', pred: w => /^a*b*$/.test(w) && w.length % 2 === 0 },
  ],
  '253-1c': [
    { rel: PAR, lang: 'L = { pⁱqʲ | i > 1, j > 0, i + j is odd }', pred: w => /^p*q*$/.test(w) && lead(w, 'p') > 1 && trail(w, 'q') > 0 && w.length % 2 === 1 },
  ],

  // ---------- binary ----------
  'n-div3': [
    { rel: NOT, lang: 'L = { w | w is a binary number NOT divisible by 3 }', pred: w => !(w.length === 0 || parseInt(w, 2) % 3 === 0),
      how: 'Same 3 remainder states; accept remainders 1 and 2.' },
  ],
  '222-1d': [
    { rel: ANDOR, lang: 'L = { w | w is a binary number divisible by 3 AND ends with “011” }', pred: w => (w.length === 0 || parseInt(w, 2) % 3 === 0) && w.endsWith('011') },
  ],
};

// Per-type mirror rules, shown at the top of each type section.
export const typeMirrors = {
  count: [
    '<b>even ↔ odd</b>, <b>divisible ↔ not divisible</b>: the same cycle, only the double circles move.',
    '<b>at least n ↔ at most n</b>: the same chain 0 … n. “At least” loops on the last state; “at most” sends one more to a dead state.',
    'NOT(at least n) = <b>at most n − 1</b>. NOT(at most n) = <b>at least n + 1</b>.',
  ],
  product: [
    '<b>AND ↔ OR</b>: the same square of pairs. AND accepts the corners where both parts hold; OR accepts every corner where at least one does.',
    '<b>De Morgan</b>: NOT(A and B) = NOT A or NOT B; NOT(A or B) = NOT A and NOT B. Flip each part’s parity and swap and/or.',
  ],
  length: [
    'Remainder questions: the same cycle; move or flip the accepting states.',
    '<b>|w| = k</b> → chain + dead state. <b>|w| ≤ k</b> → same chain, all states accept. <b>|w| ≥ k</b> → no dead state; the last state loops.',
  ],
  runs: [
    '<b>odd run ↔ even run</b>: same counting pair. Remember that “even” here means non-zero even, so 0 a’s is NOT accepted.',
    '<b>starts ↔ ends</b>: “starts with” is decided early, then the DFA sits in a trap. “Ends with” is never decided: every new symbol can change the answer, so there are back-edges instead of traps.',
  ],
  substr: [
    '<b>contains ↔ does not contain</b> is an exact complement: build the “contains” DFA (with its back-edges), then swap accepting and non-accepting states.',
    'The “found” state of “contains” loops on everything and accepts. In “does not contain” that same state is the dead state.',
  ],
  ends: [
    '<b>ends with ↔ starts with</b>: starts-with is a short tree with an accepting trap and a dead state; ends-with needs back-edges.',
    'NOT(ends with x) also contains every string shorter than x.',
  ],
  sce: [
    'Mirror: keep the start and the end, but <b>does NOT contain</b> the middle. The start/end chain stays, and the contains part becomes a “never complete Y” tracker (Type 5).',
    'The full complement NOT(starts X and contains Y and ends Z) = does not start with X, OR does not contain Y, OR does not end with Z.',
  ],
  'cond-end': [
    'Flip just one part: odd ↔ even, contains ↔ does not contain, or AND ↔ OR. The product stays the same size; only the accepting pairs change.',
  ],
  'same-diff': [
    '<b>same ↔ different</b>: the same branches; swap the double circles inside each branch. ε stays rejected in both, so neither is the exact complement of the other.',
  ],
  consec: [
    '“Neither aa nor bb” ↔ “contains aa or bb”: exact complement. The dead state becomes the only accepting state.',
  ],
  aibj: [
    '<b>&gt; 0 ↔ ≥ 0</b>: remove the “must see one” chain states; ε and single-block strings start being accepted.',
    '<b>i + j even ↔ odd</b>: same parity bit, flip which parity accepts.',
  ],
  binary: [
    'Divisible ↔ not divisible: same remainder states, accept every non-zero remainder.',
  ],
};
