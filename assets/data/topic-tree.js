// NFA tree (Q3): types + every past question (machines live in nfa-data.js).
window.TOPIC = {
  page: 'tree',
  types: [
    {
      key: 'guess', n: 1, title: 'Guessing NFAs (Σ-loop on the start state)',
      tag: 'wide trees',
      cue: 'The start state loops on every symbol and also has edges that leave it: “A –0,1→ A”, “A –0→ B”, “q0 –1→ q1”. Most Q3s since 2020 look like this.',
      recipe: [
        'Root = the start state (level 0).',
        'Level i+1: for every node at level i, draw one child for <b>every</b> edge on the i-th symbol. The loop gives a child equal to itself.',
        'A node with no edge for the next symbol: mark ✗, the branch dies.',
        'After the last symbol: the string is <b>accepted</b> if <b>any</b> leaf is an accept state (✓).',
        'Conclusion: write one accepting path, e.g. A –1→ A –1→ F –0→ F, or say “no leaf is an accept state → rejected”.',
      ],
      tricks: [
        'The start loop is copied on every level, so the leftmost branch is always “still at the start”.',
        'Draw level by level and keep each level on one horizontal line. Examiners check the levels.',
        'You may stop a branch as soon as it dies. You do not need to draw anything below ✗.',
        'Sanity check with sets: the states on level i of the tree = the active set after i symbols (the table under each tree).',
      ],
    },
    {
      key: 'cycle', n: 2, title: 'NFAs with cycles between states',
      tag: 'branches come back',
      cue: 'No full Σ-loop on the start, but edges go back and forth (b –1→ a, q2 –b→ q0, …), so branches can return to earlier states.',
      recipe: [
        'Same tree method: one child per matching edge, level by level.',
        'Several nodes on the same level can be the same state. Draw them all (the tree does not merge them).',
        'Watch for states with several edges on the same symbol (e.g. a –0→ a and a –0→ b). Each one is a separate child.',
      ],
      tricks: [
        'If the tree gets big, check with the active-set table first so you know the answer before drawing.',
        'If an accept state appears in the middle but the string continues, that is not acceptance. Keep going.',
      ],
    },
    {
      key: 'eps', n: 3, title: 'ε-NFA trees',
      tag: 'ε-edges stay on the same level',
      cue: '“Show with the help of ε-NFA-tree whether … is accepted” or an NFA figure with ε-edges.',
      recipe: [
        'Before reading each symbol, expand every node’s <b>ε-children</b> (label the edge ε). These are on the <b>same</b> input position.',
        'Then read the symbol from every node (original and ε-children).',
        'After the last symbol, still follow ε-edges: an ε-move can reach an accept state.',
        'Do not follow an ε-cycle forever. Stop when a state repeats on the same ε-path.',
      ],
      tricks: [
        'Equivalent set method: active set = ε-closure(move(previous set, symbol)). Start with ε-closure(start).',
        'Draw ε-edges dashed or label them “ε” clearly so the marker sees they do not consume input.',
        'Edges labelled “0, ε” are two edges: one reads 0 and one is an ε-move.',
      ],
    },
    {
      key: 'hat', n: 4, title: 'δ̂ (extended transition function) / “show the input process”',
      tag: 'the set method',
      cue: '“Compute δ̂ for the string 00101 (first two steps are done for you)”, “find out if the strings are accepted, show the input process”.',
      recipe: [
        'δ̂(q₀, ε) = {q₀} (for an ε-NFA: ECLOSE(q₀)).',
        'δ̂(q₀, wa) = ∪ δ(p, a) for every p ∈ δ̂(q₀, w). Apply the transition to <b>every</b> state in the current set and take the union.',
        'Write one line per prefix: δ̂(q₀, 0), δ̂(q₀, 00), δ̂(q₀, 001), …',
        'Accepted ⇔ the final set contains an accept state.',
      ],
      tricks: [
        'This is exactly the table shown under every tree on this page. Use it to check your trees.',
        'If the set becomes ∅, every later set is ∅ too, so the string is rejected.',
        'A symbol not used anywhere in the NFA (like c in Summer 2019) immediately gives ∅.',
      ],
    },
  ],
  questions: {
    'w-ends01': { type: 'guess', kind: 'tree', worked: true, src: 'Worked example', nfa: 'ends01', strings: ['0101', '110'],
      q: 'NFA for “ends with 01”: is 0101 accepted? Is 110?' },
    '202-3b': { type: 'guess', ref: '202-3b' }, '212-5': { type: 'guess', ref: '212-5' },
    '213-3': { type: 'guess', ref: '213-3' }, '222-3': { type: 'guess', ref: '222-3' },
    '223-3': { type: 'guess', ref: '223-3' }, '243-3': { type: 'guess', ref: '243-3' },
    '231-3': { type: 'guess', ref: '231-3' }, '233-3': { type: 'guess', ref: '233-3' },
    '221-3': { type: 'cycle', ref: '221-3' }, '232-3': { type: 'cycle', ref: '232-3' },
    '241-3': { type: 'cycle', ref: '241-3' }, '242-3': { type: 'cycle', ref: '242-3' },
    'w-eps': { type: 'eps', kind: 'tree', worked: true, src: 'Worked example', nfa: 'wiki', strings: ['00', '0110'],
      q: 'ε-NFA tree: are 00 and 0110 accepted?' },
    '251-3': { type: 'eps', ref: '251-3' }, '252-3': { type: 'eps', ref: '252-3' },
    '253-3': { type: 'eps', ref: '253-3' }, '261-3': { type: 'eps', ref: '261-3' },
    '193-2a': { type: 'hat', ref: '193-2a' }, '191-5b': { type: 'hat', ref: '191-5b' }, '192-5': { type: 'hat', ref: '192-5' },
  },
};
