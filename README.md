# TOC Notes — CSE 2233 Theory of Computation

Interactive study notes for the UIU CSE 2233 mid-term, built from 21 past papers (2018–2026), class notes and slides.

**Live site:** https://meteorboyf.github.io/TOC_Note/

- **Basic Concepts** — symbols, alphabets, strings, Σⁿ, languages, the 5-tuple, δ̂, with small interactive tools.
- **DFA** — 12 question types (recipe, tricks, traps), with every past DFA question solved: state meanings, step-by-step construction, transition table, 5-tuple and an interactive step-by-step visualiser.
- **NFA** — NFA basics + 8 design types (Q2) with every past NFA design question, each machine-checked.
- **ε-NFA & ε-closure** — ε-closure types, designing with ε, regular expression → ε-NFA (Sipser’s construction).
- **NFA Tree** — 4 tree types (guessing NFAs, cyclic NFAs, ε-NFA trees, δ̂ / input process) with every past tree question.
- **Conversion** — NFA / ε-NFA → DFA (diagram or table given), every past conversion filled one cell at a time, plus a playground.
- **Regular Expressions** — basics (incl. everything in the class note: uses, notation, precedence, formal definition), building blocks, identities, RE ⇔ automata, a playground, and 7 categories with every class-note example (37, each compared with the note’s own answer) and every past RE question (52), each answer machine-checked, plus a “check your own answer” box that finds counterexamples.
- **Past Papers** — every paper question by question, tagged by topic and linked to its solution.

Every topic of the mid is covered, and every question of all 21 past papers links to its solution.

## How the DFAs are made (and checked)

The site is static (no build step needed to view it). DFA content lives in `tools/`:

- `tools/questions.mjs` — each question's language written as an exact predicate.
- `tools/notes.mjs` — the type-wise notes and per-question explanations / state meanings.
- `tools/build.mjs` — builds the **minimal DFA** for every predicate (Myhill–Nerode), checks it against the predicate on **every string up to length 8–18**, checks the sample strings printed on the papers, and writes `assets/data/dfa-data.js`.

```bash
node tools/build.mjs          # rebuild + verify
node tools/build.mjs --dump   # also print every state, to write state meanings
```

NFA pages: past-paper machines are transcribed from the figures into `assets/data/nfa-data.js`; each topic page is described by `assets/data/topic-*.js` (types + questions) and rendered by `assets/js/topic-page.js`. NFA-design answers are built by `assets/js/nfa-build.js` (starts/contains/ends chains with overlap shortcuts; RE → ε-NFA). The HTML pages come from `python3 tools/make-topic-pages.py`.

```bash
node tools/test-nfa.cjs      # conversions & trees agree with the NFA
node tools/test-topics.cjs   # every machine on the topic pages accepts exactly its language
node tools/test-re.cjs       # every regular-expression answer describes exactly its language
```

**Mirror versions.** Every question on the DFA, NFA and Regex pages is followed by its mirror (contains ↔ does not contain, at least ↔ at most, even ↔ odd, AND ↔ OR, starts ↔ ends, same ↔ different), solved and verified the same way. DFA mirrors live in `tools/mirrors.mjs` (built into minimal DFAs by `build.mjs`); NFA and RE mirrors are the `mirrors` objects at the end of `assets/data/topic-nfa.js` and `assets/data/topic-re.js`, checked by the test scripts above.

Diagrams are laid out in the browser by Graphviz ([viz-js](https://github.com/mdaines/viz-js), vendored in `assets/vendor/`).

To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
