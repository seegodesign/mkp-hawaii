import CirclesContent from '../../components/CirclesContent.astro';
import type { IslandRegistry } from '@tinacms/astro/experimental';
import HomeContent from '../../components/HomeContent.astro';
import { getHome, getWeekend, getFaq, getCircles } from './data';
import FaqContent from '../../components/FaqContent.astro';
import WeekendContent from '../../components/WeekendContent.astro';
import type { PageQuery, WeekendQuery, FaqQuery, CirclesQuery } from '../../../tina/__generated__/types';

export const islands: IslandRegistry = {
  circles: {
    fetch: () => getCircles(), component: CirclesContent, wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as { data: CirclesQuery }).data.circles }),
  },
  faq: {
    fetch: () => getFaq(),
    component: FaqContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as { data: FaqQuery }).data.faq }),
  },
  weekend: {
    fetch: () => getWeekend(),
    component: WeekendContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({ data: (result as { data: WeekendQuery }).data.weekend }),
  },
  home: {
    fetch: () => getHome(),
    component: HomeContent,
    wrapper: { tag: 'div' },
    propsFromData: (result) => ({
      data: (result as { data: PageQuery }).data.page,
    }),
  },
};
