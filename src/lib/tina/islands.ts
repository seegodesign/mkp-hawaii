import CustomPageContent from '../../components/CustomPageContent.astro';
import { getCustomPage } from './custom-pages';
import ContactContent from '../../components/ContactContent.astro';
import { getContact } from './data';
import CirclesContent from '../../components/CirclesContent.astro';
import type { IslandRegistry } from '@tinacms/astro/experimental';
import HomeContent from '../../components/HomeContent.astro';
import { getHome, getWeekend, getFaq, getCircles, getGetInvolved } from './data';
import FaqContent from '../../components/FaqContent.astro';
import WeekendContent from '../../components/WeekendContent.astro';

import GetInvolvedContent from '../../components/GetInvolvedContent.astro';

export const islands: IslandRegistry = {
  'custom-page': {
    fetch: (_request, params) => getCustomPage(params.get('relativePath') || ''),
    component: CustomPageContent, wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getCustomPage>>).data.customPage }),
  },
  contact: {
    fetch: () => getContact(), component: ContactContent, wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getContact>>).data.page }),
  },
  'get-involved': {
    fetch: () => getGetInvolved(), component: GetInvolvedContent, wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getGetInvolved>>).data.page }),
  },
  circles: {
    fetch: () => getCircles(), component: CirclesContent, wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getCircles>>).data.page }),
  },
  faq: {
    fetch: () => getFaq(),
    component: FaqContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getFaq>>).data.page }),
  },
  weekend: {
    fetch: () => getWeekend(),
    component: WeekendContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as Awaited<ReturnType<typeof getWeekend>>).data.page }),
  },
  home: {
    fetch: () => getHome(),
    component: HomeContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({
      data: (result as Awaited<ReturnType<typeof getHome>>).data.page,
    }),
  },
};
