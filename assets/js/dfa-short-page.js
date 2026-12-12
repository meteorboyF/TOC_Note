// DFA Short: per type, the pattern + 1–2 big questions that teach it.
(function () {
  const types = window.DFA_TYPES, data = window.DFA_DATA, short = window.DFA_SHORT;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isPaper = q => /\d{4}/.test(q.src);
  const byId = Object.fromEntries(data.map(q => [q.id, q]));
  const main = document.getElementById('types');
  const side = document.getElementById('side-types');
  const typeN = Object.fromEntries(types.map(t => [t.key, t]));

  // keyword finder
  document.getElementById('finder').innerHTML = `<table class="finder"><tbody>${window.DFA_SHORT_FINDER.map(([cue, key]) =>
    `<tr><td>${cue}</td><td><a href="#t-${key}">Type ${typeN[key].n} · ${esc(typeN[key].title)}</a></td></tr>`).join('')}</tbody></table>`;

  side.innerHTML = types.map(t => `<a href="#t-${t.key}" data-key="${t.key}"><span class="num">${t.n}</span><span>${esc(t.title)}</span></a>`).join('');

  function card(q, teaches, open) {
    const pills = [
      `<span class="pill accent">Big question</span>`,
      `<span class="pill ${isPaper(q) ? 'warn' : ''}">${esc(q.src)}</span>`,
      `<span class="pill">${q.states.length} states</span>`,
    ].join('');
    const mirrors = (q.mirrors || []).map(m => {
      const t = m.see ? byId[m.see] : m;
      const href = `dfa.html#q-${m.see || m.id}`;
      return `<li><a href="${href}">${esc(t.lang)}</a> <span class="muted small">(${esc(m.rel)})</span></li>`;
    }).join('');
    return `<details class="q" id="q-${q.id}" data-id="${q.id}" ${open ? 'open' : ''}>
      <summary><span class="chev">▶</span><span class="qlang"><span class="meta">${pills}</span><span class="l">${esc(q.lang)}</span><span class="muted small"> &nbsp;Σ = ${esc(DFAViz.sigmaText(q))}</span></span></summary>
      <div class="qbody" data-teaches="${esc(teaches)}" data-mirrors="${esc(mirrors)}"></div>
    </details>`;
  }

  function fill(el, q) {
    const body = el.querySelector('.qbody');
    if (body.dataset.ready) return;
    body.dataset.ready = '1';
    const teaches = body.dataset.teaches, mirrors = body.dataset.mirrors;
    body.innerHTML = `
      <div class="callout good" style="margin-top:16px"><div class="callout-title">🎯 What this question teaches</div>${teaches}</div>
      ${q.note ? `<div class="callout"><div class="callout-title">ⓘ Reading the question</div>${esc(q.note)}</div>` : ''}
      ${q.idea ? `<h4>Idea: what must the DFA remember?</h4><p>${esc(q.idea)}</p>` : ''}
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
          <p class="small muted" style="margin-top:8px">✓ Minimal DFA, machine-checked against every string up to length ${q.verifiedLen}.</p>
        </div>
      </div>
      ${mirrors ? `<div class="callout mirror-how"><div class="callout-title">⇄ Its mirror (solved on the full DFA page)</div><ul>${mirrors}</ul></div>` : ''}`;
    DFAViz.mount(body.querySelector('.viz-root'), q, {
      tableEl: body.querySelector('.table-root'),
      meaningEl: body.querySelector('.meaning-root'),
      tupleEl: body.querySelector('.tuple-root'),
    });
  }

  main.innerHTML = types.map(t => {
    const s = short[t.key];
    if (!s) return '';
    const pickIds = new Set(s.picks.map(p => p.id));
    const rest = data.filter(q => q.type === t.key && isPaper(q) && !pickIds.has(q.id));
    return `<section class="type-section" id="t-${t.key}">
      <div class="type-head"><span class="tnum">Type ${t.n}</span><h2>${esc(t.title)}</h2><span class="pill">${esc(t.tag)}</span></div>
      <div class="type-grid">
        <div class="callout tip"><div class="callout-title">🧩 The pattern</div>
          <p><b>Shape:</b> ${s.shape}</p><p><b>States remember:</b> ${s.remember}</p></div>
        <div class="callout"><div class="callout-title">📌 Rules</div><ul>${s.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
      </div>
      ${s.picks.map((p, i) => card(byId[p.id], p.teaches, i === 0)).join('')}
      ${rest.length ? `<div class="practise"><span class="qlist-title">Same pattern, practise (${rest.length})</span>
        <ul>${rest.map(q => `<li><a href="dfa.html#q-${q.id}">${esc(q.lang)}</a> <span class="muted small">${esc(q.src)}</span></li>`).join('')}</ul></div>` : ''}
    </section>`;
  }).join('');

  main.querySelectorAll('details.q').forEach(el => {
    const q = byId[el.dataset.id];
    if (el.open) fill(el, q);
    el.addEventListener('toggle', () => { if (el.open) fill(el, q); });
  });

  document.getElementById('open-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = true)));
  document.getElementById('close-all')?.addEventListener('click', () => main.querySelectorAll('details.q').forEach(d => (d.open = false)));

  const links = [...side.querySelectorAll('a')];
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.dataset.key === e.target.id.slice(2)));
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  main.querySelectorAll('.type-section').forEach(s => obs.observe(s));
})();
