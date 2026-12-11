// Builds the DFA notes page from window.DFA_TYPES and window.DFA_DATA.
(function () {
  const types = window.DFA_TYPES, data = window.DFA_DATA;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isPaper = q => /\d{4}/.test(q.src);
  const main = document.getElementById('types');
  const side = document.getElementById('side-types');

  const byType = Object.fromEntries(types.map(t => [t.key, data.filter(q => q.type === t.key)]));
  const typeMirrors = window.DFA_TYPE_MIRRORS || {};
  // every mirror becomes a card of its own, kept next to its original
  const mirrorOf = {};
  data.forEach(q => (q.mirrors || []).forEach(m => { if (!m.see) { m.src = q.src; m.orig = q; mirrorOf[m.id] = m; } }));
  const find = id => data.find(x => x.id === id) || mirrorOf[id];

  function mirrorCard(m) {
    const pills = [
      `<span class="pill mirror">⇄ Mirror · ${esc(m.rel)}</span>`,
      m.complement ? '<span class="pill">exact complement</span>' : '',
      `<span class="pill">${m.states.length} states</span>`,
    ].join('');
    return `<details class="q q-mirror" id="q-${m.id}" data-id="${m.id}">
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills}</span><span class="l">${esc(m.lang)}</span></span></summary>
      <div class="qbody"></div>
    </details>`;
  }

  function fillMirror(el, m) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    const flip = m.complement
      ? `This is the <b>exact complement</b> of “${esc(m.orig.lang)}”: take that DFA and swap accepting ↔ non-accepting states. ` +
        (m.orig.states.some(s => s.dead) ? 'Its dead state becomes an accepting trap, which is why the dead state must be drawn before flipping.' : '')
      : '';
    body.innerHTML = `
      <div class="callout mirror-how" style="margin-top:16px"><div class="callout-title">⇄ What changes from the original</div>${[flip, m.how ? esc(m.how) : ''].filter(Boolean).join(' ') || 'Compare the two diagrams: the idea is the same, only the condition is flipped.'}</div>
      <div class="viz-root"></div>
      <div class="qcols">
        <div><h4>Transition table</h4><div class="table-root"></div></div>
        <div><h4>Formal definition (5-tuple)</h4><div class="tuple-root"></div>
          <p class="small muted" style="margin-top:8px">✓ Minimal DFA, machine-checked against every string up to length ${m.verifiedLen}.</p></div>
      </div>`;
    DFAViz.mount(body.querySelector('.viz-root'), m, {
      tableEl: body.querySelector('.table-root'), tupleEl: body.querySelector('.tuple-root'),
    });
  }

  // one question + its mirrors, kept together
  const placed = new Set();
  function pair(q, worked, open) {
    placed.add(q.id);
    const parts = [card(q, worked, open)];
    for (const m of q.mirrors || []) {
      if (m.see) {
        if (placed.has(m.see)) continue;
        const t = data.find(x => x.id === m.see);
        placed.add(t.id);
        parts.push(`<div class="mirror-link">⇄ mirror · ${esc(m.rel)}${m.how ? ` — <span class="muted">${esc(m.how)}</span>` : ''}</div>`);
        parts.push(card(t, !isPaper(t), false));
        for (const m2 of t.mirrors || []) if (!m2.see) parts.push(`<div class="mirror-link">⇄ mirror · ${esc(m2.rel)}</div>` + mirrorCard(m2));
      } else {
        parts.push(`<div class="mirror-link">⇄ mirror · ${esc(m.rel)}</div>` + mirrorCard(m));
      }
    }
    return `<div class="qpair">${parts.join('')}</div>`;
  }

  side.innerHTML = types.map(t => {
    const n = byType[t.key].filter(isPaper).length;
    return `<a href="#t-${t.key}" data-key="${t.key}"><span class="num">${t.n}</span><span>${esc(t.title)}</span><span class="count">${n || ''}</span></a>`;
  }).join('');

  function card(q, worked, open = worked) {
    const pills = [
      worked ? '<span class="pill accent">Worked example</span>' : '',
      `<span class="pill ${isPaper(q) ? 'warn' : ''}">${esc(q.src)}</span>`,
      `<span class="pill">${q.states.length} states</span>`,
    ].join('');
    return `<details class="q" id="q-${q.id}" data-id="${q.id}" ${open ? 'open' : ''}>
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills}</span><span class="l">${esc(q.lang)}</span><span class="muted small"> &nbsp;Σ = ${esc(DFAViz.sigmaText(q))}</span></span></summary>
      <div class="qbody"></div>
    </details>`;
  }

  function fillCard(el, q) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    body.innerHTML = `
      ${q.note ? `<div class="callout" style="margin-top:16px"><div class="callout-title">ⓘ Reading the question</div>${esc(q.note)}</div>` : ''}
      ${q.idea ? `<h4>Idea — what must the DFA remember?</h4><p>${esc(q.idea)}</p>` : ''}
      <div class="viz-root"></div>
      <div class="qcols">
        <div>
          <h4>What each state means</h4><div class="meaning-root"></div>
          ${q.steps ? `<h4>Step-by-step construction</h4><ol class="steps">${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
          ${q.trap ? `<div class="callout trap"><div class="callout-title">⚠ Watch out</div>${esc(q.trap)}</div>` : ''}
        </div>
        <div>
          <h4>Transition table</h4><div class="table-root"></div>
          <h4>Formal definition (5-tuple)</h4><div class="tuple-root"></div>
          <p class="small muted" style="margin-top:8px">✓ This DFA is the minimal one and was machine-checked against every string up to length ${q.verifiedLen}.</p>
        </div>
      </div>`;
    DFAViz.mount(body.querySelector('.viz-root'), q, {
      tableEl: body.querySelector('.table-root'),
      meaningEl: body.querySelector('.meaning-root'),
      tupleEl: body.querySelector('.tuple-root'),
    });
  }

  main.innerHTML = types.map(t => {
    const qs = byType[t.key];
    const worked = qs.filter(q => !isPaper(q));
    const past = qs.filter(isPaper);
    return `<section class="type-section" id="t-${t.key}">
      <div class="type-head"><span class="tnum">Type ${t.n}</span><h2>${esc(t.title)}</h2><span class="pill">${esc(t.tag)}</span></div>
      <div class="callout"><div class="callout-title">🔍 How to recognise it</div>${t.cue}</div>
      <div class="type-grid">
        <div class="callout tip recipe"><div class="callout-title">🧭 Recipe</div><ol>${t.recipe.map(r => `<li>${r}</li>`).join('')}</ol></div>
        <div class="callout trap"><div class="callout-title">💡 Tricks & traps</div><ul>${t.tricks.map(r => `<li>${r}</li>`).join('')}</ul></div>
      </div>
      ${typeMirrors[t.key] ? `<div class="callout mirror-how"><div class="callout-title">⇄ Mirror rules for this type</div><ul>${typeMirrors[t.key].map(r => `<li>${r}</li>`).join('')}</ul><div class="small muted">Every question below is followed by its mirror version(s), solved the same way.</div></div>` : ''}
      ${worked.length ? `<div class="qlist-title">Worked example${worked.length > 1 ? 's' : ''} (class notes / slides) + mirrors</div>` + worked.map((q, i) => placed.has(q.id) ? '' : pair(q, true, i === 0)).join('') : ''}
      <div class="qlist-title">Past mid questions of this type (${past.length}) + mirrors</div>
      ${past.map(q => placed.has(q.id) ? '' : pair(q, false, false)).join('')}
    </section>`;
  }).join('');

  main.querySelectorAll('details.q').forEach(el => {
    const q = find(el.dataset.id);
    const fill = mirrorOf[q.id] ? fillMirror : fillCard;
    if (el.open) fill(el, q);
    el.addEventListener('toggle', () => { if (el.open) fill(el, q); });
  });

  // open + scroll to #q-xxx links
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id.startsWith('q-')) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.open = true;
    setTimeout(() => { el.scrollIntoView({ block: 'start' }); el.classList.add('anchor-flash'); }, 50);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // expand / collapse all
  document.getElementById('open-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = true)));
  document.getElementById('close-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = false)));

  // search filter
  const search = document.getElementById('q-search');
  search?.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    main.querySelectorAll('.qpair').forEach(pr => {
      const hay = [...pr.querySelectorAll('details.q')].map(el => { const q = find(el.dataset.id); return q.lang + ' ' + q.src + ' ' + q.id + ' ' + (q.rel || ''); }).join(' ').toLowerCase();
      pr.style.display = !term || hay.includes(term) ? '' : 'none';
      pr.querySelectorAll('details.q').forEach(d => (d.style.display = pr.style.display));
    });
    main.querySelectorAll('.type-section').forEach(sec => {
      const any = [...sec.querySelectorAll('details.q')].some(d => d.style.display !== 'none');
      sec.style.display = any ? '' : 'none';
    });
  });

  // scroll-spy for the sidebar
  const links = [...side.querySelectorAll('a')];
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.dataset.key === e.target.id.slice(2)));
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  main.querySelectorAll('.type-section').forEach(s => obs.observe(s));

  const totalPast = data.filter(isPaper).length;
  const el = document.getElementById('dfa-count');
  if (el) el.textContent = totalPast;
})();
