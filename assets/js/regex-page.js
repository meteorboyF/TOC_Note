// Builds regex.html from window.RE_TOPIC.
(function () {
  const T = window.RE_TOPIC;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const show = w => (w === '' ? 'ε' : w);
  const isPast = q => /\d{4}/.test(q.src);
  const qs = Object.entries(T.questions).map(([id, q]) => ({ id, kind: 'write', ...q }));
  // mirror versions become cards of their own, kept right under the original
  const mirrorCards = [];
  for (const [id, list] of Object.entries(T.mirrors || {})) {
    const o = qs.find(x => x.id === id);
    o.mirrors = list.map((m, k) => m.see ? m : { ...m, id: id + '~m' + k, kind: 'write', type: o.type, sigma: o.sigma, src: 'Mirror', orig: o });
    o.mirrors.forEach(m => { if (!m.see) mirrorCards.push(m); });
  }
  const all = qs.concat(mirrorCards);
  const tester = q => {
    if (q.kind === 'equal') { const rx = RE.compile(q.left); return w => rx.test(w); }
    const rx = q.js ? new RegExp('^(?:' + q.js + ')$') : RE.compile(q.re);
    return w => rx.test(w);
  };

  // ---------- small reusable widgets ----------
  function testBox(root, test, sigma) {
    root.innerHTML = `<div class="widget-row"><label>Test a string: <input type="text" class="t-in" style="width:180px" placeholder="e.g. ${esc(sigma.slice(0, 3).join(''))}"></label><span class="t-out"></span></div>`;
    const inp = root.querySelector('.t-in'), out = root.querySelector('.t-out');
    inp.addEventListener('input', () => {
      const w = inp.value.trim();
      const bad = [...w].find(c => !sigma.includes(c));
      out.innerHTML = bad ? `<span class="verdict no">“${esc(bad)}” is not in Σ</span>`
        : test(w) ? `<span class="verdict ok">✓ “${esc(show(w))}” matches</span>` : `<span class="verdict no">✗ “${esc(show(w))}” does not match</span>`;
    });
  }
  function checkBox(root, truth, sigma, label) {
    root.innerHTML = `<div class="callout good" style="margin-top:12px"><div class="callout-title">🧪 Check your own answer</div>
      <div class="widget-row" style="margin:6px 0 0"><input type="text" class="c-in" style="flex:1 1 260px" placeholder="type your RE, e.g. (a + b)*bba(a + b)*"><button class="btn primary c-go" type="button">Check</button></div>
      <div class="c-out small" style="margin-top:6px"></div>
      <p class="small muted" style="margin:6px 0 0">Write + for union, * for star, ⁺ (or ^+) for one-or-more, ε for the empty string. ${label || ''}</p></div>`;
    const go = () => {
      const src = root.querySelector('.c-in').value, out = root.querySelector('.c-out');
      if (!src.trim()) return;
      let rx;
      try { rx = RE.compile(src); } catch (e) { out.innerHTML = `<span style="color:var(--reject)">${esc(e.message)}</span>`; return; }
      const extra = RE.symbols(src).filter(c => !sigma.includes(c));
      if (extra.length) { out.innerHTML = `<span style="color:var(--reject)">uses symbols not in Σ: ${esc(extra.join(', '))}</span>`; return; }
      const d = RE.diff(w => rx.test(w), truth, sigma);
      out.innerHTML = !d
        ? `<span style="color:var(--accept)"><b>✓ Correct!</b> Your RE matches exactly the right strings (checked every string up to length ${RE.bound(sigma.length)}).</span>`
        : `<span style="color:var(--reject)"><b>✗ Not quite.</b> Your RE ${d.a ? 'matches' : 'does not match'} <b class="mono">“${esc(show(d.w))}”</b>, but that string ${d.b ? 'is' : 'is not'} in the language.</span>`;
    };
    root.querySelector('.c-go').addEventListener('click', go);
    root.querySelector('.c-in').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }
  function chips(list, cls) {
    return list.map(w => `<span class="chip ${cls}">${esc(show(w))}</span>`).join(' ');
  }
  function nfaButton(root, src) {
    root.innerHTML = '<button type="button" class="btn">Show it as an ε-NFA (Sipser construction) ▾</button><div class="nfa-out"></div>';
    root.querySelector('button').addEventListener('click', e => {
      e.target.remove();
      const n = NFABuild.re(RE.toBuilder(src));
      const out = root.querySelector('.nfa-out');
      out.innerHTML = `<p class="small muted">${n.states.length} states. More on this construction on the <a href="enfa.html#t-re">ε-NFA page</a>.</p><div class="w"></div>`;
      NFAViz.treeWidget(out.querySelector('.w'), n, RE.members(w => RE.compile(src).test(w), n.sigma, 3).filter(Boolean).slice(0, 3), { mark: true });
    });
  }

  // strings where the note's version and the verified answer disagree (shortest first)
  const diffCache = {};
  function noteDiffs(q) {
    if (diffCache[q.id]) return diffCache[q.id];
    const nx = RE.compile(q.noteRe), test = tester(q), out = [];
    for (const w of RE.strings([...q.sigma], RE.bound(q.sigma.length, 60000))) {
      if (nx.test(w) !== test(w)) { out.push({ w, note: nx.test(w) }); if (out.length >= 4) break; }
    }
    return (diffCache[q.id] = out);
  }
  function noteBox(q) {
    if (!q.noteRe) return '';
    const d = noteDiffs(q);
    const head = `<div class="callout ${d.length ? 'trap' : 'good'}" style="margin-top:12px"><div class="callout-title">📝 Your class note writes</div><code class="re-big">${esc(q.noteRe)}</code>`;
    const body = !d.length
      ? '<p style="margin:6px 0 0">✓ Same language as the answer above (machine-checked). Both are correct.</p>'
      : `<p style="margin:6px 0 0">✗ Not the same language. ${d.map(x => `“<b class="mono">${esc(show(x.w))}</b>” ${x.note ? 'is matched by the note but is <b>not</b> in L' : 'is in L but the note <b>misses</b> it'}`).join('; ')}.</p>`;
    return head + body + (q.noteText ? `<p class="small" style="margin:6px 0 0">${esc(q.noteText)}</p>` : '') + '</div>';
  }

  // ---------- cards ----------
  function card(q) {
    const pills = [
      q.orig ? `<span class="pill mirror">⇄ Mirror · ${esc(q.rel)}</span>` : '',
      q.src === 'Class note' ? '<span class="pill accent">📝 Class note</span>' : '',
      isPast(q) ? `<span class="pill warn">${esc(q.src)}</span>` : '',
      q.noteRe ? (noteDiffs(q).length ? '<span class="pill no">note has a mistake</span>' : '<span class="pill ok">note’s answer ✓</span>') : '',
      q.kind === 'equal' ? '<span class="pill">identity</span>' : '',
      q.kind === 'member' ? '<span class="pill">does it match?</span>' : q.kind === 'describe' ? '<span class="pill">describe the language</span>' : '',
    ].join('');
    return `<details class="q${q.orig ? ' q-mirror' : ''}" id="q-${q.id}" data-id="${q.id}" ${q.worked ? 'open' : ''}>
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills}</span><span class="small">${esc(q.q)}</span></span></summary>
      <div class="qbody"></div></details>`;
  }

  function fill(el, q) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    const sigma = [...q.sigma], test = tester(q);
    const h = [];
    if (q.note) h.push(`<div class="callout" style="margin-top:16px"><div class="callout-title">ⓘ Reading the question</div>${esc(q.note)}</div>`);

    if (q.kind === 'equal') {
      const L = RE.compile(q.left), R = RE.compile(q.right), d = RE.diff(w => L.test(w), w => R.test(w), sigma);
      h.push(`<div class="callout good" style="margin-top:16px"><div class="callout-title">✍ Answer</div><code class="re-big">${esc(q.left)} = ${esc(q.right)}</code></div>`);
      h.push(`<h4>Why</h4><p>${esc(q.idea)}</p><p class="small muted">${d ? '✗ differs on ' + esc(show(d.w)) : '✓ Machine-checked: both sides describe exactly the same strings (every string up to length ' + RE.bound(sigma.length) + ').'}</p>`);
      h.push(`<h4>Shortest strings in the language</h4><p>${chips(RE.members(test, sigma, 14), 'ok')}</p><div class="tb"></div>`);
    } else if (q.kind === 'member') {
      h.push(`<h4>The expression</h4><p><code class="re-big">${esc(q.re)}</code></p><h4>Answers</h4><table class="t"><tbody>` +
        q.checks.map(([w, ok, why]) => `<tr><td class="mono" style="width:130px">${esc(w)}</td><td style="width:120px"><span class="pill ${ok ? 'ok' : 'no'}">${ok ? 'matches' : 'does not match'}</span></td><td>${esc(why)}</td></tr>`).join('') + '</tbody></table>');
      h.push(`<h4>Shortest strings that match</h4><p>${chips(RE.members(test, sigma, 14), 'ok')}</p><div class="tb"></div><div class="nb"></div>`);
    } else if (q.kind === 'describe') {
      h.push(`<h4>The expression</h4><p><code class="re-big">${esc(q.re)}</code></p>`);
      h.push(`<div class="callout good"><div class="callout-title">✍ Answer</div>${esc(q.answer)}</div>`);
      h.push(`<h4>Shortest strings in the language</h4><p>${chips(RE.members(test, sigma, 14), 'ok')}</p><div class="tb"></div><div class="nb"></div>`);
    } else if (q.kind === 'dfa2re') {
      h.push('<h4>The DFA</h4><div class="dfa-w"></div>');
      h.push(`<h4>Step by step (equations + Arden’s rule)</h4><ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`);
      h.push(`<div class="callout good"><div class="callout-title">✍ Answer</div><code class="re-big">${esc(q.re)}</code><p class="small muted" style="margin:6px 0 0">✓ Machine-checked: this RE and the DFA accept exactly the same strings (every string up to length ${RE.bound(2)}).</p></div>`);
      h.push('<div class="tb"></div><div class="cb"></div>');
    } else if (q.type === 'story') {
      h.push(`<div class="callout good" style="margin-top:16px"><div class="callout-title">✍ Answer</div>${esc(q.answer)}</div>`);
      h.push(`<p>Compact form: <code>${esc(q.show)}</code></p><div class="tb"></div>`);
    } else {
      if (q.orig) h.push(`<div class="callout mirror-how" style="margin-top:16px"><div class="callout-title">⇄ Mirror of</div>${esc(q.orig.q)}<br>Original answer: <code>${esc(q.orig.re || q.orig.left)}</code></div>`);
      h.push(`<div class="callout good" style="margin-top:16px"><div class="callout-title">✍ Answer</div><code class="re-big">${esc(q.re)}</code></div>`);
      if (q.idea) h.push(`<h4>Why</h4><p>${esc(q.idea)}</p>`);
      h.push(noteBox(q));
      if (q.trap) h.push(`<div class="callout trap"><div class="callout-title">⚠ Watch out</div>${esc(q.trap)}</div>`);
      const yes = RE.members(test, sigma, 10), no = RE.members(w => !test(w), sigma, 8);
      h.push(`<div class="sample-rows"><div class="chips"><span class="lbl">In L</span>${chips(yes, 'ok')}</div><div class="chips"><span class="lbl">Not in L</span>${chips(no, 'no')}</div></div>`);
      h.push(`<p class="small muted" style="margin-top:8px">✓ Machine-checked against the exact language on every string up to length ${RE.bound(sigma.length)}.</p>`);
      h.push('<div class="tb"></div><div class="cb"></div><div class="nb"></div>');
    }
    body.innerHTML = h.join('');
    const tb = body.querySelector('.tb'); if (tb) testBox(tb, test, sigma);
    const cb = body.querySelector('.cb'); if (cb) checkBox(cb, test, sigma);
    const nb = body.querySelector('.nb'); if (nb && !q.js && !q.noNfa) nfaButton(nb, q.re);
    if (q.kind === 'dfa2re') {
      const d = q.dfa, idx = Object.fromEntries(d.states.map((s, i) => [s, i]));
      DFAViz.mount(body.querySelector('.dfa-w'), {
        sigma, symLabels: {},
        states: d.states.map(s => ({ name: s, accept: d.accept.includes(s), dead: false, label: '' })),
        delta: d.states.map(s => Object.fromEntries(sigma.map(a => [a, idx[d.delta[s][a]]]))),
        samples: { acc: RE.members(test, sigma, 5), rej: RE.members(w => !test(w), sigma, 4) },
      }, {});
    }
  }

  const main = document.getElementById('types'), side = document.getElementById('side-types');
  const byType = Object.fromEntries(T.types.map(t => [t.key, qs.filter(q => q.type === t.key)]));
  const placed = new Set();
  const link = m => `<div class="mirror-link">⇄ mirror · ${esc(m.rel)}</div>`;
  function pair(q) {
    if (placed.has(q.id)) return '';
    placed.add(q.id);
    const parts = [card(q)];
    for (const m of q.mirrors || []) {
      if (!m.see) { parts.push(link(m) + card(m)); continue; }
      if (placed.has(m.see)) continue;
      const t = qs.find(x => x.id === m.see);
      placed.add(t.id);
      parts.push(link(m) + card(t));
      for (const m2 of t.mirrors || []) if (!m2.see) parts.push(link(m2) + card(m2));
    }
    return q.mirrors ? `<div class="qpair">${parts.join('')}</div>` : parts.join('');
  }
  const pairFrom = q => pair(qs.find(x => x.id === q.seeOf));
  // a question that is the `see` target of another is placed with it
  qs.forEach(q => (q.mirrors || []).forEach(m => { if (m.see) qs.find(x => x.id === m.see).seeOf = q.id; }));
  side.innerHTML = T.types.map(t => `<a href="#t-${t.key}" data-key="${t.key}"><span class="num">${t.n}</span><span>${esc(t.title)}</span><span class="count">${byType[t.key].length || ''}</span></a>`).join('');
  main.innerHTML = T.types.map(t => `<section class="type-section" id="t-${t.key}">
      <div class="type-head"><span class="tnum">Type ${t.n}</span><h2>${esc(t.title)}</h2><span class="pill">${esc(t.tag)}</span></div>
      <div class="callout"><div class="callout-title">🔍 How to recognise it</div>${t.cue}</div>
      <div class="type-grid">
        <div class="callout tip recipe"><div class="callout-title">🧭 Recipe</div><ol>${t.recipe.map(r => `<li>${r}</li>`).join('')}</ol></div>
        <div class="callout trap"><div class="callout-title">💡 Tricks & traps</div><ul>${t.tricks.map(r => `<li>${r}</li>`).join('')}</ul></div>
      </div>
      ${t.key !== 'read' && t.key !== 'story' && t.key !== 'dfa' ? '<div class="small muted" style="margin:6px 0">⇄ Every question below is followed by its <b style="color:var(--mirror)">mirror</b> (the opposite condition), solved and verified the same way.</div>' : ''}
      ${byType[t.key].some(q => !isPast(q)) ? `<div class="qlist-title">📝 From your class note (${byType[t.key].filter(q => !isPast(q)).length})</div>` + byType[t.key].filter(q => !isPast(q)).map(q => q.seeOf ? pairFrom(q) : pair(q)).join('') : ''}
      ${byType[t.key].some(isPast) ? `<div class="qlist-title">Past mid questions of this type (${byType[t.key].filter(isPast).length})</div>` + byType[t.key].filter(isPast).map(q => q.seeOf ? pairFrom(q) : pair(q)).join('') : ''}
      ${t.key === 'read' ? '<p class="small muted">RE → ε-NFA questions (Fall 2018 Q3(a), Spring 2019 Q3(a), Summer 2019 Q3(b), Fall 2023 Q5(a)) are solved on the <a href="enfa.html#t-re">ε-NFA page</a>.</p>' : ''}
    </section>`).join('');
  main.querySelectorAll('details.q').forEach(el => {
    const q = all.find(x => x.id === el.dataset.id);
    el.addEventListener('toggle', () => { if (el.open) fill(el, q); });
  });

  // tools: expand / filter / deep links / scroll-spy
  document.getElementById('open-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = true)));
  document.getElementById('close-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = false)));
  const search = document.getElementById('q-search');
  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    main.querySelectorAll('details.q').forEach(el => {
      const q = all.find(x => x.id === el.dataset.id);
      el.style.display = !term || (q.q + ' ' + q.src + ' ' + (q.rel || '')).toLowerCase().includes(term) ? '' : 'none';
    });
    main.querySelectorAll('.type-section').forEach(sec => { sec.style.display = [...sec.querySelectorAll('details.q')].some(d => d.style.display !== 'none') ? '' : 'none'; });
  });
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id.startsWith('find=')) {
      search.value = id.slice(5); search.dispatchEvent(new Event('input'));
      main.querySelectorAll('details.q').forEach(d => { if (d.style.display !== 'none') d.open = true; });
      setTimeout(() => main.scrollIntoView({ block: 'start' }), 60);
    } else if (id.startsWith('q-')) {
      const el = document.getElementById(id);
      if (el) { el.open = true; setTimeout(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('anchor-flash'); }, 60); }
    }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
  const links = [...side.querySelectorAll('a')];
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.dataset.key === e.target.id.slice(2))); }), { rootMargin: '-80px 0px -70% 0px' });
  main.querySelectorAll('.type-section').forEach(s => obs.observe(s));

  // ---------- playground ----------
  const pin = document.getElementById('pg-re'), psig = document.getElementById('pg-sigma'), pout = document.getElementById('pg-out');
  function play() {
    const src = pin.value;
    let rx;
    try { rx = RE.compile(src); } catch (e) { pout.innerHTML = `<p style="color:var(--reject)">${esc(e.message)}</p>`; return; }
    let sigma = [...new Set(psig.value.replace(/[\s,{}]/g, ''))];
    if (!sigma.length) sigma = RE.symbols(src);
    const test = w => rx.test(w);
    pout.innerHTML = `<p class="small muted">Σ = {${esc(sigma.join(', '))}}</p>
      <div class="sample-rows"><div class="chips"><span class="lbl">matches</span>${chips(RE.members(test, sigma, 20), 'ok')}</div>
      <div class="chips"><span class="lbl">doesn’t</span>${chips(RE.members(w => !test(w), sigma, 10), 'no')}</div></div>
      <div class="tb" style="margin-top:10px"></div><div class="nb" style="margin-top:10px"></div>`;
    testBox(pout.querySelector('.tb'), test, sigma);
    nfaButton(pout.querySelector('.nb'), src);
  }
  if (pin) { document.getElementById('pg-go').addEventListener('click', play); pin.addEventListener('keydown', e => { if (e.key === 'Enter') play(); }); play(); }
})();
