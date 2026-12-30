// Shared by the CMS form and the build so invalid URLs cannot be published.
const reserved = new Set([
  'home', 'index', 'circles', 'groups', 'weekend', 'faq', 'contact', 'get-involved',
  'admin', 'tina-island', 'uploads', 'fonts', '_astro', '_image',
  'favicon', 'robots', 'sitemap',
]);

export function slugError(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    return 'Use lowercase letters, numbers, and single hyphens, such as our-mission.';
  }
  if (reserved.has(value)) return 'This URL is reserved. Choose a different page URL.';
}

export function linkError(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return 'Enter a link.';
  if (/^\/(?!\/)[^\s\\]*$/.test(value) || /^#[a-zA-Z][\w-]*$/.test(value)) return;
  if (/^(https?:\/\/|mailto:|tel:)[^\s]+$/i.test(value)) return;
  return 'Use a site path like /our-mission/, an https:// URL, mailto:, or tel:.';
}

export function safeLink(value: unknown): string | undefined {
  return linkError(value) ? undefined : value as string;
}
