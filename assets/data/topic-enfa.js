// ε-NFA & ε-closure: types + every past question.
(function () {
  const ends = (w, xs) => xs.some(x => w.endsWith(x));
  const starts = (w, xs) => xs.some(x => w.startsWith(x));
  const has = (w, xs) => xs.some(x => w.includes(x));
  const sce = (S, C, E) => w => (!S.length || starts(w, S)) && (!C.length || has(w, C)) && (!E.length || ends(w, E));

  window.TOPIC = {
    page: 'enfa',
    types: [
      {
        key: 'chain', n: 1, title: 'ε-closure — follow ε-chains',
        tag: '“compute the ε-closure of each state”',
        cue: 'Part (a) of most ε-NFA questions: “Compute / write down the ε-closure of each state” (2 marks).',
        recipe: [
          'For each state q, start with {q}. A state is always in its own closure.',
          'Add every state reachable by one ε-edge, then by ε-edges from those, and so on (follow the chain).',
          'Stop when nothing new can be added. Write ECLOSE(q) = {…} for <b>every</b> state, even when it is just {q}.',
        ],
        tricks: [
          'Only ε-edges. A “0, ε” edge counts (its ε part), a plain 0-edge does not.',
          'Direction matters: q –ε→ r puts r in ECLOSE(q), not q in ECLOSE(r).',
          'Work backwards from the end of a chain: if ECLOSE(r) is known and q –ε→ r, then ECLOSE(q) = {q} ∪ ECLOSE(r).',
        ],
      },
      {
        key: 'cycle', n: 2, title: 'ε-closure — ε-cycles',
        tag: 'states that reach each other',
        cue: 'Two (or more) states connected by ε in both directions, e.g. B –ε→ C and C –ε→ B.',
        recipe: [
          'All states on an ε-cycle have the <b>same</b> closure. Compute it once.',
          'Then add whatever the cycle reaches by further ε-edges.',
        ],
        tricks: [
          'Do not loop forever: once a state is in the set, do not add it again.',
          'In the conversion, an ε-cycle means those states always appear together in DFA sets.',
        ],
      },
      {
        key: 'design', n: 3, title: 'Designing with ε',
        tag: 'glue machines together',
        cue: '“Design an ε-NFA … use ε as much as you can”, “zero or more a’s followed by zero or more b’s …”, or starts/contains/ends questions marked ε-NFA.',
        recipe: [
          'Build each part as its own small machine (a loop for a*, a chain for a word).',
          'Glue the parts with ε-edges: end of part 1 –ε→ start of part 2.',
          'For “or” between options: a hub state with ε-edges to each option’s chain.',
          'ε-edges cost nothing, so use them to keep each part clean.',
        ],
        tricks: [
          'a*b*c*: three states, each looping on its letter, joined by ε. The last one is accepting, and the first too through ε-closure.',
          'In the sample strings of Fall 2025 / Spring 2026 the paper writes ε inside the strings (yzεzxy…). ε is not a symbol you read. Just ignore it when testing.',
        ],
      },
      {
        key: 're', n: 4, title: 'Regular expression → ε-NFA',
        tag: 'Sipser’s construction',
        cue: '“Draw the ε-NFA for the regular expression …”, “convert the regular expression to finite automata”, “NFA that recognises 0(010)*”.',
        recipe: [
          '<b>Symbol a:</b> two states, an a-edge between them, and the second state accepting.',
          '<b>Union R | S</b> (written R + S): a new start state with ε-edges to the starts of R and S. The accept states of both stay.',
          '<b>Concatenation RS:</b> ε-edges from every accept state of R to the start of S. Only S’s accept states remain accepting.',
          '<b>Star R*:</b> a new accepting start state with ε to R’s start, and ε-edges from R’s accept states back to R’s start.',
          '<b>R⁺ = RR*:</b> ε-edges from R’s accept states back to R’s start (no new start state).',
          'Build from the inside out, following the brackets.',
        ],
        tricks: [
          'The new start state of a star must be <b>accepting</b>, because R* contains ε.',
          'In exam REs “+” between parts means union (a + b); a superscript ⁺ means “one or more”.',
          'The result is big but mechanical. Check it by running a few strings that the RE obviously matches.',
          'A hand-made smaller NFA is also accepted if the question only says “NFA for the RE”.',
        ],
      },
    ],
    questions: {
      'w-closure': { type: 'chain', kind: 'closure', worked: true, src: 'Worked example', nfa: 'wiki',
        q: 'ε-closure of each state of the ε-NFA from Fall 2025 Q3 / Summer 2023 Q5.' },
      '182-4': { type: 'chain', kind: 'closure', ref: '182-4' }, '183-4': { type: 'chain', kind: 'closure', ref: '183-4' },
      '191-4': { type: 'chain', kind: 'closure', ref: '191-4' }, '192-4': { type: 'chain', kind: 'closure', ref: '192-4' },
      '193-4': { type: 'chain', kind: 'closure', ref: '193-4' }, '242-4': { type: 'chain', kind: 'closure', ref: '242-4' },
      '252-4': { type: 'chain', kind: 'closure', ref: '252-4', practice: true }, '223-5': { type: 'chain', kind: 'closure', ref: '223-5', practice: true },
      '243-4': { type: 'cycle', kind: 'closure', ref: '243-4', practice: true }, '261-3': { type: 'cycle', kind: 'closure', ref: '261-3', practice: true },
      '212-6': { type: 'chain', kind: 'closure', ref: '212-6', practice: true },

      '212-4': { type: 'design', src: 'Summer 2021 · Q4', sigma: 'abc',
        q: 'Design an ε-NFA over {a, b, c} that accepts strings consisting of zero or more a’s followed by zero or more b’s, followed by zero or more c’s. Use ε as much as you can.',
        nfa: 'sigma a b c\nstart q0\naccept q2\nq0 a q0\nq0 ε q1\nq1 b q1\nq1 ε q2\nq2 c q2',
        labels: { q0: 'reading a’s', q1: 'reading b’s', q2: 'reading c’s ✓ (reached from q0 and q1 by ε)' },
        idea: 'One looping state per letter, glued by ε. ε, “b”, “ac” are all accepted because ε-moves skip empty blocks.',
        pred: w => /^a*b*c*$/.test(w) },
      '253-2b': { type: 'design', src: 'Fall 2025 · Q2(b)', sigma: 'xyz',
        q: 'Design an ε-NFA: L = { w | w starts with “yz” or “xz”, contains “zxy” as a substring, and ends with “xyx” or “zyz” }.',
        build: { S: ['yz', 'xz'], C: ['zxy'], E: ['xyx', 'zyz'], eps: true },
        idea: 'Start chains, ε into a Σ-loop state, the contains chain, ε into another Σ-loop state, the end chains. Shortcut edges handle overlaps (e.g. “yzxyx”).',
        pred: sce(['yz', 'xz'], ['zxy'], ['xyx', 'zyz']) },
      '261-2b': { type: 'design', src: 'Spring 2026 · Q2(b)', sigma: 'xyz',
        q: 'Design an ε-NFA: L = { w | w starts with “xx” or “xy”, contains “yyx” or “zzz” as a substring, and ends with “yx” }.',
        build: { S: ['xx', 'xy'], C: ['yyx', 'zzz'], E: ['yx'], eps: true },
        pred: sce(['xx', 'xy'], ['yyx', 'zzz'], ['yx']) },

      'w-re': { type: 're', worked: true, src: 'Worked example', re: '(a|b)*abb', show: '(a + b)*abb',
        q: 'Build the ε-NFA for (a + b)*abb.' },
      'n-re-eps': { type: 're', src: 'Class note', re: 'ε', show: 'ε', q: 'Base case from the class note: the ε-NFA for ε (a single start state that is also accepting).' },
      'n-re-astar': { type: 're', src: 'Class note', re: 'a*', show: 'a*', q: 'Class note: the ε-NFA for a* (new accepting start state, ε into the a-machine, ε back from its accept state).' },
      'n-re-ba': { type: 're', src: 'Class note', re: 'ba*|ε', show: 'ba* + ε', q: 'Class note: build the ε-NFA for ba* + ε.' },
      'n-re-aplus': { type: 're', src: 'Class note', re: 'a⁺|(ab)⁺', show: 'a⁺ ∪ (ab)⁺ = aa* ∪ (ab)(ab)*', q: 'Class note: build the ε-NFA for a⁺ ∪ (ab)⁺.' },
      'n-re-aba': { type: 're', src: 'Class note', re: '(a|b)*aba', show: '(a ∪ b)*aba', q: 'Class note: build the ε-NFA for (a ∪ b)*aba.' },
      'n-re-abua': { type: 're', src: 'Class note', re: '(ab|a)*', show: '(ab ∪ a)*', q: 'Class note: build the ε-NFA for (ab ∪ a)*.' },
      '182-2a': { type: 're', src: 'Summer 2018 · Q2(a)', re: '0(010)*', show: '0(010)*',
        q: 'Construct an NFA M = (Q, Σ, δ, q₀, F) which recognises the language of the regular expression 0(010)*.' },
      '183-3a': { type: 're', src: 'Fall 2018 · Q3(a)', re: '(ba*|b⁺|ε)*', show: '(ba* + b⁺ + ε)*',
        q: 'Draw the ε-NFA for the regular expression (ba* + b⁺ + ε)*.' },
      '191-3a': { type: 're', src: 'Spring 2019 · Q3(a)', re: '(ac(10)*)*(2|ε|Z1*)3a', show: '(ac(10)*)* (2 + ε + Z1*) 3a',
        q: 'Convert the regular expression (ac(10)*)*(2 + ε + Z1*)3a to an ε-NFA over Σ = {1, c, a, 0, Z, 2, 3}.' },
      '192-3b': { type: 're', src: 'Summer 2019 · Q3(b)', re: '(ab*|b|c)*(c*|b*|ε)', show: '(ab* + b + c)*(c* + b* + ε)',
        q: 'Design an ε-NFA for the regular expression (ab* + b + c)*(c* + b* + ε).' },
      '233-5a1': { type: 're', src: 'Fall 2023 · Q5(a)(i)', re: '(ab)*|(a|ab)*b*(a|b)*', show: '(ab)* + (a + ab)* b* (a + b)*',
        q: 'Convert the regular expression (ab)* + (a + ab)* b* (a + b)* to finite automata.',
        trap: 'The second part (… )(a + b)* already accepts every string over {a, b}, so a 1-state NFA (accepting, looping on a, b) is also a correct answer. The construction below is the mechanical one.' },
      '233-5a2': { type: 're', src: 'Fall 2023 · Q5(a)(ii)', re: '(a|ba(a|b))*a(ba)*b*', show: '[a + ba(a + b)]* a (ba)* b*',
        q: 'Convert the regular expression [a + ba(a + b)]* a (ba)* b* to finite automata.' },
    },
  };
})();
