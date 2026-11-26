// Checks every past NFA question: the converted DFA must agree with the NFA on all
// strings up to length 8, and the computation tree must agree with set simulation.
//   node tools/test-nfa.cjs
const fs = require('fs');
const NFA = require('../assets/js/nfa-engine.js');
global.window = {};
eval(fs.readFileSync(__dirname + '/../assets/data/nfa-data.js', 'utf8'));
const M = window.NFA_MACHINES, Q = window.NFA_QUESTIONS;

function strings(sigma, L) {
  let layer = [''], out = [''];
  for (let i = 0; i < L; i++) { layer = layer.flatMap(w => sigma.map(a => w + a)); out = out.concat(layer); }
  return out;
}
let bad = 0;
for (const q of Q) {
  const n = NFA.parse(M[q.nfa] || q.nfa);
  if (q.eps !== undefined && !!q.eps !== NFA.hasEps(n)) { console.log('✗', q.id, 'eps flag mismatch'); bad++; }
  const sub = NFA.subset(n), dfa = NFA.toDFA(n, sub);
  for (const w of strings(n.sigma, Math.min(8, Math.floor(Math.log(20000) / Math.log(n.sigma.length))))) {
    let s = 0; for (const c of w) s = dfa.delta[s][c];
    if (dfa.states[s].accept !== NFA.run(n, w).accepted) { console.log('✗', q.id, 'DFA disagrees on', w); bad++; break; }
  }
  let info = `${q.id.padEnd(7)} ${q.kind.padEnd(4)} states=${n.states.length} eps=${NFA.hasEps(n) ? 1 : 0} dfa=${sub.rows.length}`;
  for (const w of q.strings || []) {
    const t = NFA.tree(n, w, 5000), r = NFA.run(n, w).accepted;
    if (t.accepted !== r) { console.log('✗', q.id, 'tree disagrees on', w); bad++; }
    info += `  "${w}": ${r ? 'ACCEPT' : 'reject'} tree=${t.count}${t.truncated ? '+' : ''}`;
  }
  console.log(info);
}
console.log(bad ? `${bad} problem(s)` : 'all checks passed');
process.exit(bad ? 1 : 0);
