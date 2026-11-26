# Generates nfa.html, enfa.html, tree.html, conversion.html from one template.
#   python3 tools/make-topic-pages.py
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent

HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — TOC Notes</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header id="top"></header>
<div class="wrap">
<div class="layout">
  <aside class="sidebar">
    <h4>{short}</h4>
    {side}
    <div id="side-types"></div>
    {side_after}
    <h4 style="margin-top:16px">Tools</h4>
    <input type="text" id="q-search" placeholder="filter: “2024”, “xyz”…" style="width:100%;font-family:var(--sans)">
    <div style="display:flex;gap:6px;margin-top:8px">
      <button class="btn" id="open-all" type="button">Expand all</button>
      <button class="btn" id="close-all" type="button">Collapse</button>
    </div>
    <h4 style="margin-top:16px">Related</h4>
    {related}
  </aside>
  <main>
    <h1>{title}</h1>
    <p class="lead">{lead}</p>
{intro}
    <div id="types"></div>
{after}
  </main>
</div>
</div>
<footer id="foot"></footer>
<script src="assets/js/common.js"></script>
<script src="assets/vendor/viz-global.js"></script>
<script src="assets/js/nfa-engine.js"></script>
<script src="assets/js/nfa-build.js"></script>
<script src="assets/js/dfa-viz.js"></script>
<script src="assets/js/nfa-viz.js"></script>
<script src="assets/data/nfa-data.js"></script>
<script src="assets/data/{data}"></script>
<script src="assets/js/topic-page.js"></script>
{extra_js}
</body>
</html>
'''

def link(href, num, text):
    return f'<a href="{href}"><span class="num">{num}</span><span>{text}</span></a>'

RELATED = {
    'nfa': [('enfa.html', 'ε', 'ε-NFA & ε-closure'), ('tree.html', '🌳', 'NFA Tree'), ('conversion.html', '⇒', 'Conversion')],
    'enfa': [('nfa.html', 'N', 'NFA'), ('tree.html', '🌳', 'NFA Tree'), ('conversion.html', '⇒', 'Conversion')],
    'tree': [('nfa.html', 'N', 'NFA'), ('enfa.html', 'ε', 'ε-NFA & ε-closure'), ('conversion.html', '⇒', 'Conversion')],
    'conv': [('nfa.html', 'N', 'NFA'), ('enfa.html', 'ε', 'ε-NFA & ε-closure'), ('tree.html', '🌳', 'NFA Tree')],
}

def section(id_, num, title, body, tag=''):
    t = f'<span class="pill">{tag}</span>' if tag else ''
    return f'''    <section class="type-section" id="{id_}">
      <div class="type-head"><span class="tnum">{num}</span><h2>{title}</h2>{t}</div>
{body}
    </section>'''

PAGES = {}

# ---------------------------------------------------------------- NFA
PAGES['nfa.html'] = dict(
    key='nfa', data='topic-nfa.js', short='NFA', title='NFA — Nondeterministic Finite Automata',
    desc='NFA basics and every NFA design question type from the UIU CSE 2233 mids, with all past Q2 questions solved and verified.',
    lead='Q2 of every mid is “Design NFAs that accept the following languages” (9 marks). This page covers what an NFA is, then 8 question types, each with a recipe, the traps, and every past question. Every answer is an NFA you can run, with its transition table and 5-tuple, and each one has been machine-checked against the language.',
    side=link('#know', '★', 'Everything you need to know') + link('#answer', '✍', 'Writing the answer'),
    intro=section('know', '★', 'Everything you need to know about NFAs', '''
      <div class="two-col">
        <div class="card pad">
          <h3>What is an NFA?</h3>
          <p>Like a DFA, but from a state, on a symbol, it may go to <b>several</b> states, <b>one</b>, or <b>none</b>. It may also have <b>ε-edges</b> that move without reading anything (see <a href="enfa.html">ε-NFA</a>).</p>
          <p style="margin:0">Think of it as <b>guessing</b>: the NFA tries all choices in parallel and keeps a <b>set</b> of active states.</p>
        </div>
        <div class="card pad">
          <h3>Formal definition</h3>
          <p style="margin:0">N = (Q, Σ, δ, q₀, F)<br>Q: finite set of states, Σ: alphabet,<br><b>δ : Q × Σ<sub>ε</sub> → P(Q)</b> (each cell of the table is a <b>set</b>),<br>q₀ ∈ Q: start state, F ⊆ Q: accept states.<br>P(Q) = all subsets of Q; Σ<sub>ε</sub> = Σ ∪ {ε}.</p>
        </div>
        <div class="card pad">
          <h3>When is a string accepted?</h3>
          <p style="margin:0">When <b>at least one</b> way of reading the <b>whole</b> string ends in an accept state. Branches that get stuck just die; they never cause rejection by themselves. Rejected = <b>every</b> way fails.</p>
        </div>
        <div class="card pad">
          <h3>DFA vs NFA</h3>
          <table class="t"><tr><th></th><th>DFA</th><th>NFA</th></tr>
            <tr><td>edges per symbol</td><td>exactly 1</td><td>0, 1 or more</td></tr>
            <tr><td>ε-edges</td><td>no</td><td>allowed</td></tr>
            <tr><td>dead state</td><td>must be drawn</td><td>may be left out</td></tr>
            <tr><td>power</td><td colspan="2">equal: every NFA has an equivalent DFA (<a href="conversion.html">conversion</a>)</td></tr></table>
        </div>
      </div>
      <div class="type-grid" style="margin-top:14px">
        <div class="callout tip"><div class="callout-title">🧭 The design idea</div>Use guessing. “Ends with 01” → loop on the start state, then <i>guess</i> “the final 01 starts now” and spell it. In a DFA you would have to handle every failed match. In an NFA the wrong guesses simply die.</div>
        <div class="callout trap"><div class="callout-title">⚠ Classic mistakes</div><ul style="margin:0"><li>A Σ-loop on the start state when the string must <b>start with</b> something.</li><li>A loop on the final state of an <b>ends with</b> NFA.</li><li>Forgetting overlaps (“1a0” starts <i>and</i> ends with 1a0).</li><li>Missing the start arrow or the double circles.</li></ul></div>
      </div>'''),
    after=section('answer', '✍', 'Writing the answer in the exam', '''
      <div class="card pad"><ol style="margin:0">
        <li>Write 2–3 accepted strings (include the shortest one) and 1–2 rejected ones.</li>
        <li>Draw the blocks (start part → contains part → end part), then the states. Mark the start arrow and double circles.</li>
        <li>Label every edge. Use “Σ” or “a,b,c” for loops and say what Σ is.</li>
        <li>If asked for M = (Q, Σ, δ, q₀, F): list Q, Σ, q₀, F and give δ as a table whose cells are <b>sets</b> (∅ for no edge).</li>
        <li>Test your shortest string on the diagram before moving on.</li>
      </ol></div>'''),
)

# ---------------------------------------------------------------- ε-NFA
PAGES['enfa.html'] = dict(
    key='enfa', data='topic-enfa.js', short='ε-NFA & ε-closure', title='ε-NFA & ε-closure',
    desc='ε-NFAs and ε-closure: every past “compute the ε-closure” question, ε-NFA design and regular expression to ε-NFA, solved and verified.',
    lead='ε-moves let an automaton change state without reading input. This page covers the ε-closure (part (a) of most conversion questions), designing with ε, and converting a regular expression to an ε-NFA, with every past question of each type.',
    side=link('#know', '★', 'Everything you need to know'),
    intro=section('know', '★', 'Everything you need to know about ε', '''
      <div class="two-col">
        <div class="card pad">
          <h3>ε-edge</h3>
          <p style="margin:0">An edge labelled ε moves to another state <b>without reading a symbol</b>. An ε-NFA is an NFA with δ : Q × Σ<sub>ε</sub> → P(Q). It is no more powerful than an NFA or DFA, just more convenient to design.</p>
        </div>
        <div class="card pad">
          <h3>ε-closure</h3>
          <p style="margin:0"><b>ECLOSE(q)</b> = every state reachable from q using <b>only</b> ε-edges (zero or more), <b>including q itself</b>.<br>For a set: ECLOSE(S) = ∪ ECLOSE(q), q ∈ S.</p>
        </div>
        <div class="card pad">
          <h3>Acceptance with ε</h3>
          <p style="margin:0">Start in ECLOSE(q₀). On each symbol: move, then take the ε-closure. Accept if the final set contains an accept state. An ε-move <i>after</i> the last symbol still counts.</p>
        </div>
        <div class="card pad">
          <h3>Where you need it</h3>
          <p style="margin:0"><a href="tree.html#t-eps">ε-NFA trees</a> (ε-children on the same level) and <a href="conversion.html#t-enfa-dia">ε-NFA → DFA</a> (start = ECLOSE(q₀), each cell = ECLOSE(move)).</p>
        </div>
      </div>'''),
    after='',
)

# ---------------------------------------------------------------- Tree
PAGES['tree.html'] = dict(
    key='tree', data='topic-tree.js', short='NFA Tree', title='NFA Tree — is the string accepted?',
    desc='NFA and ε-NFA computation trees: every past UIU CSE 2233 tree / δ̂ question, with trees that grow level by level.',
    lead='Q3 of every mid since 2020 (3 marks): “Consider the following NFA, and show with the help of NFA-tree whether the string … is accepted or not.” Below are the method, 4 question types and every past tree question. Each tree grows one level at a time, with the set check and the exact answer to write.',
    side=link('#know', '★', 'Everything you need to know'),
    intro=section('know', '★', 'Everything you need to know about NFA trees', '''
      <div class="two-col">
        <div class="card pad">
          <h3>What the tree shows</h3>
          <p style="margin:0">Every possible way the NFA can read the string. Root = start state. Each level reads one more symbol. A node has one child for each edge on that symbol. ε-edges (ε-NFA) give children on the <b>same</b> level.</p>
        </div>
        <div class="card pad">
          <h3>Accepted or not?</h3>
          <p style="margin:0"><b>Accepted</b> if at least one leaf, after the <b>whole</b> string is read, is an accept state (✓).<br><b>Rejected</b> if every branch either dies early (✗) or ends in a non-accept state.</p>
        </div>
      </div>
      <div class="type-grid" style="margin-top:14px">
        <div class="callout tip"><div class="callout-title">⚡ Check with sets first (30 seconds)</div>Active set after each symbol: S₀ = {q₀} (or ECLOSE(q₀)); S<sub>i+1</sub> = ECLOSE(∪ δ(p, a<sub>i+1</sub>)). If the last set contains an accept state, the answer is “accepted”. Then draw the tree knowing the answer. Every tree below shows this table.</div>
        <div class="callout trap"><div class="callout-title">⚠ Common mistakes</div><ul style="margin:0"><li>Merging two branches that are in the same state. In the tree they stay separate.</li><li>Declaring “accepted” because an accept state appears in the middle.</li><li>Forgetting the start state’s self-loop on every level.</li><li>Forgetting ε-children after the last symbol.</li></ul></div>
      </div>
      <div class="callout good"><div class="callout-title">▶ Using the tree visualiser</div><b>Step ▶</b> adds one level (one symbol). <b>Show whole tree</b> draws everything. The NFA diagram above it highlights the active states and the edges just used. When the input is finished, accepting paths turn green and ✓ / ✗ mark the leaves. The green box under each question gives the conclusion sentence to write.</div>'''),
    after='',
)

# ---------------------------------------------------------------- Conversion
PAGES['conversion.html'] = dict(
    key='conv', data='topic-conv.js', short='Conversion', title='Conversion — NFA / ε-NFA → DFA',
    desc='Subset construction for NFA and ε-NFA to DFA: every past UIU CSE 2233 conversion question, filled in one cell at a time.',
    lead='Q4 (and sometimes Q5) of every mid: “Convert the following NFA / ε-NFA to an equivalent DFA” (4–6 marks). This page covers the subset construction, 4 question types (diagram or table, with or without ε) and every past conversion question. Each one shows the NFA table, the ε-closures and the DFA table filled one cell at a time, then the resulting DFA, which you can run.',
    side=link('#know', '★', 'Everything you need to know'),
    side_after=link('#playground', '⚙', 'Try your own NFA'),
    intro=section('know', '★', 'Everything you need to know about the conversion', '''
      <div class="two-col">
        <div class="card pad">
          <h3>The idea (subset construction)</h3>
          <p style="margin:0">After reading some input, an NFA is in a <b>set</b> of states. Make each such set <b>one DFA state</b>. There are finitely many sets, so the result is a DFA that accepts exactly the same strings.</p>
        </div>
        <div class="card pad">
          <h3>The algorithm</h3>
          <p style="margin:0">start = {q₀} (ε-NFA: ECLOSE(q₀))<br>δ'(S, a) = ∪<sub>p∈S</sub> δ(p, a) (ε-NFA: then take ECLOSE)<br>New set → new row; repeat until no new sets.<br>F' = sets containing an NFA accept state.</p>
        </div>
      </div>
      <div class="type-grid" style="margin-top:14px">
        <div class="callout tip"><div class="callout-title">✅ Exam checklist</div><ol style="margin:0"><li>NFA transition table (cells are sets).</li><li>ε-closures (if ε).</li><li>DFA table: → on the start row, * on accept rows, ∅ row if needed.</li><li>Diagram: one circle per row, double circles for *, one edge per symbol.</li></ol></div>
        <div class="callout trap"><div class="callout-title">⚠ Where marks are lost</div><ul style="margin:0"><li>Start state {q₀} instead of ECLOSE(q₀).</li><li>Forgetting to close after moving.</li><li>Missing the ∅ dead state.</li><li>Calling a set accepting only if it is <i>all</i> accept states (any one is enough).</li><li>An ε column in the DFA (there is none).</li></ul></div>
      </div>'''),
    after=section('playground', '⚙', 'Try your own NFA', '''
      <p>Type any NFA or ε-NFA from class or a practice sheet. You get its table, ε-closures, tree and step-by-step conversion. Format: one transition per line, <code>from symbols to</code>. Use <code>ε</code> or <code>eps</code> for epsilon, and commas for several symbols or targets.</p>
      <div class="card widget">
        <div class="widget-row"><select id="pg-load" class="btn"></select></div>
        <textarea id="pg-text" spellcheck="false" rows="10" style="width:100%;font-family:var(--mono);font-size:.9rem;background:var(--surface);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:10px">sigma 0 1
start q0
accept q2
q0 0,1 q0
q0 0 q1
q1 1 q2</textarea>
        <div class="widget-row" style="margin-top:8px"><label>string for the tree: <input type="text" id="pg-str" value="1101" style="width:140px"></label><button class="btn primary" id="pg-go" type="button">Build ▶</button><span id="pg-err" style="color:var(--reject)"></span></div>
        <div id="pg-out"></div>
      </div>''', 'NFA / ε-NFA playground'),
    extra_js='<script src="assets/js/playground.js"></script>',
)

for fname, p in PAGES.items():
    related = ''.join(link(h, n, t) for h, n, t in RELATED[p['key']])
    html = HEAD.format(title=p['title'], desc=p['desc'], short=p['short'], side=p['side'], side_after=p.get('side_after', ''),
                       related=related, lead=p['lead'], intro=p['intro'], after=p['after'], data=p['data'], extra_js=p.get('extra_js', ''))
    (ROOT / fname).write_text(html)
    print('wrote', fname)
