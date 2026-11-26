// Builds the question cards on nfa.html from window.NFA_QUESTIONS.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const M = window.NFA_MACHINES, Q = window.NFA_QUESTIONS;
  const parse = q => NFA.parse(M[q.nfa] || q.nfa);

  function card(q) {
    const n = parse(q);
    const pills = [
      `<span class="pill warn">${esc(q.src)}</span>`,
      `<span class="pill">${NFA.hasEps(n) ? 'ε-NFA' : 'NFA'} · ${n.states.length} states</span>`,
      q.kind === 'tree' ? q.strings.map(s => {
        const ok = NFA.run(n, s).accepted;
        return `<span class="pill ${ok ? 'ok' : 'no'}">“${esc(s)}” ${ok ? 'accepted' : 'rejected'}</span>`;
      }).join('') : `<span class="pill">DFA: ${NFA.subset(n).rows.length} states</span>`,
      q.closure ? '<span class="pill accent">+ ε-closure</span>' : '',
    ].join('');
    return `<details class="q" id="q-${q.id}" data-id="${q.id}">
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills}</span><span class="small">${esc(q.q)}</span></span></summary>
      <div class="qbody"></div>
    </details>`;
  }

  function fill(el, q) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    const n = parse(q);
    const parts = [];
    if (q.note) parts.push(`<div class="callout" style="margin-top:16px"><div class="callout-title">ⓘ Reading the question</div>${esc(q.note)}</div>`);
    if (q.kind === 'tree') {
      body.innerHTML = parts.join('') + '<div class="tree-root" style="margin-top:14px"></div>';
      NFAViz.treeWidget(body.querySelector('.tree-root'), n, q.strings, { hat: q.hat });
      return;
    }
    parts.push('<h4>The NFA</h4><div class="viz-stage"><div class="svg-host dia"></div></div>');
    if (NFA.hasEps(n)) parts.push(`<h4>Step 1 — ε-closure of every state${q.closure ? ' <span class="pill accent">asked in the question</span>' : ''}</h4><div class="clos"></div>`);
    parts.push(`<h4>${NFA.hasEps(n) ? 'Step 2' : 'Step 1'} — subset construction, one cell at a time</h4><div class="conv-root"></div>`);
    body.innerHTML = parts.join('');
    NFAViz.diagram(body.querySelector('.dia'), n);
    if (NFA.hasEps(n)) NFAViz.closureTable(body.querySelector('.clos'), n);
    NFAViz.convWidget(body.querySelector('.conv-root'), n);
  }

  const groups = {
    'list-tree': Q.filter(q => q.kind === 'tree'),
    'list-nfa': Q.filter(q => q.kind === 'conv' && !NFA.hasEps(parse(q))),
    'list-enfa': Q.filter(q => q.kind === 'conv' && NFA.hasEps(parse(q))),
  };
  for (const [id, qs] of Object.entries(groups)) {
    const el = document.getElementById(id);
    el.innerHTML = qs.map(card).join('');
    for (const suffix of ['-n', '-n2']) {
      const cnt = document.getElementById(id + suffix);
      if (cnt) cnt.textContent = qs.length;
    }
  }
  const clo = document.getElementById('list-closure');
  if (clo) clo.innerHTML = Q.filter(q => q.closure).map(q => `<a class="chip" href="#q-${q.id}">${esc(q.src)}</a>`).join(' ');

  document.querySelectorAll('details.q').forEach(el => {
    const q = Q.find(x => x.id === el.dataset.id);
    el.addEventListener('toggle', () => { if (el.open) fill(el, q); });
  });

  // worked examples in the notes
  document.querySelectorAll('[data-example-tree]').forEach(el => {
    NFAViz.treeWidget(el, NFA.parse(M[el.dataset.exampleTree]), el.dataset.strings.split(','));
  });
  document.querySelectorAll('[data-example-closure]').forEach(el => NFAViz.closureTable(el, NFA.parse(M[el.dataset.exampleClosure])));
  document.querySelectorAll('[data-example-conv]').forEach(el => NFAViz.convWidget(el, NFA.parse(M[el.dataset.exampleConv])));
  document.querySelectorAll('[data-example-diagram]').forEach(el => NFAViz.diagram(el, NFA.parse(M[el.dataset.exampleDiagram])));

  // deep links
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id.startsWith('q-')) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.open = true;
    setTimeout(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('anchor-flash'); }, 60);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // playground
  const pg = document.getElementById('pg-text');
  if (pg) {
    const out = document.getElementById('pg-out'), err = document.getElementById('pg-err');
    const go = () => {
      err.textContent = '';
      let n;
      try { n = NFA.parse(pg.value); NFA.subset(n); } catch (e) { err.textContent = e.message; return; }
      const str = document.getElementById('pg-str').value.trim();
      out.innerHTML = `<h4>Your NFA</h4><div class="viz-stage"><div class="svg-host dia"></div></div>
        ${NFA.hasEps(n) ? '<h4>ε-closure of every state</h4><div class="clos"></div>' : ''}
        <h4>NFA tree</h4><div class="tr"></div>
        <h4>Conversion to DFA</h4><div class="cv"></div>`;
      NFAViz.diagram(out.querySelector('.dia'), n);
      if (NFA.hasEps(n)) NFAViz.closureTable(out.querySelector('.clos'), n);
      NFAViz.treeWidget(out.querySelector('.tr'), n, [str]);
      NFAViz.convWidget(out.querySelector('.cv'), n);
    };
    document.getElementById('pg-go').addEventListener('click', go);
    document.getElementById('pg-load').addEventListener('change', e => {
      const q = Q.find(x => x.id === e.target.value);
      if (!q) return;
      pg.value = M[q.nfa] || q.nfa;
      document.getElementById('pg-str').value = (q.strings || [''])[0];
      go();
    });
    document.getElementById('pg-load').innerHTML = '<option value="">Load a past-paper NFA…</option>' +
      Q.map(q => `<option value="${q.id}">${esc(q.src)} — ${q.kind === 'tree' ? 'tree' : 'conversion'}</option>`).join('');
  }
})();
