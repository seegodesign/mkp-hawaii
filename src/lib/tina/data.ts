import { requestWithMetadata } from '@tinacms/astro';
import client from '../../../tina/__generated__/client';
import type { PageQuery } from '../../../tina/__generated__/types';

type PageOfType<T extends PageQuery['page']['__typename']> = Extract<PageQuery['page'], { __typename: T }>;
export type HomePage = PageOfType<'PageHome'>;
export type CirclesPage = PageOfType<'PageCircles'>;
export type WeekendPage = PageOfType<'PageWeekend'>;
export type GetInvolvedPage = PageOfType<'PageGetInvolved'>;
export type FaqPage = PageOfType<'PageFaq'>;

async function getPage<T extends PageQuery['page']['__typename']>(relativePath: string, template: T) {
  const result = await requestWithMetadata(client.queries.page({ relativePath }));
  if (result.data.page.__typename !== template) {
    throw new Error(`Expected ${template} template for ${relativePath}, received ${result.data.page.__typename}`);
  }
  return { ...result, data: { ...result.data, page: result.data.page as PageOfType<T> } };
}

export const getHome = () => getPage('home.md', 'PageHome');
export const getWeekend = () => getPage('weekend.md', 'PageWeekend');
export const getFaq = () => getPage('faq.md', 'PageFaq');
export const getCircles = () => getPage('circles.md', 'PageCircles');

export const getGetInvolved = () => getPage('get-involved.md', 'PageGetInvolved');

export type ContactPage = PageOfType<'PageContact'>;
export const getContact = () => getPage('contact.md', 'PageContact');
