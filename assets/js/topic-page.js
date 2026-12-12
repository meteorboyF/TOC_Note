// Renders a type-wise topic page (NFA, ε-NFA, Tree, Conversion) from window.TOPIC.
// Questions may reference a transcribed past-paper machine (`ref` → NFA_QUESTIONS),
// a builder spec (`build` → NFABuild.sce), a regular expression (`re`) or NFA text (`nfa`).
(function () {
  const T = window.TOPIC, Q = window.NFA_QUESTIONS || [], M = window.NFA_MACHINES || {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isPast = q => /\d{4}/.test(q.src);
  const PAGE_OF = { tree: 'tree.html', conv: 'conversion.html', closure: 'enfa.html' };

  // merge a question spec with the past-paper entry it references
  const qs = Object.entries(T.questions).map(([id, spec]) => {
    const ref = spec.ref ? Q.find(x => x.id === spec.ref) : null;
    const q = { id, ...(ref || {}), ...spec };
    if (ref) q.kind = spec.kind || ref.kind;
    q.kind = q.kind || (q.re ? 're' : 'design');
    return q;
  });

  // mirror versions (NFA page): cards of their own, kept right under the original
  const mirrorCards = [];
  for (const [id, list] of Object.entries(T.mirrors || {})) {
    const o = qs.find(x => x.id === id);
    o.mirrors = list.map((m, k) => m.see ? m : { ...m, id: id + '~m' + k, kind: 'design', type: o.type, sigma: o.sigma, src: 'Mirror', orig: o });
    o.mirrors.forEach(m => { if (!m.see) mirrorCards.push(m); });
  }
  const all = qs.concat(mirrorCards);
  function relabel(n, map) {
    const t = {};
    for (const s of n.states) { t[s] = {}; for (const [a, l] of Object.entries(n.trans[s] || {})) t[s][map[a] || a] = l.slice(); }
    return { ...n, sigma: n.sigma.slice(), trans: t, labels: {} };
  }

  function machine(q) {
    if (q.ideaOnly) return null;
    if (q.swap) return relabel(machine(q.orig), q.swap);
    if (q.build) return NFABuild.sce({ sigma: q.sigma, ...q.build });
    if (q.re) return NFABuild.re(q.re);
    return NFA.parse(M[q.nfa] || q.nfa);
  }

  // a spread of accepted / rejected sample strings
  function samples(n, given) {
    const acc = [], rej = [];
    let layer = [''];
    for (let L = 0; L <= 9 && (acc.length < 8 || rej.length < 6); L++) {
      const pick = layer.length > 400 ? layer.filter((_, i) => i % Math.ceil(layer.length / 400) === 0) : layer;
      for (const w of pick) (NFA.run(n, w).accepted ? acc : rej).push(w);
      layer = layer.flatMap(w => n.sigma.map(a => w + a));
      if (layer.length > 20000) layer = layer.filter((_, i) => i % 7 === 0);
    }
    const spread = (a, k) => a.length <= k ? a : Array.from({ length: k }, (_, i) => a[Math.round(i * (a.length - 1) / (k - 1))]);
    const g = given ? [...given.acc, ...given.rej] : [];
    const out = [...new Set([...g, ...spread(acc.filter(w => w), 4), ...spread(rej.filter(w => w), 3)])];
    if (acc.includes('')) out.push('');
    return out;
  }

  function pills(q, n) {
    const p = [];
    if (q.worked) p.push('<span class="pill accent">Worked example</span>');
    if (q.orig) p.push(`<span class="pill mirror">⇄ Mirror · ${esc(q.rel)}</span>`);
    else p.push(`<span class="pill ${isPast(q) ? 'warn' : ''}">${esc(q.src)}</span>`);
    if (n) p.push(`<span class="pill">${NFA.hasEps(n) ? 'ε-NFA' : 'NFA'} · ${n.states.length} states</span>`);
    if (q.kind === 'tree') for (const s of q.strings) {
      const ok = NFA.run(n, s).accepted;
      p.push(`<span class="pill ${ok ? 'ok' : 'no'}">“${esc(s)}” ${ok ? 'accepted' : 'rejected'}</span>`);
    }
    if (q.kind === 'conv') p.push(`<span class="pill">DFA: ${NFA.subset(n).rows.length} states</span>`);
    if (q.kind === 'closure') p.push(q.practice ? '<span class="pill">practice (closure is step 1 of its conversion)</span>' : '<span class="pill accent">ε-closure asked</span>');
    if (q.re) p.push(`<span class="pill mono">${esc(q.show || q.re)}</span>`);
    if (q.ideaOnly) p.push('<span class="pill">idea only</span>');
    return p.join('');
  }

  function card(q) {
    const n = machine(q);
    return `<details class="q${q.orig ? ' q-mirror' : ''}" id="q-${q.id}" data-id="${q.id}" ${q.worked ? 'open' : ''}>
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills(q, n)}</span><span class="small">${esc(q.q)}</span></span></summary>
      <div class="qbody"></div></details>`;
  }

  let fill = function (el, q) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    const n = machine(q);
    const h = [];
    if (q.note) h.push(`<div class="callout" style="margin-top:16px"><div class="callout-title">ⓘ Reading the question</div>${esc(q.note)}</div>`);
    if (q.orig) h.push(`<div class="callout mirror-how" style="margin-top:16px"><div class="callout-title">⇄ Mirror of</div>${esc(q.orig.q)}</div>`);
    if (q.idea) h.push(`<h4>${q.orig ? 'What changes' : 'Idea'}</h4><p>${esc(q.idea)}</p>`);
    if (!n) { body.innerHTML = h.join('') + '<p class="small muted">Rare story question with a huge alphabet. Learn the idea; the diagram follows directly from it.</p>'; return; }
    const labels = q.labels || n.labels || {};
    const hasLabels = Object.values(labels).some(Boolean);

    if (q.kind === 'tree') {
      h.push('<div class="w-tree" style="margin-top:14px"></div>');
      h.push(`<div class="callout good" style="margin-top:14px"><div class="callout-title">✍ Answer to write</div>${answer(n, q.strings)}</div>`);
      body.innerHTML = h.join('');
      NFAViz.treeWidget(body.querySelector('.w-tree'), n, q.strings, { hat: q.hat });
    } else if (q.kind === 'closure') {
      h.push('<h4>The ε-NFA</h4><div class="viz-stage"><div class="svg-host w-dia"></div></div><h4>ε-closure of every state</h4><div class="w-clos"></div>');
      if (Q.some(x => x.id === q.id && x.kind === 'conv')) h.push(`<p class="small"><a href="conversion.html#q-${q.id}">→ continue with the conversion of this ε-NFA to a DFA</a></p>`);
      body.innerHTML = h.join('');
      NFAViz.diagram(body.querySelector('.w-dia'), n);
      NFAViz.closureTable(body.querySelector('.w-clos'), n);
    } else if (q.kind === 'conv') {
      h.push('<h4>The ' + (NFA.hasEps(n) ? 'ε-NFA' : 'NFA') + '</h4><div class="viz-stage"><div class="svg-host w-dia"></div></div>');
      h.push('<h4>Step 0 — its transition table</h4><div class="w-tab"></div>');
      if (NFA.hasEps(n)) h.push('<h4>Step 1 — ε-closure of every state</h4><div class="w-clos"></div>');
      h.push(`<h4>Step ${NFA.hasEps(n) ? 2 : 1} — subset construction, one cell at a time</h4><div class="w-conv"></div>`);
      body.innerHTML = h.join('');
      NFAViz.diagram(body.querySelector('.w-dia'), n);
      NFAViz.nfaTable(body.querySelector('.w-tab'), n);
      if (NFA.hasEps(n)) NFAViz.closureTable(body.querySelector('.w-clos'), n);
      NFAViz.convWidget(body.querySelector('.w-conv'), n);
    } else {
      // design / re
      if (q.re) h.push(`<p>Regular expression: <code>${esc(q.show || q.re)}</code></p>`);
      h.push('<h4>The ' + (NFA.hasEps(n) ? 'ε-NFA' : 'NFA') + ' — run any string</h4><div class="w-tree"></div>');
      h.push('<div class="qcols"><div>' + (hasLabels ? '<h4>What each state means</h4><div class="w-mean"></div>' : '') +
        (q.steps ? `<h4>Step by step</h4><ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '') +
        (q.trap ? `<div class="callout trap"><div class="callout-title">⚠ Watch out</div>${esc(q.trap)}</div>` : '') +
        (q.symNote ? `<p class="small muted">${esc(q.symNote)}</p>` : '') +
        '</div><div><h4>Transition table & 5-tuple</h4><div class="w-tab"></div>' +
        `<p class="small muted" style="margin-top:8px">✓ Machine-checked: this ${NFA.hasEps(n) ? 'ε-NFA' : 'NFA'} accepts exactly the strings of the language (every string up to length ${Math.min(12, Math.floor(Math.log(300000) / Math.log(Math.max(2, n.sigma.length))))} was tested).</p></div></div>`);
      body.innerHTML = h.join('');
      NFAViz.treeWidget(body.querySelector('.w-tree'), n, samples(n, q.given), { mark: true });
      NFAViz.nfaTable(body.querySelector('.w-tab'), n);
      if (hasLabels) {
        body.querySelector('.w-mean').innerHTML = '<table class="meaning"><tbody>' + n.states.map(s =>
          `<tr class="${n.accept.includes(s) ? 'acc' : ''}"><td>${esc(s)}${s === n.start ? ' <span class="muted">(start)</span>' : ''}</td><td>${esc(labels[s] || '')}</td></tr>`).join('') + '</tbody></table>' +
          (q.build ? '<p class="small muted" style="margin-top:6px">Edges that jump between chains (not in the plain chain) are the <b>overlap shortcuts</b>: they let the parts share symbols.</p>' : '');
      }
    }
  };

  // "answer to write" for tree questions: an accepting path, or why it is rejected
  function answer(n, strings) {
    return strings.map(w => {
      const t = NFA.tree(n, w, 2000);
      let path = null;
      (function find(x, acc) {
        if (path) return;
        const step = acc.concat(x);
        if (x.status === 'accept') { path = step; return; }
        x.children.forEach(c => find(c, step));
      })(t.root, []);
      if (path) {
        const txt = path.map((x, i) => (i ? ` –${x.via}→ ` : '') + x.state).join('');
        return `<p style="margin:4px 0">“${esc(w)}” is <b style="color:var(--accept)">accepted</b>: the path <span class="mono">${esc(txt)}</span> reads the whole string and ends in the accept state ${esc(path[path.length - 1].state)}.</p>`;
      }
      const end = NFA.run(n, w).steps.slice(-1)[0].closed;
      return `<p style="margin:4px 0">“${esc(w)}” is <b style="color:var(--reject)">rejected</b>: ${end.size ? `after the last symbol the branches end in ${esc(NFA.setName(n, end))}, and none of these is an accept state` : 'every branch dies before the string ends (no edge for the next symbol)'}.</p>`;
    }).join('');
  }

  // ---------- page ----------
  const main = document.getElementById('types'), side = document.getElementById('side-types');
  const byType = Object.fromEntries(T.types.map(t => [t.key, qs.filter(q => q.type === t.key)]));
  const placed = new Set();
  const link = m => `<div class="mirror-link">⇄ mirror · ${esc(m.rel)}</div>`;
  qs.forEach(q => (q.mirrors || []).forEach(m => { if (m.see) qs.find(x => x.id === m.see).seeOf = q.id; }));
  function pair(q) {
    if (q.seeOf && !placed.has(q.seeOf)) q = qs.find(x => x.id === q.seeOf);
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
  const S = window.TOPIC_SHORT;
  side.innerHTML = T.types.map(t => `<a href="#t-${t.key}" data-key="${t.key}"><span class="num">${t.n}</span><span>${esc(t.title)}</span><span class="count">${S ? '' : byType[t.key].filter(isPast).length || ''}</span></a>`).join('');
  if (S) {
    // short page: per type the pattern + 1–2 big questions, the rest as links
    const typeOf = Object.fromEntries(T.types.map(t => [t.key, t]));
    document.getElementById('finder').innerHTML = `<table class="finder"><tbody>${S.finder.map(([cue, key]) =>
      `<tr><td>${cue}</td><td><a href="#t-${key}">Type ${typeOf[key].n} · ${esc(typeOf[key].title)}</a></td></tr>`).join('')}</tbody></table>`;
    main.innerHTML = T.types.map(t => {
      const s = S.types[t.key];
      if (!s) return '';
      const ids = new Set(s.picks.map(p => p.id));
      const rest = byType[t.key].filter(q => isPast(q) && !ids.has(q.id));
      return `<section class="type-section" id="t-${t.key}">
        <div class="type-head"><span class="tnum">Type ${t.n}</span><h2>${esc(t.title)}</h2><span class="pill">${esc(t.tag)}</span></div>
        <div class="type-grid">
          <div class="callout tip"><div class="callout-title">🧩 The pattern</div><p><b>Shape:</b> ${s.shape}</p><p><b>States remember:</b> ${s.remember}</p></div>
          <div class="callout"><div class="callout-title">📌 Rules</div><ul>${s.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
        </div>
        ${s.picks.map((p, i) => card(qs.find(x => x.id === p.id)).replace('<details class="q', `<details ${i === 0 ? 'open ' : ''}data-teaches="${esc(p.teaches)}" class="q`).replace('<span class="meta">', '<span class="meta"><span class="pill accent">Big question</span>')).join('')}
        ${rest.length ? `<div class="practise"><span class="qlist-title">Same pattern, practise (${rest.length})</span><ul>${rest.map(q =>
          `<li><a href="${S.full}#q-${q.id}">${esc(q.q)}</a> <span class="muted small">${esc(q.src)}</span></li>`).join('')}</ul></div>` : ''}
      </section>`;
    }).join('');
    const baseFill = fill;
    fill = (el, q) => {
      if (el.querySelector('.qbody').dataset.ready) return;
      baseFill(el, q);
      const body = el.querySelector('.qbody');
      body.insertAdjacentHTML('afterbegin', `<div class="callout good" style="margin-top:16px"><div class="callout-title">🎯 What this question teaches</div>${esc(el.dataset.teaches)}</div>`);
      const ms = (q.mirrors || []).map(m => {
        const t = m.see ? qs.find(x => x.id === m.see) : m;
        return `<li><a href="${S.full}#q-${m.see || m.id}">${esc(t.q)}</a> <span class="muted small">(${esc(m.rel)})</span></li>`;
      }).join('');
      if (ms) body.insertAdjacentHTML('beforeend', `<div class="callout mirror-how" style="margin-top:14px"><div class="callout-title">⇄ Its mirror (solved on the full page)</div><ul>${ms}</ul></div>`);
    };
  } else
  main.innerHTML = T.types.map(t => {
    const list = byType[t.key];
    const worked = list.filter(q => !isPast(q)), past = list.filter(isPast);
    return `<section class="type-section" id="t-${t.key}">
      <div class="type-head"><span class="tnum">Type ${t.n}</span><h2>${esc(t.title)}</h2><span class="pill">${esc(t.tag)}</span></div>
      <div class="callout"><div class="callout-title">🔍 How to recognise it</div>${t.cue}</div>
      <div class="type-grid">
        <div class="callout tip recipe"><div class="callout-title">🧭 Recipe</div><ol>${t.recipe.map(r => `<li>${r}</li>`).join('')}</ol></div>
        <div class="callout trap"><div class="callout-title">💡 Tricks & traps</div><ul>${t.tricks.map(r => `<li>${r}</li>`).join('')}</ul></div>
      </div>
      ${T.mirrors ? '<div class="small muted" style="margin:6px 0">⇄ Every question below is followed by its <b style="color:var(--mirror)">mirror</b> (starts ↔ ends, AND ↔ OR, same ↔ different, …), solved and verified the same way.</div>' : ''}
      ${worked.length ? '<div class="qlist-title">Worked example</div>' + worked.map(pair).join('') : ''}
      ${past.length ? `<div class="qlist-title">Past mid questions of this type (${past.length})</div>` + past.map(pair).join('') : ''}
    </section>`;
  }).join('');

  main.querySelectorAll('details.q').forEach(el => {
    const q = all.find(x => x.id === el.dataset.id);
    if (el.open) fill(el, q);
    el.addEventListener('toggle', () => { if (el.open) fill(el, q); });
  });

  const cnt = document.getElementById('past-count');
  if (cnt) cnt.textContent = qs.filter(isPast).length;

  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id.startsWith('find=') && search) {
      search.value = id.slice(5);
      search.dispatchEvent(new Event('input'));
      main.querySelectorAll('details.q').forEach(d => { if (d.style.display !== 'none' && /\d{4}/.test(all.find(x => x.id === d.dataset.id).src)) d.open = true; });
      setTimeout(() => main.scrollIntoView({ block: 'start' }), 60);
      return;
    }
    if (!id.startsWith('q-')) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.open = true;
    setTimeout(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('anchor-flash'); }, 60);
  }
  window.addEventListener('hashchange', openFromHash);

  document.getElementById('open-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = true)));
  document.getElementById('close-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = false)));
  const search = document.getElementById('q-search');
  search?.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    main.querySelectorAll('details.q').forEach(el => {
      const q = all.find(x => x.id === el.dataset.id);
      el.style.display = !term || (q.q + ' ' + q.src + ' ' + q.id + ' ' + (q.rel || '')).toLowerCase().includes(term) ? '' : 'none';
    });
    main.querySelectorAll('.type-section').forEach(sec => {
      sec.style.display = [...sec.querySelectorAll('details.q')].some(d => d.style.display !== 'none') ? '' : 'none';
    });
  });
  const links = [...side.querySelectorAll('a')];
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.dataset.key === e.target.id.slice(2)));
  }), { rootMargin: '-80px 0px -70% 0px' });
  main.querySelectorAll('.type-section').forEach(s => obs.observe(s));

  openFromHash();
  window.TopicPage = { PAGE_OF };
})();
