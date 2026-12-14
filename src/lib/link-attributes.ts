/** Web links to other origins open separately; local and contact links stay put. */
export function externalLinkAttributes(href: string | null | undefined, origin: string) {
  if (!href || !/^https?:\/\//i.test(href)) return {};
  try {
    if (new URL(href).origin === new URL(origin).origin) return {};
    return { target: '_blank', rel: 'noopener noreferrer' } as const;
  } catch {
    return {};
  }
}
