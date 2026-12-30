/** Preserve plain text while turning web URLs, email addresses, and Markdown links into safe links. */
export function noteLinks(text: string): Array<{ text: string; href?: string }> {
  const parts: Array<{ text: string; href?: string }> = [];
  const links = /\[([^\]\n]+)\]\(((?:(?:https?:\/\/|mailto:)[^\s)]+|\/(?!\/)[^\s)\\]*|#[a-zA-Z][\w-]*))\)|https?:\/\/[^\s<>]+|[a-z0-9.!#$%&\x27*+\/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
  let offset = 0;
  for (const match of text.matchAll(links)) {
    const index = match.index;
    if (index > offset) parts.push({ text: text.slice(offset, index) });
    let href = match[2] || match[0];
    const plainEmail = !match[2] && !/^https?:\/\//i.test(href);
    let trailing = '';
    if (!match[2]) {
      const punctuation = href.match(/[.,!?;:)]+$/)?.[0] || '';
      href = href.slice(0, href.length - punctuation.length);
      trailing = punctuation;
    }
    try {
      if (plainEmail) href = `mailto:${href}`;
      if (!href.startsWith('/') && !href.startsWith('#')) {
        const url = new URL(href);
        if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) throw new Error('Invalid URL');
      }
      parts.push({ text: match[1] || (plainEmail ? href.slice(7) : href), href });
      if (trailing) parts.push({ text: trailing });
    } catch {
      parts.push({ text: match[0] });
    }
    offset = index + match[0].length;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset) });
  return parts;
}
