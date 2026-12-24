/** One rule from the stylesheet, see scripts/seo/styles.mjs: its text, what is around it and the classes it needs. */
export type StyleRule = [rule: string, around: string[], needs: string[][] | null];

// Put on the page by its scripts, so they are not in the HTML
const ALWAYS = ['festive'];

/** The part of the stylesheet a page uses. */
export function pageStyles(html: string, rules: StyleRule[]): string {
  const used = new Set(ALWAYS);
  for (const [, names] of html.matchAll(/\sclass="([^"]*)"/g)) {
    names
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, '&')
      .split(/\s+/)
      .forEach((name) => used.add(name));
  }
  const wanted = rules.filter(([, , needs]) => !needs || needs.some((classes) => classes.every((name) => used.has(name))));
  const text = wanted.filter(([rule]) => !/^@(-webkit-)?keyframes/.test(rule)).map(([rule]) => rule).join('');

  let css = '';
  let open: string[] = [];
  for (const [rule, around] of wanted) {
    const [, moves] = rule.match(/^@(?:-webkit-)?keyframes\s+([\w-]+)/) || [];
    if (moves && !text.includes(moves)) continue;
    if (around.join() !== open.join()) {
      css += '}'.repeat(open.length) + around.map((each) => `${each}{`).join('');
      open = around;
    }
    css += rule;
  }
  return css + '}'.repeat(open.length);
}
