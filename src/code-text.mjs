/**
 * ABOUTME: The code of a JavaScript or TypeScript file with everything else blanked, so the
 * type-escape patterns count code and not prose: comments and the insides of string, template
 * and regex literals become spaces, and newlines stay, so offsets and line numbers don't move.
 * A comment whose first word is a directive keeps that word, since there the comment is the
 * escape: a TypeScript directive (`@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`), and the lint
 * suppressions a caller names through `directiveMatchers`. The reason after it is prose and is
 * blanked like any other comment. In JavaScript files, the
 * `{...}` type of a JSDoc tag (`@type`, `@param`, `@returns`, ...) stays too: there JSDoc is
 * the type annotation. Code inside a template's `${}` stays code. Files of other languages come
 * back unchanged.
 *
 * It is a scanner, not a parser. A `/` starts a regex after an operator, an opening bracket,
 * a comma or semicolon, or a keyword such as `return`, and divides otherwise. A quoted string
 * or regex ends at the end of its line, so a stray quote in JSX text blanks one line at most.
 */

/** Paths this blanks: JavaScript and TypeScript, with or without JSX. */
export const JS_FAMILY = /\.[cm]?[jt]sx?$/;

/**
 * Matchers for a comment that opens with a directive: a TypeScript one, or one of `lint` (regex
 * sources) with any suffix it takes (`-next-line`, `-all`, ...). The line form allows `//` or
 * `///` before it, the block form any run of `/`, `*` and spaces, as in `/** @ts-ignore *\/`.
 * Each returns how many characters of the comment body to keep, through the end of the longest
 * directive that matches, or 0. Every directive is tried, so overlapping patterns such as
 * `eslint-disable` and `eslint-disable\s+no-console` keep the same text in any order.
 *
 * @param {string[]} lint
 */
export function directiveMatchers(lint) {
  const words = [String.raw`@ts-(?:ignore|expect-error|nocheck)\b`, ...lint.map((l) => `(?:${l})[\\w-]*`)];
  const longest = (prefix) => {
    const res = words.map((w) => new RegExp(`${prefix}(?:${w})`));
    /** @param {string} body */
    return (body) => Math.max(0, ...res.map((re) => re.exec(body)?.[0].length ?? 0));
  };
  return { line: longest(String.raw`^\/?\s*`), block: longest(String.raw`^[\s*/]*`) };
}

// TypeScript directives only: the view type escapes are counted on, where a lint directive's
// text would otherwise sit between `as` and `any`.
const TS_DIRECTIVES = directiveMatchers([]);

// A character that ends an operand: a postfix `++`, `--` or `!` after it leaves a `/` dividing.
const OPERAND_END = /[\w$)\]]/;
// After one of these, a `/` starts a regex. `<` is left out so `</div>` reads as division.
const BEFORE_REGEX = new Set('(,=:[!&|?{};+-*%>~^'.split(''));
const KEYWORDS_BEFORE_REGEX = new Set([
  'return',
  'typeof',
  'instanceof',
  'in',
  'of',
  'new',
  'delete',
  'void',
  'throw',
  'case',
  'do',
  'else',
  'yield',
  'await',
]);
const WORD = /[\w$]/;
const TS_FILE = /\.[cm]?tsx?$/;
// A JSDoc tag whose `{...}` is a type: `@type {any}`, `@param {any} x`, `@returns {any}`.
const JSDOC_TYPE_TAG = /@(?:type|param|arg|argument|returns?|typedef|template|property|prop|satisfies|this|callback|enum|implements|augments|extends|throws)\s*\{/g;

/**
 * `text` with its comments and literal contents blanked when `path` is JavaScript or
 * TypeScript, else `text` itself.
 *
 * @param {string} text
 * @param {string} path
 * @param {ReturnType<typeof directiveMatchers>} [directives] from `directiveMatchers`; TypeScript
 *   directives only when omitted
 */
export function codeText(text, path, directives = TS_DIRECTIVES) {
  if (!JS_FAMILY.test(path)) return text;
  const jsdocTypes = !TS_FILE.test(path);
  const out = text.split('');
  const n = text.length;
  /** @param {number} from @param {number} to blanks [from, to), keeping newlines */
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' ';
  };
  // Brace depth at which each open template's `${` started, innermost last.
  const templates = [];
  let depth = 0;
  // The last character of code before the cursor that isn't whitespace, and the word it ends.
  let prev = '';
  let prevWord = '';
  // Whitespace since `prev`, so two words apart don't join into one.
  let gap = false;
  let i = 0;

  /**
   * Blanks the block comment [from, to), keeping each JSDoc tag's balanced `{...}` type when
   * the file is JavaScript.
   */
  const blankBlock = (from, to) => {
    if (!jsdocTypes || text[from + 2] !== '*') return blank(from, to);
    const body = text.slice(from, to);
    let kept = 0;
    for (const m of body.matchAll(JSDOC_TYPE_TAG)) {
      const open = m.index + m[0].length - 1;
      if (open < kept) continue;
      let nest = 0;
      let close = open;
      for (; close < body.length; close++) {
        if (body[close] === '{') nest += 1;
        else if (body[close] === '}' && --nest === 0) break;
      }
      blank(from + kept, from + open + 1);
      kept = Math.min(close, body.length);
    }
    blank(from + kept, to);
  };

  /** Scans template text from `i` (just past a backtick or `}`) to its end or the next `${`. */
  const templateText = () => {
    const start = i;
    while (i < n) {
      if (text[i] === '\\') i += 2;
      else if (text[i] === '`') {
        blank(start, i);
        i += 1;
        prev = '`';
        prevWord = '';
        gap = false;
        return;
      } else if (text[i] === '$' && text[i + 1] === '{') {
        blank(start, i);
        i += 2;
        templates.push(depth);
        depth += 1;
        prev = '{';
        prevWord = '';
        gap = false;
        return;
      } else i += 1;
    }
    blank(start, n);
  };

  while (i < n) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '/' && next === '/') {
      const end = text.indexOf('\n', i);
      const stop = end === -1 ? n : end;
      const kept = directives.line(text.slice(i + 2, stop));
      if (kept) blank(i + 2 + kept, stop);
      else blank(i, stop);
      i = stop;
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end === -1 ? n : end + 2;
      const kept = directives.block(text.slice(i + 2, stop));
      if (kept) blank(i + 2 + kept, stop);
      else blankBlock(i, stop);
      i = stop;
    } else if (c === '#' && next === '!' && i === 0) {
      const end = text.indexOf('\n');
      i = end === -1 ? n : end;
      blank(0, i);
    } else if (c === '"' || c === "'") {
      const start = i + 1;
      i = start;
      while (i < n && text[i] !== c && text[i] !== '\n') i += text[i] === '\\' ? 2 : 1;
      blank(start, Math.min(i, n));
      i += 1;
      prev = c;
      prevWord = '';
      gap = false;
    } else if (c === '`') {
      i += 1;
      templateText();
    } else if (
      c === '/' &&
      (prev === '' || BEFORE_REGEX.has(prev) || KEYWORDS_BEFORE_REGEX.has(prevWord))
    ) {
      const start = i + 1;
      i = start;
      let inClass = false;
      while (i < n && text[i] !== '\n' && (inClass || text[i] !== '/')) {
        if (text[i] === '\\') i += 1;
        else if (text[i] === '[') inClass = true;
        else if (text[i] === ']') inClass = false;
        i += 1;
      }
      blank(start, Math.min(i, n));
      i += 1;
      while (i < n && WORD.test(text[i])) i += 1;
      prev = '/';
      prevWord = '';
      gap = false;
    } else if (
      OPERAND_END.test(prev) &&
      !gap &&
      (((c === '+' || c === '-') && next === c) || (c === '!' && next !== '='))
    ) {
      // A postfix operator (`i++`, `x!`) keeps the operand as `prev`, so a `/` after it divides.
      i += c === '!' ? 1 : 2;
    } else if (c === '}' && templates.length > 0 && templates.at(-1) === depth - 1) {
      templates.pop();
      depth -= 1;
      i += 1;
      templateText();
    } else {
      if (c === '{') depth += 1;
      else if (c === '}') depth -= 1;
      if (/\s/.test(c)) gap = true;
      else {
        prevWord = WORD.test(c) ? (WORD.test(prev) && !gap ? prevWord + c : c) : '';
        prev = c;
        gap = false;
      }
      i += 1;
    }
  }
  return out.join('');
}
