import { requestWithMetadata } from '@tinacms/astro';
import client from '../../../tina/__generated__/client';
import type { CustomPageQuery } from '../../../tina/__generated__/types';
import { slugError } from '../page-paths';

export type CustomPage = CustomPageQuery['customPage'];

export async function getCustomPage(relativePath: string) {
  const slug = relativePath.replace(/\.md$/, '');
  const error = slugError(slug);
  if (error || relativePath !== `${slug}.md`) throw new Error(`Invalid custom page URL: ${relativePath}. ${error || ''}`);
  const result = await requestWithMetadata(client.queries.customPage({ relativePath }), { priority: 'primary' });
  if (!result.data.customPage) throw new Error(`Custom page not found: ${relativePath}`);
  return result;
}

export async function getCustomPagePaths() {
  const pages: { slug: string; relativePath: string }[] = [];
  let after: string | undefined;
  do {
    const { data } = await client.queries.customPageConnection({ first: 100, after });
    for (const edge of data.customPageConnection.edges || []) {
      const node = edge?.node;
      if (!node) continue;
      const relativePath = node._sys.relativePath;
      const slug = relativePath.replace(/\.md$/, '');
      const error = slugError(slug);
      if (error) throw new Error(`Invalid custom page ${relativePath}: ${error}`);
      pages.push({ slug, relativePath });
    }
    const pageInfo = data.customPageConnection.pageInfo;
    after = pageInfo.hasNextPage ? pageInfo.endCursor || undefined : undefined;
    if (pageInfo.hasNextPage && !after) throw new Error('Custom page pagination did not return a cursor.');
  } while (after);
  return pages;
}

export async function getNavigation() {
  const result = await requestWithMetadata(client.queries.navigation({ relativePath: 'navigation.json' }));
  if (!result.data.navigation) throw new Error('Navigation settings are missing.');
  return result.data.navigation;
}
