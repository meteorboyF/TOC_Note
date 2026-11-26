// Builders that produce exam-style NFAs (browser: window.NFABuild, Node: module.exports).
//
//   sce({ sigma, S, C, E, eps })  "starts with one of S, contains one of C, ends with one of E"
//       → the usual chain NFA (start chain → Σ-loop → contains chain → Σ-loop → end chain)
//         plus the overlap edges needed when the parts share symbols (e.g. “ab” + “bac” in “abac”).
//   re('(ab*|b)*')                 Sipser’s construction: regular expression → ε-NFA.
//         Syntax: symbols, ε, ( ), | for union, postfix * and ⁺.
// Both return an NFA object for nfa-engine.js with an extra `labels` map (state → meaning).
(function (root) {
  const EPS = 'ε';

  function machine() {
    const n = { sigma: [], states: [], start: null, accept: [], trans: {}, labels: {} };
    let k = 0;
    n.newState = label => { const s = 'q' + k++; n.states.push(s); n.trans[s] = {}; n.labels[s] = label; return s; };
    n.add = (a, sym, b) => { const l = (n.trans[a][sym] = n.trans[a][sym] || []); if (!l.includes(b)) l.push(b); };
    return n;
  }
  function clean(n) { delete n.newState; delete n.add; return n; }

  function sce(spec) {
    const n = machine();
    n.sigma = [...spec.sigma];
    const S = spec.S || [], C = spec.C || [], E = spec.E || [];
    const eps = !!spec.eps;
    const loop = s => n.sigma.forEach(a => n.add(s, a, s));
    const q0 = n.newState('start');
    n.start = q0;
    // a chain matching word w from `from` to `to`; returns the state list pos[0..|w|]
    const chains = (opts, from, what) => opts.map(w => {
      const pos = [from];
      for (let i = 1; i < w.length; i++) pos.push(n.newState(`${what}: read “${w.slice(0, i)}”`));
      return pos;
    });
    const wire = (opts, posList, to) => opts.forEach((w, j) => {
      posList[j].push(to);
      for (let i = 0; i < w.length; i++) n.add(posList[j][i], w[i], posList[j][i + 1]);
    });

    let cur = q0;
    let sPos = [], cPos = [], ePos = [], SD = q0, W1 = null, CD = null, W2 = null, F = null;
    if (S.length) {
      sPos = chains(S, q0, 'start');
      SD = n.newState('start part done');
      wire(S, sPos, SD);
      cur = SD;
    }
    const waiting = (from, label) => {
      if (eps && from !== q0) { const w = n.newState(label); n.add(from, EPS, w); loop(w); return w; }
      loop(from); n.labels[from] += (n.labels[from] === 'start' ? ' + ' : ', ') + label; return from;
    };
    if (C.length) {
      W1 = waiting(cur, 'Σ-loop: skip anything before the “contains” part');
      cPos = chains(C, W1, 'contains');
      CD = n.newState('“contains” part found');
      wire(C, cPos, CD);
      cur = CD;
    }
    if (E.length) {
      W2 = waiting(cur, 'Σ-loop: skip anything before the ending');
      ePos = chains(E, W2, 'ending');
      F = n.newState('ends correctly ✓');
      wire(E, ePos, F);
      n.accept.push(F);
    } else {
      loop(cur);
      n.labels[cur] += ' — Σ-loop, accept ✓';
      n.accept.push(cur);
    }
    const last = w => w[w.length - 1];
    const pre = pos => pos[pos.length - 2];
    // (a) start part overlaps / contains the "contains" part
    S.forEach((s, i) => C.forEach((c, j) => {
      if (s.includes(c)) n.add(pre(sPos[i]), last(s), CD);
      for (let k = 1; k < Math.min(s.length, c.length) + 1; k++)
        if (s.endsWith(c.slice(0, k))) n.add(pre(sPos[i]), last(s), k === c.length ? CD : cPos[j][k]);
    }));
    // (b) "contains" part overlaps the ending
    C.forEach((c, i) => E.forEach((e, j) => {
      for (let k = 1; k < Math.min(c.length, e.length) + 1; k++)
        if (c.endsWith(e.slice(0, k))) n.add(pre(cPos[i]), last(c), k === e.length ? F : ePos[j][k]);
    }));
    // (c) start part overlaps the ending (when the start part already satisfies "contains")
    S.forEach((s, i) => E.forEach((e, j) => {
      if (C.length && !C.some(c => s.includes(c))) return;
      for (let k = 1; k < Math.min(s.length, e.length) + 1; k++)
        if (s.endsWith(e.slice(0, k))) n.add(pre(sPos[i]), last(s), k === e.length ? F : ePos[j][k]);
    }));
    // (d) the ending itself contains the "contains" part → may start the ending straight away
    if (C.length && E.length) E.forEach((e, j) => {
      if (!C.some(c => e.includes(c))) return;
      n.add(W1, e[0], e.length === 1 ? F : ePos[j][1]);
      // …also right after the start part, when the ending overlaps it
      S.forEach((s, i) => {
        for (let k = 1; k < Math.min(s.length, e.length) + 1; k++)
          if (s.endsWith(e.slice(0, k))) n.add(pre(sPos[i]), last(s), k === e.length ? F : ePos[j][k]);
      });
    });
    return clean(n);
  }

  // ---------- regular expression → ε-NFA (Sipser, Theorem 1.54) ----------
  function re(src) {
    let i = 0;
    const n = machine();
    const peek = () => src[i];
    const frag = (start, accepts) => ({ start, accepts });
    function atom() {
      const c = src[i];
      if (c === '(') { i++; const f = expr(); if (src[i] !== ')') throw new Error('missing )'); i++; return f; }
      if (c === EPS) { i++; const s = n.newState('ε'); return frag(s, [s]); }
      if (c === undefined || '|)*⁺'.includes(c)) throw new Error('unexpected “' + (c || 'end') + '” at ' + i);
      i++;
      if (!n.sigma.includes(c)) n.sigma.push(c);
      const a = n.newState(''), b = n.newState('');
      n.add(a, c, b);
      return frag(a, [b]);
    }
    function factor() {
      let f = atom();
      while (peek() === '*' || peek() === '⁺') {
        const op = src[i++];
        if (op === '*') {
          const s = n.newState('');
          n.add(s, EPS, f.start);
          f.accepts.forEach(x => n.add(x, EPS, f.start));
          f = frag(s, [s, ...f.accepts]);
        } else {
          f.accepts.forEach(x => n.add(x, EPS, f.start));
        }
      }
      return f;
    }
    function term() {
      let f = null;
      while (i < src.length && peek() !== '|' && peek() !== ')') {
        const g = factor();
        if (!f) f = g;
        else { f.accepts.forEach(x => n.add(x, EPS, g.start)); f = frag(f.start, g.accepts); }
      }
      if (!f) { const s = n.newState('ε'); f = frag(s, [s]); }
      return f;
    }
    function expr() {
      let f = term();
      while (peek() === '|') {
        i++;
        const g = term();
        const s = n.newState('');
        n.add(s, EPS, f.start); n.add(s, EPS, g.start);
        f = frag(s, [...f.accepts, ...g.accepts]);
      }
      return f;
    }
    const f = expr();
    if (i < src.length) throw new Error('unexpected “' + src[i] + '” at ' + i);
    // rename states q0, q1, … in breadth-first order from the start state
    const order = [f.start];
    for (let k = 0; k < order.length; k++) {
      const s = order[k];
      for (const a of [EPS, ...n.sigma]) for (const t of n.trans[s][a] || []) if (!order.includes(t)) order.push(t);
    }
    const name = Object.fromEntries(order.map((s, k) => [s, 'q' + k]));
    const out = { sigma: n.sigma, states: order.map(s => name[s]), start: 'q0', accept: f.accepts.filter(s => name[s]).map(s => name[s]), trans: {}, labels: {} };
    for (const s of order) {
      out.trans[name[s]] = {};
      for (const [a, ts] of Object.entries(n.trans[s])) out.trans[name[s]][a] = ts.map(t => name[t]);
    }
    out.accept.sort((a, b) => +a.slice(1) - +b.slice(1));
    return out;
  }

  // RE (this syntax) → JavaScript RegExp, used to check the construction
  const toRegExp = src => new RegExp('^(?:' + src.replace(/ε/g, '').replace(/⁺/g, '+').replace(/\(\)/g, '(?:)') + ')$');

  const api = { sce, re, toRegExp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NFABuild = api;
})(typeof window !== 'undefined' ? window : globalThis);
