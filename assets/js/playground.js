// "Try your own NFA" playground (conversion.html).
(function () {
  const M = window.NFA_MACHINES, Q = window.NFA_QUESTIONS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pg = document.getElementById('pg-text');
  if (!pg) return;
  const out = document.getElementById('pg-out'), err = document.getElementById('pg-err');
  function go() {
    err.textContent = '';
    let n;
    try { n = NFA.parse(pg.value); NFA.subset(n); } catch (e) { err.textContent = e.message; return; }
    const str = document.getElementById('pg-str').value.trim();
    out.innerHTML = `<h4>Your ${NFA.hasEps(n) ? 'ε-NFA' : 'NFA'}</h4><div class="viz-stage"><div class="svg-host dia"></div></div>
      <h4>Transition table</h4><div class="tab"></div>
      ${NFA.hasEps(n) ? '<h4>ε-closure of every state</h4><div class="clos"></div>' : ''}
      <h4>NFA tree</h4><div class="tr"></div>
      <h4>Conversion to DFA</h4><div class="cv"></div>`;
    NFAViz.diagram(out.querySelector('.dia'), n);
    NFAViz.nfaTable(out.querySelector('.tab'), n);
    if (NFA.hasEps(n)) NFAViz.closureTable(out.querySelector('.clos'), n);
    NFAViz.treeWidget(out.querySelector('.tr'), n, [str]);
    NFAViz.convWidget(out.querySelector('.cv'), n);
  }
  document.getElementById('pg-go').addEventListener('click', go);
  const sel = document.getElementById('pg-load');
  sel.innerHTML = '<option value="">Load a past-paper NFA…</option>' +
    Q.map(q => `<option value="${q.id}">${esc(q.src)} — ${q.kind === 'tree' ? 'tree' : 'conversion'}</option>`).join('');
  sel.addEventListener('change', e => {
    const q = Q.find(x => x.id === e.target.value);
    if (!q) return;
    pg.value = M[q.nfa] || q.nfa;
    document.getElementById('pg-str').value = (q.strings || [''])[0];
    go();
  });
})();
