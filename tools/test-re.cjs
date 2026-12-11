// Verifies every regular-expression answer on regex.html.   node tools/test-re.cjs
const fs = require('fs');
const RE = require('../assets/js/regex.js');
const B = require('../assets/js/nfa-build.js');
const NFA = require('../assets/js/nfa-engine.js');
global.window = {};
eval(fs.readFileSync(__dirname + '/../assets/data/topic-re.js', 'utf8'));
const T = window.RE_TOPIC, keys = new Set(T.types.map(t => t.key));
let bad = 0, n = 0;
const notes = [];
for (const [id, q] of Object.entries(T.questions)) {
  n++;
  if (!keys.has(q.type)) { console.log('✗', id, 'unknown type'); bad++; }
  if (q.kind === 'equal') {
    const L = RE.compile(q.left), R = RE.compile(q.right);
    const d = RE.diff(w => L.test(w), w => R.test(w), [...q.sigma]);
    if (d) { console.log('✗', id, 'identity fails on', JSON.stringify(d.w)); bad++; }
    continue;
  }
  const rx = q.js ? new RegExp('^(?:' + q.js + ')$') : RE.compile(q.re);
  const test = w => rx.test(w);
  const sigma = [...q.sigma];
  if (!q.js) {
    const syms = RE.symbols(q.re).filter(c => !sigma.includes(c));
    if (syms.length) { console.log('✗', id, 'RE uses symbols outside Σ:', syms); bad++; }
    // the ε-NFA built from the RE must agree too (it is shown on the page)
    const nfa = B.re(RE.toBuilder(q.re));
    const d = RE.diff(test, w => NFA.run(nfa, w).accepted, sigma, Math.min(7, RE.bound(sigma.length, 20000)));
    if (d) { console.log('✗', id, 'ε-NFA disagrees with RE on', JSON.stringify(d.w)); bad++; }
  }
  if (q.pred) {
    if (q.js) {
      // big alphabets: targeted strings + random strings of the right lengths
      const tries = [...(q.gen || [])];
      for (let i = 0; i < 20000; i++) {
        const src = q.gen[i % q.gen.length]; let w = '';
        for (const c of src) w += Math.random() < 0.3 ? sigma[Math.floor(Math.random() * sigma.length)] : c;
        tries.push(w);
      }
      const f = tries.find(w => test(w) !== q.pred(w));
      if (f !== undefined) { console.log('✗', id, 'disagrees on', f); bad++; }
    } else {
      const d = RE.diff(test, q.pred, sigma);
      if (d) { console.log(`✗ ${id}: RE ${d.a ? 'accepts' : 'rejects'} "${d.w}" but the language ${d.b ? 'contains' : 'does not contain'} it`); bad++; }
    }
  }
  for (const g of ['acc', 'rej']) for (const w of (q.given?.[g] || []))
    if (test(w) !== (g === 'acc')) { console.log('✗', id, 'paper sample', w); bad++; }
  for (const [w, exp] of q.checks || []) if (test(w) !== exp) { console.log('✗', id, 'membership answer wrong for', w); bad++; }
  if (q.noteRe) {
    const nx = RE.compile(q.noteRe);
    const d = RE.diff(w => nx.test(w), test, sigma);
    notes.push(`${id.padEnd(10)} note ${d ? `differs on "${d.w}" (note ${d.a ? 'matches' : 'misses'} it)` : 'is equivalent ✓'}`);
  }
  if (q.dfa) {
    const run = w => { let s = q.dfa.states[0]; for (const c of w) s = q.dfa.delta[s][c]; return q.dfa.accept.includes(s); };
    const d = RE.diff(test, run, sigma);
    if (d) { console.log('✗', id, 'RE ≠ DFA on', d.w); bad++; }
  }
}
// mirror versions
let nm = 0;
for (const [id, list] of Object.entries(T.mirrors || {})) {
  const q = T.questions[id];
  if (!q) { console.log('✗ mirror for unknown', id); bad++; continue; }
  list.forEach((m, k) => {
    nm++;
    if (m.see) { if (!T.questions[m.see] || T.questions[m.see].type !== q.type) { console.log('✗', id, 'mirror see', m.see); bad++; } return; }
    const sigma = [...q.sigma], rx = RE.compile(m.re), test = w => rx.test(w);
    const syms = RE.symbols(m.re).filter(c => !sigma.includes(c));
    if (syms.length) { console.log('✗', id, 'mirror uses', syms); bad++; }
    const d = RE.diff(test, m.pred, sigma);
    if (d) { console.log(`✗ ${id} mirror ${k}: RE ${d.a ? 'accepts' : 'rejects'} "${d.w}" (${m.q})`); bad++; }
    if (!m.noNfa) {
      const nfa = B.re(RE.toBuilder(m.re));
      const e = RE.diff(test, w => NFA.run(nfa, w).accepted, sigma, Math.min(7, RE.bound(sigma.length, 20000)));
      if (e) { console.log('✗', id, 'mirror ε-NFA disagrees on', e.w); bad++; }
    }
    if (q.pred && !RE.diff(m.pred, q.pred, sigma)) { console.log('✗', id, 'mirror equals the original'); bad++; }
  });
}
const missing = Object.entries(T.questions).filter(([id, q]) => !['read', 'story', 'dfa'].includes(q.type) && !(T.mirrors || {})[id] &&
  !Object.values(T.mirrors || {}).some(l => l.some(m => m.see === id)));
if (missing.length) { console.log('✗ no mirror for', missing.map(x => x[0]).join(', ')); bad++; }
notes.forEach(x => console.log('  ' + x));
console.log(`${nm} mirrors checked`);
console.log(bad ? `${bad} problem(s)` : `all ${n} RE answers verified`);
process.exit(bad ? 1 : 0);
