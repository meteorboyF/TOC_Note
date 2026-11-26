// NFA / ε-NFA → DFA conversion (Q4/Q5): types + every past question (machines in nfa-data.js).
window.TOPIC = {
  page: 'conv',
  types: [
    {
      key: 'nfa-dia', n: 1, title: 'NFA → DFA, NFA given as a diagram',
      tag: 'subset construction',
      cue: '“Convert the following NFA to an equivalent DFA” with a figure and no ε-edges.',
      recipe: [
        '<b>Step 0:</b> write the NFA’s transition table from the figure (one row per state, a <b>set</b> in each cell, ∅ if no edge). Most mistakes happen here.',
        'DFA start state = <b>{q₀}</b>.',
        'For each DFA row S and symbol a: <b>δ\'(S, a) = ∪ δ(p, a)</b> for every p ∈ S (union of the NFA table rows).',
        'Any set not seen before becomes a <b>new row</b>. Continue until no new sets appear.',
        '∅ appears → add the dead state ∅ with ∅ on every symbol.',
        'Accept states = every set containing an NFA accept state (mark *). Then draw the diagram.',
      ],
      tricks: [
        'Keep the states inside each set in a fixed order so repeats are easy to spot.',
        'Only reachable subsets go in the table. Never list all 2ⁿ subsets unless asked.',
        '“Show only the transition table” (Fall 2025, Spring 2026) means the diagram is not needed. Still mark → and *.',
        'Check: number of DFA rows = number of circles in your diagram, and every circle has one edge per symbol.',
      ],
    },
    {
      key: 'nfa-tab', n: 2, title: 'NFA → DFA, NFA given as a table',
      tag: 'same method, no drawing to read',
      cue: 'The NFA is given as a transition table (→ marks the start, * marks accept states).',
      recipe: [
        'Copy the table, and note the start state (→) and the accept states (*).',
        'Same subset construction: start {start}, union of rows, new sets become new rows.',
        'Sets get big quickly. Write them in alphabetical order and compare carefully.',
      ],
      tricks: [
        'A set containing ANY *-state is accepting.',
        'For the diagram, give the big sets short names (A, B, C…) and write a legend: A = {a}, B = {a,b,d}, …',
      ],
    },
    {
      key: 'enfa-dia', n: 3, title: 'ε-NFA → DFA, ε-NFA given as a diagram',
      tag: 'move, then ε-closure',
      cue: 'The figure has ε-edges (sometimes written ∈ or Є, or on the same edge as a symbol: “0, ε”).',
      recipe: [
        '<b>Step 1:</b> ε-closure table: ECLOSE(q) for every state (often asked as part (a), 2 marks).',
        '<b>Step 2:</b> DFA start state = <b>ECLOSE(q₀)</b>.',
        'For each row S and symbol a: <b>move</b> (union of δ(p, a) for p ∈ S), <b>then close</b>: δ\'(S, a) = ECLOSE(move).',
        'New sets → new rows. ∅ → dead state.',
        'Accept states = sets containing an NFA accept state. The DFA has no ε column.',
      ],
      tricks: [
        'An edge labelled “0, ε” is two edges: a 0-edge and an ε-edge.',
        'Do not close before moving (each row is already closed), and never forget to close after moving.',
        'Because of the closure, the start set may already contain an accept state. Then the DFA accepts ε: mark the start row with *.',
        'Write each cell as: δ\'({1,2,3}, 0) = ECLOSE({2,4}) = {2,3,4}. This earns step marks.',
      ],
    },
    {
      key: 'enfa-tab', n: 4, title: 'ε-NFA → DFA, ε-NFA given as a table',
      tag: 'there is an ε column',
      cue: 'Table with an ε column (Fall 2018, Spring 2019), usually “(a) compute the ε-closure of each state, (b) convert”.',
      recipe: [
        'ε-closure of each state from the ε column. Follow chains: Q2 →ε Q4 →ε Q0 →ε Q1 puts all of them in ECLOSE(Q2).',
        'Then exactly as in type 3: start = ECLOSE(start), each cell = ECLOSE(union of moves).',
      ],
      tricks: [
        'The ε column is used only for closures. It never becomes a column of the DFA.',
      ],
    },
  ],
  questions: {
    'w-ends01': { type: 'nfa-dia', kind: 'conv', worked: true, src: 'Worked example', nfa: 'ends01',
      q: 'Convert the NFA for “ends with 01” to a DFA.' },
    '253-4': { type: 'nfa-dia', ref: '253-4' }, '233-4': { type: 'nfa-dia', ref: '233-4' },
    '231-4': { type: 'nfa-dia', ref: '231-4' }, '223-4': { type: 'nfa-dia', ref: '223-4' },
    '221-4': { type: 'nfa-dia', ref: '221-4' }, '213-4': { type: 'nfa-dia', ref: '213-4' },
    '232-4': { type: 'nfa-tab', ref: '232-4' },
    'w-eps': { type: 'enfa-dia', kind: 'conv', worked: true, src: 'Worked example', nfa: 'wiki',
      q: 'Convert the ε-NFA (Fall 2025 Q3 / Summer 2023 Q5) to a DFA.' },
    '261-4': { type: 'enfa-dia', ref: '261-4' }, '252-4': { type: 'enfa-dia', ref: '252-4' },
    '251-4': { type: 'enfa-dia', ref: '251-4' }, '243-4': { type: 'enfa-dia', ref: '243-4' },
    '242-4': { type: 'enfa-dia', ref: '242-4' }, '241-4': { type: 'enfa-dia', ref: '241-4' },
    '232-5': { type: 'enfa-dia', ref: '232-5' }, '223-5': { type: 'enfa-dia', ref: '223-5' },
    '212-6': { type: 'enfa-dia', ref: '212-6' }, '202-3a': { type: 'enfa-dia', ref: '202-3a' },
    '193-4': { type: 'enfa-dia', ref: '193-4' }, '192-4': { type: 'enfa-dia', ref: '192-4' },
    '182-4': { type: 'enfa-dia', ref: '182-4' },
    '191-4': { type: 'enfa-tab', ref: '191-4' }, '183-4': { type: 'enfa-tab', ref: '183-4' },
  },
};
