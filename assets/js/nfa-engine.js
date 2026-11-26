// NFA / ε-NFA algorithms: ε-closure, simulation, subset construction, computation tree.
// Works in the browser (window.NFA) and in Node (module.exports) so it can be tested.
//
// An NFA object:
//   { sigma: ['a','b'], states: ['q0','q1'], start: 'q0', accept: ['q1'],
//     trans: { q0: { a: ['q0','q1'], 'ε': ['q1'] }, q1: {} } }
(function (root) {
  const EPS = 'ε';

  const next = (n, s, a) => (n.trans[s] && n.trans[s][a]) || [];
  const hasEps = n => n.states.some(s => next(n, s, EPS).length);
  const order = (n, set) => n.states.filter(s => set.has(s));
  const setName = (n, set) => (set.size ? '{' + order(n, set).join(',') + '}' : '∅');

  // ε-closure of a set, with the order states were discovered and the ε-edges used.
  function eclose(n, input) {
    const out = new Set(input), stack = [...input], edges = [];
    while (stack.length) {
      const s = stack.pop();
      for (const t of next(n, s, EPS)) {
        if (!out.has(t)) { out.add(t); stack.push(t); edges.push([s, t]); }
      }
    }
    return { set: out, edges };
  }

  function move(n, set, a) {
    const out = new Set();
    const parts = [];
    for (const s of order(n, set)) {
      const t = next(n, s, a);
      t.forEach(x => out.add(x));
      parts.push([s, t]);
    }
    return { set: out, parts };
  }

  // Step-by-step run: list of { sym, moved, closed } (first entry is the start closure).
  function run(n, w) {
    const steps = [];
    let cur = eclose(n, [n.start]).set;
    steps.push({ sym: null, moved: new Set([n.start]), closed: cur });
    for (const a of w) {
      const m = move(n, cur, a).set;
      cur = eclose(n, m).set;
      steps.push({ sym: a, moved: m, closed: cur });
    }
    return { steps, accepted: [...cur].some(s => n.accept.includes(s)) };
  }

  // Subset construction (lazy: only reachable subsets). Returns rows in discovery order.
  function subset(n) {
    const eps = hasEps(n);
    const start = eclose(n, [n.start]).set;
    const key = set => order(n, set).join(',');
    const rows = [], index = new Map();
    const add = set => {
      const k = key(set);
      if (!index.has(k)) { index.set(k, rows.length); rows.push({ set, name: setName(n, set), cells: {} }); }
      return index.get(k);
    };
    add(start);
    for (let i = 0; i < rows.length; i++) {
      for (const a of n.sigma) {
        const mv = move(n, rows[i].set, a);
        const cl = eps ? eclose(n, mv.set) : { set: mv.set, edges: [] };
        const j = add(cl.set);
        rows[i].cells[a] = { moved: mv.set, parts: mv.parts, closed: cl.set, to: j };
      }
      if (rows.length > 64) throw new Error('too many DFA states');
    }
    rows.forEach(r => { r.accept = [...r.set].some(s => n.accept.includes(s)); r.dead = r.set.size === 0; });
    return { rows, startClosure: start, eps };
  }

  // Converted DFA in the shape the DFA visualiser (DFAViz) expects.
  function toDFA(n, sub, letters) {
    const rows = sub.rows;
    let k = 0;
    const names = rows.map(r => (r.dead ? '∅' : letters ? String.fromCharCode(65 + k++) : r.name));
    return {
      sigma: n.sigma, symLabels: {},
      states: rows.map((r, i) => ({
        name: names[i], accept: r.accept, dead: r.dead,
        label: r.dead ? 'empty set ∅ — dead state' : (letters ? names[i] + ' = ' : '') + r.name + (r.accept ? ' (contains an accept state)' : ''),
      })),
      delta: rows.map(r => Object.fromEntries(n.sigma.map(a => [a, r.cells[a].to]))),
      samples: { acc: [], rej: [] },
    };
  }

  // Computation tree. Each node: { id, state, pos, via (symbol or ε), children, status }
  // status: 'accept' | 'reject' (input finished in a non-accept state) | 'dead' (stuck) | null (internal)
  function tree(n, w, limit = 600) {
    let count = 0, truncated = false;
    function build(state, pos, via, epsSeen) {
      const node = { id: count++, state, pos, via, children: [], status: null };
      if (count > limit) { truncated = true; return node; }
      for (const t of next(n, state, EPS)) {
        if (epsSeen.has(t)) continue;
        node.children.push(build(t, pos, EPS, new Set([...epsSeen, t])));
      }
      if (pos < w.length) {
        for (const t of next(n, state, w[pos])) node.children.push(build(t, pos + 1, w[pos], new Set([t])));
      }
      if (pos === w.length) node.status = n.accept.includes(state) ? 'accept' : (node.children.length ? null : 'reject');
      else if (!node.children.length) node.status = 'dead';
      return node;
    }
    const rootNode = build(n.start, 0, null, new Set([n.start]));
    let accepted = false;
    (function walk(x) { if (x.status === 'accept') accepted = true; x.children.forEach(walk); })(rootNode);
    return { root: rootNode, count, truncated, accepted };
  }

  // Parse the playground's text format:
  //   sigma a b      (optional: fixes the column order)
  //   start q0
  //   accept q2 q3
  //   q0 a q1        (one transition per line; "eps" or "ε" for epsilon)
  //   q0 a,b q1 q2   (several symbols / targets allowed)
  function parse(text) {
    const n = { sigma: [], states: [], start: null, accept: [], trans: {} };
    const addState = s => { if (!n.states.includes(s)) { n.states.push(s); n.trans[s] = n.trans[s] || {}; } };
    const lines = text.split('\n').map(l => l.replace(/#.*/, '').trim()).filter(Boolean);
    for (const line of lines) {
      const p = line.split(/\s+/);
      const head = p[0].toLowerCase();
      if (head === 'sigma') { p.slice(1).forEach(a => { if (!n.sigma.includes(a)) n.sigma.push(a); }); continue; }
      if (head === 'states') { p.slice(1).forEach(addState); continue; }
      if (head === 'start') { n.start = p[1]; addState(p[1]); continue; }
      if (head === 'accept' || head === 'final') { p.slice(1).forEach(s => { addState(s); n.accept.push(s); }); continue; }
      if (p.length < 3) throw new Error('Cannot read line: “' + line + '”');
      const [from, syms, ...tos] = p;
      addState(from);
      for (let a of syms.split(',')) {
        if (['eps', 'epsilon', 'ε', 'Є', '∈'].includes(a)) a = EPS;
        if (a !== EPS && !n.sigma.includes(a)) n.sigma.push(a);
        for (const t of tos.join(' ').split(/[\s,]+/).filter(Boolean)) {
          addState(t);
          const list = (n.trans[from][a] = n.trans[from][a] || []);
          if (!list.includes(t)) list.push(t);
        }
      }
    }
    if (!n.start) n.start = n.states[0];
    if (!n.start) throw new Error('No states found.');
    return n;
  }

  const api = { EPS, eclose, move, run, subset, toDFA, tree, parse, setName, hasEps, next };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NFA = api;
})(typeof window !== 'undefined' ? window : globalThis);
