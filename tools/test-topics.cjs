// Verifies every machine on the topic pages (NFA design, ε-NFA design, RE → ε-NFA,
// trees, conversions) against the exact language.   node tools/test-topics.cjs
const fs = require('fs');
const NFA = require('../assets/js/nfa-engine.js');
const B = require('../assets/js/nfa-build.js');
const load = f => { global.window = {}; eval(fs.readFileSync(__dirname + '/../assets/data/' + f, 'utf8')); return global.window; };
const { NFA_MACHINES: M, NFA_QUESTIONS: Q } = load('nfa-data.js');

function strings(sigma, L) {
  let layer = [''], out = [''];
  for (let i = 0; i < L; i++) { layer = layer.flatMap(w => sigma.map(a => w + a)); out = out.concat(layer); }
  return out;
}
function relabel(n, map) {
  const t = {};
  for (const s of n.states) { t[s] = {}; for (const [a, l] of Object.entries(n.trans[s] || {})) t[s][map[a] || a] = l.slice(); }
  return { ...n, sigma: n.sigma.slice(), trans: t, labels: {} };
}
function machine(spec) {
  if (spec.swap) return relabel(machine(spec.orig), spec.swap);
  if (spec.ref) { const r = Q.find(x => x.id === spec.ref); return NFA.parse(M[r.nfa] || r.nfa); }
  if (spec.build) return B.sce({ sigma: spec.sigma, ...spec.build });
  if (spec.re) return B.re(spec.re);
  return NFA.parse(M[spec.nfa] || spec.nfa);
}
let bad = 0, total = 0;
for (const f of ['topic-nfa.js', 'topic-enfa.js', 'topic-tree.js', 'topic-conv.js']) {
  const T = load(f).TOPIC;
  const keys = new Set(T.types.map(t => t.key));
  for (const [id, spec] of Object.entries(T.questions)) {
    if (!keys.has(spec.type)) { console.log('✗', f, id, 'unknown type', spec.type); bad++; }
    if (spec.ideaOnly) continue;
    total++;
    let n;
    try { n = machine(spec); } catch (e) { console.log('✗', id, e.message); bad++; continue; }
    const pred = spec.pred || (spec.re && (w => B.toRegExp(spec.re).test(w)));
    if (spec.sigma && n.sigma.join('') !== [...spec.sigma].join('')) { console.log('✗', id, 'sigma', n.sigma.join(''), 'vs', spec.sigma); bad++; }
    if (pred) {
      const L = Math.min(12, Math.floor(Math.log(300000) / Math.log(Math.max(2, n.sigma.length))));
      let fail = null;
      for (const w of strings(n.sigma, L)) if (NFA.run(n, w).accepted !== pred(w)) { fail = w; break; }
      if (fail !== null) { console.log(`✗ ${id}: NFA ${NFA.run(n, fail).accepted ? 'accepts' : 'rejects'} "${fail}" (len ≤ ${L})`); bad++; }
      for (const g of ['acc', 'rej']) for (const w of (spec.given?.[g] || []))
        if (pred(w) !== (g === 'acc')) { console.log(`✗ ${id}: paper sample "${w}" disagrees with the language`); bad++; }
    }
  }
}
// mirror versions on the NFA page
let nm = 0;
{
  const T = load('topic-nfa.js').TOPIC;
  for (const [id, list] of Object.entries(T.mirrors || {})) {
    const o = T.questions[id];
    if (!o) { console.log('✗ mirror for unknown', id); bad++; continue; }
    list.forEach((m, k) => {
      nm++;
      if (m.see) { if (!T.questions[m.see] || T.questions[m.see].type !== o.type) { console.log('✗', id, 'bad see', m.see); bad++; } return; }
      if (m.ideaOnly) return;
      const spec = { ...m, sigma: o.sigma, orig: o };
      let n;
      try { n = machine(spec); } catch (e) { console.log('✗ mirror', id, e.message); bad++; return; }
      const L = Math.min(12, Math.floor(Math.log(300000) / Math.log(Math.max(2, n.sigma.length))));
      const ws = strings(n.sigma, L);
      const f = ws.find(w => NFA.run(n, w).accepted !== m.pred(w));
      if (f !== undefined) { console.log(`✗ ${id} mirror ${k}: NFA ${NFA.run(n, f).accepted ? 'accepts' : 'rejects'} "${f}" — ${m.q}`); bad++; }
      if (o.sigma && n.sigma.slice().sort().join('') !== [...o.sigma].sort().join('')) { console.log('✗', id, 'mirror sigma', n.sigma.join('')); bad++; }
      if (o.pred && ws.every(w => m.pred(w) === o.pred(w))) { console.log('✗', id, 'mirror equals original'); bad++; }
      if (!ws.some(w => m.pred(w))) { console.log('✗', id, 'mirror language empty'); bad++; }
    });
  }
  const missing = Object.entries(T.questions).filter(([id, q]) => !q.ideaOnly && !(T.mirrors || {})[id] && !Object.values(T.mirrors || {}).some(l => l.some(m => m.see === id)));
  if (missing.length) { console.log('✗ NFA questions without a mirror:', missing.map(x => x[0]).join(', ')); bad++; }
}
console.log(`${nm} NFA mirrors checked`);
console.log(bad ? `${bad} problem(s) in ${total} machines` : `all ${total} machines verified`);
process.exit(bad ? 1 : 0);
