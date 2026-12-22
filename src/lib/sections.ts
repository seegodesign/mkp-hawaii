import type { CustomPage } from './tina/custom-pages';
import type { ContactPage } from './tina/data';

export type PageSection =
  | NonNullable<NonNullable<CustomPage['sections']>[number]>
  | NonNullable<NonNullable<ContactPage['sections']>[number]>;
export type SectionKind =
  | 'Text'
  | 'ImageText'
  | 'Faq'
  | 'CallToAction'
  | 'Cards'
  | 'Video'
  | 'Coordinators'
  | 'Connection';
export type SectionOf<K extends SectionKind> = Extract<
  PageSection,
  { __typename: `${string}Sections${K}` }
>;

/** Both collections use the same fields, with collection-specific GraphQL names. */
export function isSection<K extends SectionKind>(
  section: PageSection,
  kind: K,
): section is SectionOf<K> {
  return section.__typename.endsWith(`Sections${kind}`);
}

interface Appearance {
  background?: string | null;
  width?: string | null;
  spacing?: string | null;
}

/** Render only the supported design variants, including for hand-edited content. */
export function sectionAppearance(section: Appearance) {
  return {
    'section-background-light': section.background === 'light',
    'section-background-navy': section.background === 'navy',
    'section-width-reading': section.width === 'reading',
    'section-spacing-compact': section.spacing === 'compact',
  };
}
