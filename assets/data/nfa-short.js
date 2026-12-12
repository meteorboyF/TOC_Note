// NFA Short: one compact lesson per type. The questions come from topic-nfa.js
// (already machine-verified); this file only picks them and adds the pattern.
window.TOPIC_SHORT = {
  full: 'nfa.html',
  finder: [
    ['ends with / contains one word, “k-th symbol from the end”, odd/even binary value', 'pattern'],
    ['starts with X, contains Y, ends with Z (one option each)', 'sce'],
    ['the same, but with “or” inside a part: starts with X or Y, contains A or B or C …', 'alt'],
    ['two whole conditions joined by OR', 'union'],
    ['starts and ends with the same / different symbol, maybe with a length rule', 'ends-same'],
    ['“every X is followed by Y”', 'rule'],
    ['length at most k, aⁱbʲ with parities', 'count'],
    ['Σ = all letters or digits, story questions (years, GPA, words)', 'story'],
  ],
  types: {
    pattern: {
      shape: 'A start state with a <b>Σ-loop</b>, then a <b>straight chain</b> spelling the word. No back-edges.',
      remember: 'Nothing clever. The NFA <b>guesses</b> where the word begins, and wrong guesses just die.',
      rules: [
        '<b>Ends with w</b>: the last chain state accepts with <b>no loop</b>.',
        '<b>Contains w</b>: the last chain state accepts <b>with a Σ-loop</b>.',
        '<b>k-th from the end is a</b>: an a-edge, then k−1 edges labelled Σ, ending in the accept state.',
        '<b>Contains X or Y</b>: one chain per word, all leaving the same start state and joining one accept state.',
        'Odd binary value = ends with 1. Even value = ends with 0.',
      ],
      picks: [
        { id: '242-2c', teaches: 'Positions from the end: guess “this a is the 3rd from last”, then exactly two more symbols (b or c, then anything).' },
        { id: '202-2b', teaches: 'Two “contains” chains sharing one looping start and one looping accept state.' },
      ],
    },
    sce: {
      shape: '<b>S chain</b> (no loop on the start) → Σ-loop → <b>C chain</b> → Σ-loop → <b>E chain</b> (its last state is the only accept state, no loop).',
      remember: 'Which part you are in. Loops only on the “waiting” states, never inside a chain.',
      rules: [
        'Draw the three blocks first, then fill them in.',
        '<b>Overlap shortcuts:</b> if the end of S can start C, add an edge from inside the S chain straight into the C chain. Do the same for C → E.',
        'If one word can satisfy several parts at once (mxn, mxn, mxn), the S chain can jump straight to accept.',
        'Test the shortest accepted string. It uses the shortcuts (abbacac).',
      ],
      picks: [
        { id: 'n-sce', teaches: 'The full S → C → E build with both overlap shortcuts. Every question of this type is a smaller copy.' },
        { id: '213-2c', teaches: 'The overlap trap: the same word for all three parts, so “mxn” alone is accepted.' },
      ],
    },
    alt: {
      shape: 'The same three blocks as S/C/E, but each <b>option</b> is its own chain. Options of one part share a start state and an end state.',
      remember: 'Which part you are in. The chains in one part run side by side.',
      rules: [
        'Start part: the chains for X and Y both leave q0 and enter one “start done” state.',
        'Contains part: the chains for A, B, C leave the waiting state and enter one “found” state (Σ-loop on both).',
        'End part: the chains for P and Q enter the <b>one</b> accept state. Different lengths are fine.',
        '“Does not start with x” = starts with any <b>other</b> symbol: one single-symbol option per other symbol.',
      ],
      picks: [
        { id: '242-2a', teaches: 'Options everywhere: 2 starts, 3 contains, 2 endings, all merged into shared states.' },
        { id: '243-2a', teaches: 'A “does not start with” part turned into ordinary options, plus options in contains and ends.' },
      ],
    },
    union: {
      shape: 'Two small machines side by side. A <b>new start state</b> with an <b>ε-edge</b> to each of them.',
      remember: 'Which condition you are trying to satisfy. The NFA guesses at the start.',
      rules: [
        'Build each condition as its own NFA (or DFA), then join them with ε.',
        'Without ε: copy each machine’s first edges onto one shared start state.',
        'Every accept state of both machines stays accepting.',
        'Never put a Σ-loop on the shared start if a branch needs “starts with”.',
      ],
      picks: [
        { id: '182-3c', teaches: 'Two counting machines (at least two 0s; exactly two 1s) joined by ε.' },
        { id: '261-2a', teaches: 'Branch on the first symbol, each branch with its own ending rule. Includes the one-letter string “c”.' },
      ],
    },
    'ends-same': {
      shape: 'q0 <b>branches on the first symbol</b>. Each branch loops, then guesses the last symbol with an edge into a final accept state that has no outgoing edges.',
      remember: 'The first symbol (which branch), plus the length mod k if the question asks for it.',
      rules: [
        'Same: the final edge carries the <b>same</b> symbol as the branch. Different: any other symbol.',
        'Length condition: the branch is a k-cycle (every symbol moves on). The final edge must leave from the state that makes the length right.',
        'Different rules per branch: build each branch on its own.',
        'Length ≥ 2 means a single symbol is <b>not</b> accepted, so there is no direct accept edge from q0.',
      ],
      picks: [
        { id: '221-2a', teaches: 'The basic branch-and-guess shape.' },
        { id: '253-2b', teaches: 'Each branch counts a different length (mod 3 for x, mod 2 for y and z). The hardest version.' },
      ],
    },
    rule: {
      shape: 'A few states for <b>how close you are to breaking the rule</b>. From the “must see Y now” state, only Y has an edge.',
      remember: 'Whether you still owe a symbol (just saw 00, so a 1 must come).',
      rules: [
        '“Followed by” means <b>immediately</b> next: 001 is fine, 000 is not.',
        'Anything other than the owed symbol simply has <b>no edge</b>, so that branch dies.',
        'A state that still owes a symbol is <b>not</b> accepting (the string can’t end there).',
        'Extra conditions (starts with a, even length) are a chain in front or a parity bit.',
      ],
      picks: [
        { id: '243-2c', teaches: 'Owing a 1 after 00, and why ending on 00 rejects.' },
        { id: '261-2b', teaches: 'A rule combined with length parity: (parity × owe-a-0) states.' },
      ],
    },
    count: {
      shape: 'Chains for length limits. Phases with parity for aⁱbʲ.',
      remember: 'The length so far, or (phase, parity).',
      rules: [
        'Length ≤ k: a chain of k+1 states, <b>all accepting</b>, each edge labelled with all of Σ.',
        'aⁱbʲ: parity of i in the a-phase, parity of j in the b-phase. An a after a b gets no edge.',
        'Zero is even: in “i odd, j even” the string “a” is accepted.',
      ],
      picks: [
        { id: '192-2a', teaches: 'A length-limit chain where every state accepts.' },
        { id: '251-2c', teaches: 'Two phases, each with its own parity.' },
      ],
    },
    story: {
      shape: 'Group the symbols that behave the same into one edge label (“others”, “odd digits”), then use one of the shapes above.',
      remember: 'The same as the underlying type, but the edges carry groups of symbols.',
      rules: [
        '“Does not contain w”: an NFA can’t just flip accept states. Build the DFA for “contains”, then flip it.',
        'Number rules (divisible by 4, every 4 years from 2002): look only at the last two digits.',
        '“Contains A and B”: two branches, A then B and B then A.',
        'Write a legend under the diagram for each symbol group.',
      ],
      picks: [
        { id: '191-2a', teaches: '“Does not contain main” on 26 letters: build the DFA, group the letters, remove the found state.' },
        { id: '183-2c', teaches: 'Divisibility by 4 using only the last two digits, guessed with a Σ-loop.' },
      ],
    },
  },
};
