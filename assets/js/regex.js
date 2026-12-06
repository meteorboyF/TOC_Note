// Regular expressions in exam notation (browser: window.RE, Node: module.exports).
//   +  ∪  |   union            ⁺ (or ^+)  one or more
//   *         star             ε          empty string,  ∅ empty language
//   ( ) [ ]   grouping         spaces are ignored
// Concatenation is writing things next to each other. Precedence: * ⁺ > concatenation > +.
(function (root) {
  function clean(src) { return src.replace(/\^\+/g, '⁺').replace(/\s+/g, ''); }

  function toJS(src) {
    let out = '', depth = 0;
    for (const ch of clean(src)) {
      if ('+|∪'.includes(ch)) out += '|';
      else if (ch === '⁺') out += '+';
      else if (ch === '*') out += '*';
      else if (ch === '(' || ch === '[') { out += '(?:'; depth++; }
      else if (ch === ')' || ch === ']') { out += ')'; depth--; if (depth < 0) throw new Error('too many closing brackets'); }
      else if (ch === 'ε') out += '(?:)';
      else if (ch === '∅') out += '(?!)';
      else out += ch.replace(/[.\\^$?{}]/g, '\\$&');
    }
    if (depth) throw new Error('missing closing bracket');
    return out;
  }
  function compile(src) {
    const js = toJS(src);
    try { return new RegExp('^(?:' + js + ')$'); } catch (e) { throw new Error('cannot read this expression: ' + e.message.replace(/^.*: /, '')); }
  }
  // syntax for NFABuild.re (Sipser construction)
  const toBuilder = src => clean(src).replace(/[+∪]/g, '|').replace(/\[/g, '(').replace(/\]/g, ')').replace(/∅/g, '');
  const symbols = src => [...new Set([...clean(src).replace(/[+|∪⁺*()\[\]ε∅]/g, '')])];

  // all strings over sigma up to length L (shortest first), capped
  function* strings(sigma, L) {
    let layer = [''];
    yield '';
    for (let n = 1; n <= L; n++) {
      const next = [];
      for (const w of layer) for (const a of sigma) { next.push(w + a); }
      for (const w of next) yield w;
      layer = next;
    }
  }
  const bound = (k, budget = 200000) => Math.min(12, Math.max(3, Math.floor(Math.log(budget) / Math.log(Math.max(2, k)))));

  // first `k` strings in the language, shortest first
  function members(test, sigma, k = 24, L) {
    const out = [];
    for (const w of strings(sigma, L || bound(sigma.length, 60000))) { if (test(w)) { out.push(w); if (out.length >= k) break; } }
    return out;
  }
  // first string where the two tests disagree (null if none up to the length bound)
  function diff(testA, testB, sigma, L) {
    L = L || bound(sigma.length);
    for (const w of strings(sigma, L)) { const a = testA(w), b = testB(w); if (a !== b) return { w, a, b }; }
    return null;
  }

  const api = { toJS, compile, toBuilder, symbols, strings, members, diff, bound };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RE = api;
})(typeof window !== 'undefined' ? window : globalThis);
