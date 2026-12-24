/**
 * Splits the stylesheet into its rules and the class names each one needs, so the server can put just the rules a page
 * uses inside the page (src/server/pageStyles.ts). The page is then styled as soon as it arrives, and the whole
 * stylesheet follows without holding it up.
 */
import postcss from 'postcss';

const unescape = (name) => name.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, code, letter) => (code ? String.fromCodePoint(parseInt(code, 16)) : letter));
const classesIn = (selector) => [...selector.matchAll(/\.((?:\\[0-9a-f]{1,6}\s?|\\.|[\w-])+)/gi)].map(([, name]) => unescape(name));

/** [the rule, the @media and so on around it, the classes for each of its selectors] */
export function splitStyles(css) {
  const rules = [];
  const read = (node, around) => {
    if (node.type === 'atrule' && node.nodes && !/keyframes$|^font-face$/.test(node.name)) return node.each((child) => read(child, [...around, `@${node.name} ${node.params}`]));
    if (node.type === 'comment') return undefined;
    // A hidden part's hover or focus look can wait for the stylesheet
    const selectors = node.type === 'rule' ? node.selectors.filter((selector) => !/:(hover|focus|active|disabled)/.test(selector.replace(/\\:/g, ''))) : null;
    if (selectors?.length === 0) return undefined;
    return rules.push([selectors ? `${selectors.join(',')}{${node.nodes.join(';')}}` : node.toString(), around, selectors ? selectors.map(classesIn) : null]);
  };
  postcss.parse(css).each((node) => read(node, []));
  return rules;
}
