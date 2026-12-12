// DFA Short: one compact lesson per type. The questions themselves come from
// dfa-data.js (already built and machine-verified); this file only picks them
// and adds the pattern you need to remember.
window.DFA_SHORT = {
  count: {
    shape: 'A row of counter states: q0 → q1 → q2 → … on the counted symbol. Every other symbol is a self-loop.',
    remember: 'How many of the symbol you have seen, but only as far as the question cares.',
    rules: [
      '<b>mod k</b> (even, odd, divisible by k): k states in a <b>cycle</b>. The last state goes back to q0.',
      '<b>at least k</b>: k + 1 states in a chain. The last state <b>loops on itself</b> (once you have k, more is fine).',
      '<b>at most k</b>: k + 1 states in a chain, then a <b>dead state</b> for the (k + 1)-th one.',
      'Two counts at once (at least two a’s AND at most one b) give a <b>grid</b>: one count across and one down.',
    ],
    picks: [
      { id: '183-1b', teaches: 'The mod-k cycle: 3 states, a moves round the cycle, b loops. Zero a’s counts as divisible, so the start state accepts.' },
      { id: '222-1b', teaches: 'At least and at most together: a-count capped at 2 across × b-count 0/1 down, plus a dead state for the second b.' },
    ],
  },
  product: {
    shape: 'A grid. One condition’s states go across, the other’s go down. Each symbol moves you along its own direction.',
    remember: 'Both conditions at once, as a pair (state of A, state of B).',
    rules: [
      'Number of states = (states of A) × (states of B). Two parities give a 2 × 2 square.',
      '<b>AND</b>: accept only the corner where <b>both</b> are true.',
      '<b>OR</b>: accept every state where <b>at least one</b> is true (a whole row plus a whole column).',
      'The diagram is <b>identical</b> for AND and OR. Only the double circles move.',
      'A symbol that neither condition counts (like c) is a self-loop on every state.',
    ],
    picks: [
      { id: '182-1a', teaches: 'AND: odd 0’s × even 1’s. 0 moves across, 1 moves down. Exactly one accepting corner.' },
      { id: '192-1a', teaches: 'OR: the same square with three accepting states, plus an extra symbol c that loops everywhere.' },
    ],
  },
  length: {
    shape: 'Every symbol takes the same edge, so the edges are labelled with all of Σ. A cycle for “mod n”, a chain ending in a dead state for “exact length”.',
    remember: 'The length so far (mod n), or the position you are at.',
    rules: [
      '<b>|w| mod n</b>: an n-state cycle. Accept the state(s) with the right remainder.',
      'Two divisibility conditions: use one cycle of length lcm, e.g. “÷3 but not ÷2” means length mod 6 = 3.',
      '<b>Exact length k</b>: chain q0 … qk, then dead. <b>Length ≥ k</b>: the last state loops.',
      '<b>“The 3rd symbol is a”</b>: positions 1 and 2 accept anything, position 3 splits (a goes on, the others go to dead).',
    ],
    picks: [
      { id: '243-1c', teaches: 'Two mod conditions combined into one 6-cycle. Only remainder 3 accepts.' },
      { id: '223-1b', teaches: 'Position counting with a dead state: exact length and a fixed symbol at one position.' },
    ],
  },
  runs: {
    shape: 'A short counter for the <b>first block</b> of the symbol. The first different symbol leaves it and enters the “rest of the string” part.',
    remember: 'The parity of the leading run while you are still in it, then whatever the ending needs.',
    rules: [
      '“Starts with an odd number of a’s” means the <b>first block</b> of a’s has odd length. Once another symbol arrives, that block is finished and fixed.',
      'If the block ends with the wrong parity, go to a dead state. Even parity needs care: is zero allowed?',
      '“Ends with an odd number of b’s”: track the parity of the <b>current</b> b-run. Any other symbol resets it.',
      'Combine the two as a chain: the start part first, then hand over to an ending tracker.',
    ],
    picks: [
      { id: '251-1a', teaches: 'Leading even a-block + trailing even (non-zero) b-block: start counter, then a run tracker that resets on a.' },
      { id: '232-1b', teaches: 'Leading even a-block + “contains ba, ends with baa”. The ending already contains ba, so one condition disappears.' },
    ],
  },
  substr: {
    shape: 'A chain of |p| + 1 states: “matched 0, 1, 2, … letters of p”. The last state is an <b>accepting trap</b>.',
    remember: 'The longest part of the pattern that the string currently ends with.',
    rules: [
      'Correct letter: go one step forward. Wrong letter: <b>don’t just go back to q0</b>. Go to the longest prefix of p that the string now ends with (box method).',
      '<b>Does NOT contain</b>: build “contains”, then flip the accept states. The trap becomes a dead state, and every other state accepts.',
      '<b>Exactly two consecutive 1’s</b> = contains 11 AND not 111. A third 1 in a row goes to dead.',
    ],
    picks: [
      { id: '202-1b', teaches: 'Fallbacks on 1011 (1010 → go to “10”, not q0), then complement into “does not contain”.' },
      { id: '183-1a', teaches: 'Contains but limited: reaching 11 accepts, a third 1 kills the string.' },
    ],
  },
  ends: {
    shape: 'Like the substring chain, but the last state is <b>not</b> a trap. Every edge out of it falls back.',
    remember: 'How much of the ending you are currently in the middle of matching.',
    rules: [
      'The final state accepts, but the next symbol can take you out of it again (the string must <b>end</b> there).',
      'Several endings (01 or 10): it is often easier to remember the last two symbols directly.',
      '“Starts with r and ends with pq”: check the first symbol (wrong goes to dead), then run an “ends with pq” tracker.',
    ],
    picks: [
      { id: '241-1b', teaches: 'Two endings at once: remember the last two symbols. 01 and 10 accept.' },
      { id: '212-1', teaches: 'A fixed start check in front of a suffix tracker.' },
    ],
  },
  sce: {
    shape: 'Three parts in a row: <b>S chain</b> (any mistake goes to dead) → <b>C chain</b> (fallbacks) → <b>E tracker</b> (fallbacks, the final state not a trap).',
    remember: 'Which part you are in, and how much of the current word is matched.',
    rules: [
      '<b>Overlap S → C</b>: the end of S can be the start of C (abb + bac share “b”). Jump straight into the C chain.',
      '<b>Overlap C → E</b>: the end of C can be the start of E (bac + cac share “c”).',
      'Once C is found, mistakes inside E fall back inside <b>E only</b>. You never lose “C found”.',
      '“Contains X or Y”: track both words in the C part, and finish when either one completes.',
      'Test the shortest accepted string. It usually uses both overlaps (abbacac).',
    ],
    picks: [
      { id: 'n-abb-bac-cac', teaches: 'The full chain with both overlaps. If you can draw this one, you can draw every S/C/E question.' },
      { id: '221-1b', teaches: 'C is “abc or bca”: two words matched at the same time in the middle part.' },
    ],
  },
  'cond-end': {
    shape: 'A product of (the condition’s states) × (the ending tracker), then merge the states that behave the same.',
    remember: 'The condition (parity, or not-contain progress) and how far into the ending you are.',
    rules: [
      'Write down the pairs (condition, ending progress) and draw edges for each symbol.',
      'Accept the pair where the condition is true <b>and</b> the ending is complete.',
      'Merge: if a symbol always resets the ending (like b in “ends with ac”), several pairs collapse into one.',
      'Not-contain + ends with: the forbidden word goes to dead, and the ending tracker runs on top.',
    ],
    picks: [
      { id: '241-1c', teaches: 'Parity × ending: b flips the parity and breaks “ac”, so the grid shrinks to 4 states.' },
      { id: '221-1c', teaches: 'Not-contain “xyz” × ends with “yy”: a dead state plus an ending tracker sharing the same states.' },
    ],
  },
  'same-diff': {
    shape: 'The start state branches on the <b>first symbol</b>. Each branch is a small machine asking “is the last symbol the same as the first?”',
    remember: 'The first symbol (which branch you are in) and the last symbol.',
    rules: [
      'Each branch has two states: “last = first” and “last ≠ first”.',
      '<b>Same</b>: accept “last = first” (a single symbol counts). <b>Different</b>: accept “last ≠ first”.',
      'Extra length condition: double each branch (× even/odd length).',
      'Different rules per branch (even if it starts with a, odd if it starts with b): the two branches are independent, so build each one on its own.',
    ],
    picks: [
      { id: 'n-same', teaches: 'The basic branching: two branches with two states each.' },
      { id: '242-1a', teaches: 'Each branch gets its own length rule: the hardest version of this type.' },
    ],
  },
  consec: {
    shape: 'Remember just the last symbol. A repeat goes to dead.',
    remember: 'The previous symbol.',
    rules: [
      'States: start, “last was a”, “last was b”, dead.',
      'The same symbol twice in a row goes to dead. A different symbol switches state.',
      'Mirror: “contains aa or bb” is the same DFA with the accept states flipped.',
    ],
    picks: [
      { id: '242-1c', teaches: 'The whole pattern in 4 states.' },
    ],
  },
  aibj: {
    shape: 'Phase 1 reads a’s, phase 2 reads b’s. <b>An a after a b goes to dead.</b> Add counters inside each phase.',
    remember: 'Which phase you are in, plus whatever count the condition needs.',
    rules: [
      'aⁱbʲ means all a’s come first. “ba” anywhere is impossible, so send it to dead.',
      'i > 1, j > 0 and so on: a short chain inside each phase for the minimum counts.',
      'i + j odd/even is just the parity of the total length. Carry one parity bit across both phases.',
    ],
    picks: [
      { id: '253-1c', teaches: 'Minimum counts (i > 1, j > 0) + total-length parity + dead on p after q.' },
      { id: '232-1d', teaches: 'Phase × parity with i, j ≥ 0, so ε and single blocks need care.' },
    ],
  },
  binary: {
    shape: 'One state per remainder 0 … k−1. Reading a bit doubles the value and adds the bit.',
    remember: 'The value read so far, mod k.',
    rules: [
      'From remainder r on bit b go to <b>(2r + b) mod k</b>.',
      'Start in remainder 0. Accept remainder 0 for “divisible by k”.',
      'Combined with an ending (OR ends with 011): take the product with an ending tracker, then merge.',
    ],
    picks: [
      { id: 'n-div3', teaches: 'The remainder rule on 3 states. Memorise this table.' },
      { id: '222-1d', teaches: 'Remainder × ending tracker with OR: what a product looks like after merging.' },
    ],
  },
};

// keyword → type finder shown at the top of the page
window.DFA_SHORT_FINDER = [
  ['even / odd / divisible by k / at least / at most <i>of one symbol</i>', 'count'],
  ['two counts joined by AND / OR', 'product'],
  ['|w| mod n, exact length, “the k-th symbol is …”', 'length'],
  ['starts / ends with an odd or even <i>number of</i> a’s', 'runs'],
  ['contains / does not contain a word, exactly two consecutive', 'substr'],
  ['ends with … (last two symbols, one of several endings)', 'ends'],
  ['starts with X, contains Y, ends with Z', 'sce'],
  ['a count or not-contain <i>and</i> ends with …', 'cond-end'],
  ['starts and ends with the same / different symbol', 'same-diff'],
  ['no two consecutive …, neither 00 nor 11', 'consec'],
  ['aⁱbʲ with conditions on i, j', 'aibj'],
  ['binary number divisible by k', 'binary'],
];
