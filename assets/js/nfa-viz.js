// NFA visual widgets (needs viz-global.js, nfa-engine.js, dfa-viz.js).
//   NFAViz.diagram(host, nfa)              → { highlight(setOfStates, firedEdges) }
//   NFAViz.treeWidget(root, nfa, strings)  → NFA tree + set simulation + δ̂ table
//   NFAViz.closureTable(root, nfa)         → ε-closure of each state, with the ε-paths
//   NFAViz.convWidget(root, nfa)           → subset-construction stepper + final DFA
(function () {
  const E = NFA.EPS;
  let vizPromise = null;
  const getViz = () => (vizPromise ||= Viz.instance());
  let uid = 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = s => '"' + String(s).replace(/"/g, '\\"') + '"';
  const setTxt = (n, set) => NFA.setName(n, set instanceof Set ? set : new Set(set));

  function finish(svg, cls) {
    svg.classList.add('dfa-svg');
    if (cls) svg.classList.add(cls);
    const wpt = parseFloat(svg.getAttribute('width'));
    svg.removeAttribute('height');
    svg.setAttribute('width', Math.round(wpt * 1.3) + 'px');
    return svg;
  }

  // ---------- NFA state diagram ----------
  function diagram(host, n) {
    const p = 'n' + (++uid) + '_';
    const idx = Object.fromEntries(n.states.map((s, i) => [s, i]));
    const L = ['digraph G {', 'rankdir=LR; bgcolor="transparent"; nodesep=0.35; ranksep=0.55; pad=0.15;',
      'node [shape=circle fontname="JetBrains Mono" fontsize=12 margin=0.02 width=0.5 fixedsize=false];',
      'edge [fontname="JetBrains Mono" fontsize=12 arrowsize=0.7];',
      '__s [shape=point style=invis width=0.01 height=0.01 label=""];',
      `__s -> s${idx[n.start]} [class="start"];`];
    n.states.forEach((s, i) => {
      const acc = n.accept.includes(s);
      L.push(`s${i} [id=${q(p + 's' + i)} label=${q(s)} class=${q('state' + (acc ? ' accept' : ''))}${acc ? ' shape=doublecircle' : ''}];`);
    });
    const groups = new Map();
    for (const s of n.states) for (const a of [...n.sigma, E]) for (const t of NFA.next(n, s, a)) {
      const k = idx[s] + '_' + idx[t];
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(a);
    }
    for (const [k, syms] of groups) {
      const [i, j] = k.split('_');
      L.push(`s${i} -> s${j} [id=${q(p + 'e' + k)} label=${q(' ' + syms.join(',') + ' ')}${syms.includes(E) ? ' class="eps"' : ''}];`);
    }
    L.push('}');
    let svg = null;
    host.innerHTML = '<span class="loading">Drawing the NFA…</span>';
    const ready = getViz().then(viz => {
      svg = finish(viz.renderSVGElement(L.join('\n')));
      host.replaceChildren(svg);
    }).catch(e => { host.innerHTML = '<span class="loading">Could not draw: ' + esc(e.message) + '</span>'; });
    return {
      ready,
      highlight(set, fired, cls) {
        if (!svg) return;
        svg.querySelectorAll('.cur,.fire,.final-ok,.final-no').forEach(el => el.classList.remove('cur', 'fire', 'final-ok', 'final-no'));
        for (const s of set || []) svg.querySelector('#' + p + 's' + idx[s])?.classList.add(cls || 'cur');
        for (const [a, b] of fired || []) svg.querySelector('#' + p + 'e' + idx[a] + '_' + idx[b])?.classList.add('fire');
      },
    };
  }

  // ---------- computation tree ----------
  function treeDot(n, t, upto, p, w) {
    const L = ['digraph T {', 'rankdir=TB; bgcolor="transparent"; nodesep=0.18; ranksep=0.32; pad=0.1;',
      'node [shape=circle fontname="JetBrains Mono" fontsize=11 margin=0.02 width=0.42 fixedsize=false];',
      'edge [fontname="JetBrains Mono" fontsize=11 arrowsize=0.6];'];
    // mark nodes on an accepting path
    const good = new Set();
    (function mark(x) { let ok = x.status === 'accept' && x.pos <= upto; for (const c of x.children) if (mark(c)) ok = true; if (ok) good.add(x.id); return ok; })(t.root);
    (function walk(x) {
      const st = x.status && x.pos <= upto && (x.status !== 'accept' || x.pos === w.length) ? x.status : null;
      const cls = ['tnode', st === 'accept' ? 'final-ok' : '', st === 'dead' || st === 'reject' ? 'final-no' : '', good.has(x.id) && upto >= w.length ? 'path' : ''].join(' ');
      const mark = st === 'accept' ? ' ✓' : st === 'dead' ? ' ✗' : st === 'reject' ? ' ✗' : '';
      L.push(`t${x.id} [id=${q(p + 't' + x.id)} label=${q(x.state + mark)} class=${q(cls)}${n.accept.includes(x.state) ? ' shape=doublecircle' : ''}];`);
      for (const c of x.children) {
        if (c.pos > upto) continue;
        L.push(`t${x.id} -> t${c.id} [label=${q(' ' + c.via + ' ')} class=${q((c.via === E ? 'eps ' : '') + (good.has(c.id) && upto >= w.length ? 'fire' : ''))}];`);
        walk(c);
      }
    })(t.root);
    L.push('}');
    return L.join('\n');
  }

  function treeWidget(root, n, strings, opts = {}) {
    root.innerHTML = `
      <div class="viz-stage"><div class="svg-host nfa-host"></div></div>
      <div class="viz-controls">
        <input type="text" class="inp" spellcheck="false" autocomplete="off" aria-label="Input string" placeholder="type a string over Σ = {${n.sigma.join(', ')}}">
        <button class="btn primary play" type="button">▶ Run</button>
        <button class="btn back" type="button" title="Step back">◀</button>
        <button class="btn step" type="button" title="Read one more symbol">Step ▶</button>
        <button class="btn reset" type="button">Reset</button>
        <button class="btn all" type="button">Show whole tree</button>
      </div>
      <div class="chips" style="margin-top:8px">${strings.map(s => `<button type="button" class="chip ${opts.mark ? (NFA.run(n, s).accepted ? 'ok' : 'no') : ''}" data-s="${esc(s)}">${esc(s || 'ε')}</button>`).join('')}${opts.mark ? '<span class="small muted">&nbsp;green = accepted, red = rejected</span>' : ''}</div>
      <div class="tape"></div>
      <div class="status"></div>
      <h4>${opts.hat ? 'δ̂ (extended transition function)' : 'Set of active states after each symbol'}</h4>
      <div class="table-scroll"><table class="tt hat"></table></div>
      <h4>NFA tree</h4>
      <div class="viz-stage tree-stage"><div class="svg-host tree-host"></div></div>
      <p class="small muted tree-legend">Each level reads one symbol. ε-edges (dashed) do not read anything. ✓ = the input is finished in an accept state, ✗ = the branch dies (no edge for the next symbol) or finishes in a non-accept state. Green path = an accepting computation.</p>`;
    const $ = s => root.querySelector(s);
    const dia = diagram($('.nfa-host'), n);
    const p = 't' + (++uid) + '_';
    let w = strings[0] || '', pos = 0, run = null, t = null, timer = null, bad = null;

    function setInput(s) {
      stop();
      w = s; pos = 0;
      bad = [...w].find(c => !n.sigma.includes(c)) || null;
      if (!bad) { run = NFA.run(n, w); t = NFA.tree(n, w, 300); }
      $('.inp').value = w;
      render(true);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    let lastTreeKey = '';
    function render() {
      $('.tape').innerHTML = w.length ? [...w].map((c, k) => `<div class="cell ${k < pos ? 'done' : ''} ${k === pos ? 'now' : ''}">${esc(c)}</div>`).join('') : '<div class="cell eps">ε (empty string)</div>';
      if (bad) { $('.status').innerHTML = `<span class="verdict no">“${esc(bad)}” is not in Σ</span>`; return; }
      const st = run.steps[pos];
      const acc = [...st.closed].some(s => n.accept.includes(s));
      const done = pos === w.length;
      const fired = [];
      if (pos > 0) {
        const prev = run.steps[pos - 1].closed;
        for (const s of prev) for (const t2 of NFA.next(n, s, w[pos - 1])) fired.push([s, t2]);
      }
      dia.ready.then(() => dia.highlight(st.closed, fired, done && w.length ? (acc ? 'final-ok' : 'final-no') : 'cur'));
      let s = done
        ? (acc ? `<span class="verdict ok">✓ ACCEPTED</span><span>the final set ${esc(setTxt(n, st.closed))} contains an accept state (${n.accept.filter(x => st.closed.has(x)).join(', ')})</span>`
               : `<span class="verdict no">✗ REJECTED</span><span>the final set ${esc(setTxt(n, st.closed))} has no accept state${st.closed.size ? '' : ' — every branch died'}</span>`)
        : `<span class="pill">read ${pos}/${w.length}</span><span>active states: <b class="mono">${esc(setTxt(n, st.closed))}</b></span>`;
      $('.status').innerHTML = s;
      // δ̂ table
      let h = '<thead><tr><th>step</th><th>read</th>' + (NFA.hasEps(n) ? '<th>move</th><th>ε-closure</th>' : '<th>active states</th>') + '</tr></thead><tbody>';
      run.steps.forEach((r, k) => {
        if (k > pos) return;
        const pre = w.slice(0, k);
        const label = opts.hat ? `δ̂(${n.start}, ${pre || 'ε'})` : (k === 0 ? 'start' : String(k));
        h += `<tr class="${k === pos ? 'cur' : ''}"><td class="sn">${esc(label)}</td><td>${k ? esc(r.sym) : '—'}</td>` +
          (NFA.hasEps(n) ? `<td>${k ? esc(setTxt(n, r.moved)) : esc('{' + n.start + '}')}</td>` : '') + `<td><b>${esc(setTxt(n, r.closed))}</b></td></tr>`;
      });
      $('.hat').innerHTML = h + '</tbody>';
      // tree
      const key = w + '|' + pos;
      if (key !== lastTreeKey) {
        lastTreeKey = key;
        if (t.truncated) {
          $('.tree-host').innerHTML = '<span class="loading">This tree has more than 300 branches, too big to draw usefully. Use the active-set table above: it gives the same answer.</span>';
        } else getViz().then(viz => {
          if (lastTreeKey !== key) return;
          $('.tree-host').replaceChildren(finish(viz.renderSVGElement(treeDot(n, t, pos, p, w)), 'tree-svg'));
        });
      }
      $('.step').disabled = pos >= w.length;
      $('.back').disabled = pos === 0;
      $('.play').textContent = timer ? '❚❚ Pause' : (pos >= w.length && w.length ? '↻ Replay' : '▶ Run');
    }
    function play() {
      if (timer) { stop(); render(); return; }
      if (bad) return;
      if (pos >= w.length) pos = 0;
      render();
      timer = setInterval(() => { if (pos >= w.length) { stop(); render(); return; } pos++; render(); if (pos >= w.length) { stop(); render(); } }, 900);
      render();
    }
    $('.inp').addEventListener('input', e => setInput(e.target.value.trim()));
    $('.inp').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); play(); } });
    $('.play').addEventListener('click', play);
    $('.step').addEventListener('click', () => { stop(); if (pos < w.length) { pos++; render(); } });
    $('.back').addEventListener('click', () => { stop(); if (pos > 0) { pos--; render(); } });
    $('.reset').addEventListener('click', () => { stop(); pos = 0; render(); });
    $('.all').addEventListener('click', () => { stop(); pos = w.length; render(); });
    root.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setInput(b.dataset.s); });
    setInput(w);
  }

  // ---------- ε-closure table ----------
  function closureTable(root, n) {
    let h = '<div class="table-scroll"><table class="tt"><thead><tr><th>state</th><th>ε-closure</th><th>how (follow ε-edges only)</th></tr></thead><tbody>';
    for (const s of n.states) {
      const c = NFA.eclose(n, [s]);
      const how = c.edges.length ? c.edges.map(([a, b]) => `${a} –ε→ ${b}`).join(', ') : 'no ε-edges leave it';
      h += `<tr><td class="sn">${esc(s)}</td><td><b>${esc(setTxt(n, c.set))}</b></td><td style="text-align:left">${esc(how)}</td></tr>`;
    }
    root.innerHTML = h + '</tbody></table></div><p class="small muted" style="margin-top:6px">Every state is in its own ε-closure. Follow chains of ε-edges as far as they go (q –ε→ r –ε→ s puts both r and s in).</p>';
  }

  // ---------- subset construction stepper ----------
  function convWidget(root, n) {
    const sub = NFA.subset(n);
    const eps = sub.eps;
    const cells = [];
    sub.rows.forEach((r, i) => n.sigma.forEach(a => cells.push([i, a])));
    root.innerHTML = `
      <div class="callout tip" style="margin-top:12px"><div class="callout-title">Start state of the DFA</div>${eps
        ? `ε-closure(${esc(n.start)}) = <b class="mono">${esc(sub.rows[0].name)}</b>`
        : `just {${esc(n.start)}} — an NFA without ε needs no closure`}</div>
      <div class="viz-controls">
        <button class="btn primary next" type="button">Next cell ▶</button>
        <button class="btn prev" type="button">◀</button>
        <button class="btn all" type="button">Fill whole table</button>
        <button class="btn reset" type="button">Reset</button>
        <span class="small muted prog"></span>
      </div>
      <div class="callout explain" style="margin-top:12px; min-height:52px"></div>
      <div class="table-scroll"><table class="tt conv"></table></div>
      <p class="small muted" style="margin-top:6px">→ start, * accept (the set contains an NFA accept state: ${esc(n.accept.join(', '))}). ∅ is the dead state. New sets are added as rows as soon as they appear.</p>
      <div class="dfa-out" hidden>
        <h4>Resulting DFA — run it</h4>
        <div class="dfa-viz"></div>
        <div class="qcols"><div><h4>What each DFA state is</h4><div class="dfa-mean"></div></div><div><h4>DFA transition table</h4><div class="dfa-tab"></div></div></div>
      </div>`;
    const $ = s => root.querySelector(s);
    let k = 0, mounted = false;

    function explain(i, a) {
      const r = sub.rows[i], c = r.cells[a];
      const parts = c.parts.map(([s, t]) => `δ(${s}, ${a}) = ${t.length ? '{' + t.join(',') + '}' : '∅'}`).join(', ');
      const target = sub.rows[c.to];
      const before = new Set([0]);
      cells.slice(0, cells.findIndex(x => x[0] === i && x[1] === a)).forEach(([ii, aa]) => before.add(sub.rows[ii].cells[aa].to));
      const isNew = !before.has(c.to);
      let s = `<b>δ'(${esc(r.name)}, ${esc(a)})</b>: ${esc(parts || 'no states')}<br>` +
        `union = <span class="mono">${esc(setTxt(n, c.moved))}</span>`;
      if (eps) s += ` → ε-closure = <b class="mono">${esc(target.name)}</b>`;
      else s += ` = <b class="mono">${esc(target.name)}</b>`;
      if (isNew) s += ` <span class="pill accent">new state → add a row</span>`;
      if (target.dead) s += ' <span class="pill no">∅ = dead state</span>';
      return s;
    }

    function render() {
      const shown = new Set(cells.slice(0, k).map(([i, a]) => i + '|' + a));
      const visibleRows = new Set([0]);
      cells.slice(0, k).forEach(([i, a]) => visibleRows.add(sub.rows[i].cells[a].to));
      let h = '<thead><tr><th>DFA state</th>' + n.sigma.map(a => `<th>${esc(a)}</th>`).join('') + '</tr></thead><tbody>';
      sub.rows.forEach((r, i) => {
        if (!visibleRows.has(i)) return;
        h += `<tr class="${r.dead ? 'dead' : ''}"><td class="sn">${i === 0 ? '→' : ''}${r.accept ? '*' : ''}${esc(r.name)}</td>`;
        for (const a of n.sigma) {
          const on = shown.has(i + '|' + a);
          const last = k > 0 && cells[k - 1][0] === i && cells[k - 1][1] === a;
          h += `<td class="${last ? 'fire' : ''}">${on ? esc(sub.rows[r.cells[a].to].name) : ''}</td>`;
        }
        h += '</tr>';
      });
      $('.conv').innerHTML = h + '</tbody>';
      $('.explain').innerHTML = k === 0 ? 'Press <b>Next cell</b>. For each DFA state (a set S) and each symbol a: take every NFA move from the states in S on a, union them' + (eps ? ', then take the ε-closure.' : '.') : explain(...cells[k - 1]);
      $('.prog').textContent = `${k} / ${cells.length} cells`;
      $('.next').disabled = k >= cells.length;
      $('.prev').disabled = k === 0;
      if (k >= cells.length) {
        $('.dfa-out').hidden = false;
        if (!mounted) {
          mounted = true;
          DFAViz.mount($('.dfa-viz'), NFA.toDFA(n, sub), { meaningEl: $('.dfa-mean'), tableEl: $('.dfa-tab') });
        }
      }
    }
    $('.next').addEventListener('click', () => { if (k < cells.length) { k++; render(); } });
    $('.prev').addEventListener('click', () => { if (k > 0) { k--; render(); } });
    $('.all').addEventListener('click', () => { k = cells.length; render(); });
    $('.reset').addEventListener('click', () => { k = 0; render(); });
    render();
    return sub;
  }

  // ---------- NFA transition table (sets) and 5-tuple ----------
  function nfaTable(root, n, labels) {
    const cols = [...n.sigma, ...(NFA.hasEps(n) ? [E] : [])];
    let h = '<div class="table-scroll"><table class="tt"><thead><tr><th>δ</th>' + cols.map(a => `<th>${esc(a)}</th>`).join('') + '</tr></thead><tbody>';
    for (const s of n.states) {
      h += `<tr><td class="sn">${s === n.start ? '→' : ''}${n.accept.includes(s) ? '*' : ''}${esc(s)}</td>` +
        cols.map(a => { const t = NFA.next(n, s, a); return `<td>${t.length ? esc('{' + t.join(',') + '}') : '∅'}</td>`; }).join('') + '</tr>';
    }
    root.innerHTML = h + '</tbody></table></div><p class="small muted" style="margin-top:6px">→ start, * accept. Each cell is a <b>set</b> of states (∅ = no edge).</p>' +
      `<div class="tuple" style="margin-top:10px">N = (Q, Σ, δ, q₀, F)<br>Q = {${esc(n.states.join(', '))}}<br>Σ = {${esc(n.sigma.join(', '))}}<br>` +
      `δ : Q × Σ${NFA.hasEps(n) ? '<sub>ε</sub>' : ''} → P(Q) &nbsp;(the table above)<br>q₀ = ${esc(n.start)}<br>F = {${esc(n.accept.join(', '))}}</div>`;
  }

  window.NFAViz = { diagram, treeWidget, closureTable, convWidget, nfaTable };
})();
