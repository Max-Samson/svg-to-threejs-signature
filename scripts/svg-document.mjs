import { DOMParser } from '@xmldom/xmldom';

// SVGLoader expects a browser DOMParser. Filter non-rendered geometry before
// it assigns transforms and stroke indices. Do not attempt a CSS cascade.
export class SvgParser extends DOMParser {
  parseFromString(text, mime) {
    const document = super.parseFromString(text, mime);
    const root = document.documentElement;
    if (root.nodeName !== 'svg') throw Error('Expected an unprefixed SVG root element.');
    const warnings = new Set();
    const definitions = new Set(['defs', 'clipPath', 'mask', 'pattern', 'symbol', 'marker', 'metadata']);
    function visit(node, hidden = false) {
      const tag = node.localName;
      if (definitions.has(tag)) return false;
      const style = Object.fromEntries((node.getAttribute('style') || '')
        .toLowerCase().split(';').filter(rule => rule.includes(':'))
        .map(rule => rule.split(':').map(part => part.replace(/!important/g, '').trim())));
      const property = key => style[key] ?? node.getAttribute(key)?.trim().toLowerCase();
      if (property('display') === 'none' || parseFloat(property('opacity')) === 0) return false;
      const visibility = property('visibility');
      if (visibility === 'visible') hidden = false;
      if (visibility === 'hidden' || visibility === 'collapse') hidden = true;
      if (hidden && !['svg', 'g', 'a'].includes(tag)) return false;
      if (tag === 'use') throw Error('Expand <use> references into paths first.');
      if (['text', 'image', 'foreignObject'].includes(tag)) {
        warnings.add(`Skipped <${tag}>. Convert visible content to paths first.`);
        return false;
      }
      if (tag === 'style') {
        warnings.add('Stylesheets are ignored. Inline visibility and display attributes first.');
        return false;
      }
      if (property('clip-path') || property('mask'))
        warnings.add('Clipping and masks are ignored. Flatten cropped shapes first.');
      for (const child of Array.from(node.childNodes)) {
        if (child.nodeType === 1 && !visit(child, hidden)) node.removeChild(child);
      }
      return true;
    }
    if (!visit(root)) throw Error('No drawable geometry. The SVG is hidden.');
    for (const warning of warnings) console.warn('Warning:', warning);
    return document;
  }
}
