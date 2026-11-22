import { requestWithMetadata } from '@tinacms/astro';
import client from '../../../tina/__generated__/client';

export const getHome = () =>
  requestWithMetadata(client.queries.page({ relativePath: 'home.md' }));

export const getWeekend = () =>
  requestWithMetadata(client.queries.weekend({ relativePath: 'page.json' }));

export const getFaq = () =>
  requestWithMetadata(client.queries.faq({ relativePath: 'page.json' }));

export const getCircles = () =>
  requestWithMetadata(client.queries.circles({ relativePath: 'page.json' }));
