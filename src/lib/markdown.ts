import { marked } from 'marked';
import DOMPurify from 'dompurify';
import type { Lang } from '../types';

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

const ZH_HEADING = /^##\s+.*(中文|Chinese|[\u4e00-\u9fff])/;

/** Release bodies are bilingual: an English H2 block followed by a Chinese H2 block. */
export function pickLanguage(body: string, lang: Lang) {
  const lines = body.split(/\r?\n/);
  const zhAt = lines.findIndex((l, i) => i > 0 && ZH_HEADING.test(l));
  if (zhAt < 0) return body;
  const part = lang === 'zh' ? lines.slice(zhAt) : lines.slice(0, zhAt);
  if (part.length && /^##\s/.test(part[0])) part.shift();
  while (part.length && /^\s*(-{3,}|\*{3,})?\s*$/.test(part[part.length - 1])) part.pop();
  return part.join('\n').trim();
}

export function renderMarkdown(md: string) {
  const html = marked.parse(md, { async: false, gfm: true }) as string;
  return DOMPurify.sanitize(html, { FORBID_TAGS: ['style', 'iframe', 'form', 'input'], FORBID_ATTR: ['style'] });
}
