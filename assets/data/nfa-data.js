// Every NFA / ε-NFA from the past mid papers, transcribed from the question figures.
// `nfa` uses the NFA.parse text format (see assets/js/nfa-engine.js).
// kind: 'tree'   — Q3: show acceptance with an NFA tree (strings in `strings`)
//       'conv'   — Q4/Q5: convert NFA / ε-NFA to DFA
//       `closure: true` — the question also asks for the ε-closure of each state
window.NFA_MACHINES = {
  wiki: `sigma 0 1
states 1 2 3 4
start 1
accept 3 4
1 0 2
1 ε 3
2 1 2 4
3 ε 2
3 0 4
4 0 3`,
  abcf: `sigma 0 1
states A B C F
start A
accept F
A 0,1 A
A 1 F
F 1 A
F 0 F
A 0 B
B 0 F
B 1 C
C 1 B`,
  abcdef: `sigma 0 1
states A B C D E F
start A
accept C F
A 0,1 A
A 0 B
B 1 C
C 0,1 C
A 0,1 D
D 0,1 D
D 0 E
E 1 F`,
  abf: `sigma 0 1
states A B F
start A
accept F
A 0,1 A
A 0,1 F
F 1 A
F 0 F
A 1 B
B 0 F`,
  ends01: `sigma 0 1
states q0 q1 q2
start q0
accept q2
q0 0,1 q0
q0 0 q1
q1 1 q2`,
};

window.NFA_QUESTIONS = [
  // ---------------- Spring 2026 ----------------
  { id: '261-3', kind: 'tree', src: 'Spring 2026 · Q3(a)', strings: ['baa'], eps: true,
    q: 'Consider the following ε-NFA, and show with the help of ε-NFA-tree whether the string “baa” is accepted or not.',
    nfa: `sigma a b
states Q0 Q1 Q2 Q3 Q4
start Q0
accept Q2 Q4
Q0 a Q1
Q0 b Q2
Q1 a,b Q1
Q1 a Q3
Q3 ε Q1
Q1 ε Q2
Q2 ε Q1
Q2 a Q4` },
  { id: '261-4', kind: 'conv', src: 'Spring 2026 · Q4(a)', eps: true,
    q: 'Convert the ε-NFA to an equivalent DFA. Show only the transition table of the DFA.',
    note: 'The figure has no start arrow; q0 is taken as the start state.',
    nfa: `sigma a b
states q0 q1 q2 q3
start q0
accept q3
q0 a q1
q1 a q2
q1 b q3
q3 b q2
q3 a,b q3
q1 ε q0
q2 ε q0` },

  // ---------------- Fall 2025 ----------------
  { id: '253-3', kind: 'tree', src: 'Fall 2025 · Q3', strings: ['00110'], eps: true,
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “00110” is accepted or not.',
    note: 'The figure has ε-moves (1 → 3, 3 → 2), so it is really an ε-NFA tree.', nfa: 'wiki' },
  { id: '253-4', kind: 'conv', src: 'Fall 2025 · Q4',
    q: 'Convert the NFA to an equivalent DFA. Show only the transition table.', nfa: 'abcf' },

  // ---------------- Summer 2025 ----------------
  { id: '252-3', kind: 'tree', src: 'Summer 2025 · Q3(a)', strings: ['001'], eps: true,
    q: 'Consider the following ε-NFA, and show with the help of ε-NFA-tree whether the string “001” is accepted or not.',
    nfa: `sigma 0 1
states A B C D E F
start A
accept C F
A 0,1 A
A 0,ε B
B 1 C
C 0,1 C
A 0,1 D
D 0,1 D
D 0,ε E
E 1 F` },
  { id: '252-4', kind: 'conv', src: 'Summer 2025 · Q4(a)', eps: true,
    q: 'Convert the ε-NFA to an equivalent DFA. Show both transition table and state diagram. Σ = {1, 2, 3}.',
    nfa: `sigma 1 2 3
states q0 q1 q2 q3 q4
start q0
accept q3
q0 1 q1
q1 2 q2
q2 3 q3
q3 ε q2
q2 ε q1
q1 ε q0
q0 3 q4
q4 ε q0
q4 1 q3` },

  // ---------------- Spring 2025 ----------------
  { id: '251-3', kind: 'tree', src: 'Spring 2025 · Q3(a)', strings: ['110011'], eps: true,
    q: 'Consider the following ε-NFA, and show with the help of NFA-tree whether the string “110011” is accepted or not.',
    nfa: `sigma 0 1
states Q0 Q1 Q2 Q3 Q4 Q5
start Q0
accept Q3 Q4
Q0 1 Q1
Q1 0,ε Q2
Q2 1 Q3
Q3 0 Q1
Q1 0 Q4
Q4 0,1 Q5
Q5 1 Q4
Q5 0 Q5` },
  { id: '251-4', kind: 'conv', src: 'Spring 2025 · Q4(a)', eps: true,
    q: 'Convert the following ε-NFA over Σ = {0,1} to an equivalent DFA. Show both transition table and state diagram.',
    nfa: `sigma 0 1
states q0 q1 q2 q3
start q0
accept q3
q0 0 q0
q0 ε q1
q1 1 q1
q1 0 q3
q3 0,1 q3
q0 1 q2
q2 ε q3` },

  // ---------------- Fall 2024 ----------------
  { id: '243-3', kind: 'tree', src: 'Fall 2024 · Q3', strings: ['00110'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “00110” is accepted or not.', nfa: 'abcf' },
  { id: '243-4', kind: 'conv', src: 'Fall 2024 · Q4', eps: true,
    q: 'Convert the ε-NFA to an equivalent DFA. Show both transition table and state diagram. Σ = {a, b}.',
    nfa: `sigma a b
states A B C D E
start A
accept C E
A a B
A b D
B a B
B ε C
C ε B
C b C
D b D
D ε E
E ε D
E a E` },

  // ---------------- Summer 2024 ----------------
  { id: '242-3', kind: 'tree', src: 'Summer 2024 · Q3', strings: ['aabbbbaa'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “aabbbbaa” is accepted.',
    nfa: `sigma a b
states q0 q1 q2 q3 q4
start q0
accept q4
q0 a q1 q2
q2 b q0
q2 a q1
q1 b q1
q1 a,b q3
q3 b q4
q4 a q4` },
  { id: '242-4', kind: 'conv', src: 'Summer 2024 · Q4', eps: true, closure: true,
    q: 'Consider the following ε-NFA over Σ = {a,b}: (a) compute the ε-closure of each state; (b) convert it to an equivalent DFA (table and diagram).',
    nfa: `sigma a b
states 1 2 3 4 5
start 1
accept 5
1 ε 2
1 a 3
2 a 4
4 b 3
3 b 5
5 a 3
5 ε 2` },

  // ---------------- Spring 2024 ----------------
  { id: '241-3', kind: 'tree', src: 'Spring 2024 · Q3', strings: ['1012212'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “1012212” is accepted or not.',
    nfa: `sigma 0 1 2
states q0 q1 q2 q3 q4 q5
start q0
accept q1 q3
q0 1 q1 q3
q1 0,1 q1
q1 2 q2
q2 2 q1
q2 0,1,2 q2
q3 0,1 q3
q3 1 q4 q5
q4 2 q3
q4 0,1 q4
q4 1 q5
q5 2 q4 q3
q5 0 q5` },
  { id: '241-4', kind: 'conv', src: 'Spring 2024 · Q4', eps: true,
    q: 'Convert the following ε-NFA over Σ = {a,b} to an equivalent DFA.',
    nfa: `sigma a b
states q0 q1 q2 q3
start q0
accept q3
q0 ε q1
q0 b q2
q1 b q1
q1 a,ε q3
q2 a q1
q2 ε q3
q3 a q2` },

  // ---------------- Fall 2023 ----------------
  { id: '233-3', kind: 'tree', src: 'Fall 2023 · Q3', strings: ['aababa'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “aababa” is accepted.',
    nfa: `sigma a b
states A B C D E
start A
accept E
A a,b A
A a B D
B a B
B a,b C
D a D
D a E
E b B D
E a,b C` },
  { id: '233-4', kind: 'conv', src: 'Fall 2023 · Q4',
    q: 'Convert the following NFA to an equivalent DFA.',
    note: 'The paper says Σ = {0, 1}, but every edge is labelled a or b, so Σ = {a, b} is used.',
    nfa: `sigma a b
states q0 q1 q2 q3 q4 q5
start q0
accept q3 q5
q0 a q1 q2
q2 b q1
q1 b q3 q4
q3 b q1
q4 a q5` },

  // ---------------- Summer 2023 ----------------
  { id: '232-3', kind: 'tree', src: 'Summer 2023 · Q3', strings: ['0100110'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “0100110” is accepted or not.',
    nfa: `sigma 0 1
states a b c
start a
accept c
a 0 a
a 0,1 b
b 1 a
b 0,1 c
c 0 b
c 0,1 c` },
  { id: '232-4', kind: 'conv', src: 'Summer 2023 · Q4',
    q: 'Convert the following NFA over Σ = {1,2,3} (given as a table) to an equivalent DFA including the diagram.',
    nfa: `sigma 1 2 3
states a b c d e
start a
accept c e
a 1 a b d
a 2 a c
a 3 d
b 2 a d
b 3 a e
c 1 a b c d e
c 3 b c
d 1 d e
d 2 d
d 3 a e
e 1 b e` },
  { id: '232-5', kind: 'conv', src: 'Summer 2023 · Q5', eps: true,
    q: 'Convert the following ε-NFA over Σ = {0,1} to an equivalent DFA.', nfa: 'wiki' },

  // ---------------- Spring 2023 ----------------
  { id: '231-3', kind: 'tree', src: 'Spring 2023 · Q3', strings: ['aabaa'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “aabaa” is accepted or not.',
    nfa: `sigma a b
states A B C D E
start A
accept E
A a,b A
A a B D
B a B
B a,b C
D a D
D a E
E b D B` },
  { id: '231-4', kind: 'conv', src: 'Spring 2023 · Q4',
    q: 'Convert the following NFA over Σ = {0,1} to an equivalent DFA.',
    nfa: `sigma 0 1
states q1 q2 q3
start q1
accept q1
q1 0 q1
q1 0,1 q2
q2 1 q1 q3
q3 0,1 q1` },

  // ---------------- Fall 2022 ----------------
  { id: '223-3', kind: 'tree', src: 'Fall 2022 · Q3', strings: ['11010'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “11010” is accepted or not.', nfa: 'abcdef' },
  { id: '223-4', kind: 'conv', src: 'Fall 2022 · Q4',
    q: 'Convert the following NFA over Σ = {0,1} to an equivalent DFA.',
    nfa: `sigma 0 1
states a b c d e
start a
accept e
a 0 a b c
a 0,1 d e
b 0 c
b 1 e
c 1 b
d 0 e` },
  { id: '223-5', kind: 'conv', src: 'Fall 2022 · Q5', eps: true,
    q: 'Convert the following ε-NFA over Σ = {0,1} to an equivalent DFA.',
    nfa: `sigma 0 1
states A B C D E F
start A
accept D
A 1 B
A 0 E
B 1 C
B ε D
C 1 D
E ε B C
E 0 F
F 0 D` },

  // ---------------- Summer 2022 ----------------
  { id: '222-3', kind: 'tree', src: 'Summer 2022 · Q3', strings: ['11010'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “11010” is accepted or not.', nfa: 'abf' },

  // ---------------- Spring 2022 ----------------
  { id: '221-3', kind: 'tree', src: 'Spring 2022 · Q3', strings: ['0011001'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “0011001” is accepted or not.',
    nfa: `sigma 0 1
states A B C
start A
accept C
A 0 A
A 1 B
B 0,1 B
B 0 C
C 0 C
C 1 B` },
  { id: '221-4', kind: 'conv', src: 'Spring 2022 · Q4',
    q: 'Convert the following NFA over Σ = {a,b} to an equivalent DFA.',
    nfa: `sigma a b
states A B C D E
start A
accept E
A a B C
A b C E
B a A B
B b B
C a A D
D b A D` },

  // ---------------- Fall 2021 ----------------
  { id: '213-3', kind: 'tree', src: 'Fall 2021 · Q3', strings: ['1101010'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “1101010” is accepted or not.', nfa: 'abf' },
  { id: '213-4', kind: 'conv', src: 'Fall 2021 · Q4',
    q: 'Convert the following NFA over Σ = {0,1} to an equivalent DFA.', nfa: 'abcdef' },

  // ---------------- Summer 2021 ----------------
  { id: '212-5', kind: 'tree', src: 'Summer 2021 · Q5', strings: ['1101010'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “1101010” is accepted or not.',
    nfa: `sigma 0 1
states q0 q1 q2
start q0
accept q2
q0 0,1 q0
q0 1 q1
q1 0 q2` },
  { id: '212-6', kind: 'conv', src: 'Summer 2021 · Q6', eps: true,
    q: 'Convert the following ε-NFA to an equivalent DFA. Show the transition table.',
    note: 'The paper says Σ = {a, b, c}, but every edge is labelled 0 or 1, so Σ = {0, 1} is used.',
    nfa: `sigma 0 1
states q0 q1 q2
start q0
accept q2
q0 0,ε q1
q0 1 q2
q1 0,1 q1
q1 0,ε q2
q2 1 q1
q2 0 q0` },

  // ---------------- Summer 2020 ----------------
  { id: '202-3b', kind: 'tree', src: 'Summer 2020 · Q3(b)', strings: ['110010'],
    q: 'Consider the following NFA, and show with the help of NFA-tree whether the string “110010” is accepted or not.', nfa: 'ends01' },
  { id: '202-3a', kind: 'conv', src: 'Summer 2020 · Q3(a)', eps: true,
    q: 'Convert the following ε-NFA over {a, b, c} to an equivalent DFA. Draw the state diagram of the DFA.',
    nfa: `sigma a b c
states q0 q1 q2 q3
start q0
accept q3
q0 a,b q1
q1 a,c q3
q1 ε,c q2
q2 a,b q1
q2 b q3
q3 a,ε q2` },

  // ---------------- Fall 2019 ----------------
  { id: '193-2a', kind: 'tree', src: 'Fall 2019 · Q2(a)', strings: ['00101'], hat: true,
    q: 'Based on the given NFA compute δ̂ (the extended transition function) for the string 00101. First two steps: δ̂(q0, ε) = {q0}, δ̂(q0, 0) = {q0, q1}.', nfa: 'ends01' },
  { id: '193-4', kind: 'conv', src: 'Fall 2019 · Q4', eps: true, closure: true,
    q: 'Consider the following ε-NFA: (a) compute the ε-closure of each state; (b) convert it to an equivalent DFA (table and diagram).',
    nfa: `sigma a b
states q0 q1 q2
start q0
accept q1
q0 ε q1
q0 a q2
q1 a q0
q2 b q2
q2 a,b q1` },

  // ---------------- Summer 2019 ----------------
  { id: '192-5', kind: 'tree', src: 'Summer 2019 · Q5(a)', strings: ['abbaaccb', 'bbabacab'],
    q: 'Find out if the following strings are accepted by the NFA. Show the input process: (i) abbaaccb (ii) bbabacab.',
    note: 'The NFA only has a- and b-edges. The strings contain c, which has no transition anywhere, so every branch dies at the first c.',
    nfa: `sigma a b c
states q0 q1 q2 q3 q4
start q0
accept q4
q0 a,b q0
q0 a q1
q1 b q2
q2 a,b q2
q2 a q3
q3 b q4
q4 a,b q4` },
  { id: '192-4', kind: 'conv', src: 'Summer 2019 · Q4', eps: true, closure: true,
    q: 'Look at the following ε-NFA: (a) write down the ε-closure of each state; (b) convert it to an equivalent DFA (diagram and table).',
    nfa: `sigma 0 1
states A B C D E
start A
accept C E
A 0,ε B
B 1 D
B ε E
B 0,1 C
D 0 E
C 0 E` },

  // ---------------- Spring 2019 ----------------
  { id: '191-5b', kind: 'tree', src: 'Spring 2019 · Q5(b)', strings: ['11010010', '01101110'],
    q: 'Find out if the following strings are accepted by the given NFA: (i) 11010010 (ii) 01101110.',
    nfa: `sigma 0 1
states q0 q1 q2 q3 q4
start q0
accept q4
q0 0 q1
q1 1 q2
q2 0,1 q2
q2 1 q3
q3 0 q4` },
  { id: '191-4', kind: 'conv', src: 'Spring 2019 · Q4', eps: true, closure: true,
    q: 'Consider the following ε-NFA (given as a table): (a) compute the ε-closure of each state; (b) convert it to an equivalent DFA (table and diagram).',
    nfa: `sigma a b
states Q1 Q2 Q3
start Q1
accept Q2
Q1 ε Q2
Q1 a Q3
Q2 a Q1
Q3 a Q2
Q3 b Q2 Q3` },

  // ---------------- Fall 2018 ----------------
  { id: '183-4', kind: 'conv', src: 'Fall 2018 · Q4', eps: true, closure: true,
    q: 'Consider the following ε-NFA (given as a table): (a) compute the ε-closure of each state; (b) convert it to an equivalent DFA (table and diagram).',
    nfa: `sigma a b c
states Q0 Q1 Q2 Q3 Q4
start Q0
accept Q4
Q0 ε Q1
Q0 a Q1 Q3
Q1 b Q3
Q2 ε Q4
Q2 a Q0
Q3 ε Q1
Q3 c Q4
Q4 ε Q0
Q4 b Q2` },

  // ---------------- Summer 2018 ----------------
  { id: '182-4', kind: 'conv', src: 'Summer 2018 · Q4', eps: true, closure: true,
    q: 'Figure 1: (a) write down the ε-closure of each state; (b) write down the transition table of the equivalent DFA; (c) draw the state diagram of the converted DFA.',
    nfa: `sigma a b
states q0 q1 q2 q3
start q0
accept q1
q0 ε q1
q1 a q0
q0 a q2
q0 b q3
q2 b q2
q2 a,b q3
q3 a q3
q3 ε q1` },
];
