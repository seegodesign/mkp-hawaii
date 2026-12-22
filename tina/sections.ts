import type { Template, TinaField } from 'tinacms';
import { linkError } from '../src/lib/page-paths.ts';

const heading: TinaField = {
  type: 'string',
  name: 'heading',
  label: 'Heading',
  required: true,
};
const body: TinaField = { type: 'rich-text', name: 'body', label: 'Text' };
const introduction: TinaField = {
  type: 'string',
  name: 'introduction',
  label: 'Introduction',
  ui: { component: 'textarea' },
};
// Core page unions share a GraphQL response shape. Keep legacy description
// nullability, and use distinct names for rich FAQs versus plain-text FAQs.
const description: TinaField = {
  ...introduction,
  name: 'description',
  required: true,
};
export const sectionLink: TinaField = {
  type: 'string',
  name: 'url',
  label: 'Link',
  required: true,
  ui: { validate: linkError },
};

/** Missing options keep the original block design on already-published pages. */
const appearance: TinaField[] = [
  {
    type: 'string',
    name: 'background',
    label: 'Background',
    options: [
      { value: 'default', label: 'Original section style' },
      { value: 'light', label: 'Light' },
      { value: 'navy', label: 'Navy' },
    ],
  },
  {
    type: 'string',
    name: 'width',
    label: 'Content width',
    options: [
      { value: 'wide', label: 'Wide' },
      { value: 'reading', label: 'Reading' },
    ],
  },
  {
    type: 'string',
    name: 'spacing',
    label: 'Vertical spacing',
    options: [
      { value: 'standard', label: 'Standard' },
      { value: 'compact', label: 'Compact' },
    ],
  },
];

export function sectionList(templates: Template[]): TinaField {
  return {
    type: 'object',
    name: 'sections',
    label: 'Page sections',
    list: true,
    description:
      'Choose a section from the previews, edit its content, and drag sections to reorder the page. Removing a section deletes its content when saved.',
    ui: { visualSelector: true },
    templates,
  };
}

function defineSection(
  name: string,
  label: string,
  fields: TinaField[],
  defaults: Record<string, unknown> = {},
): Template {
  return {
    name,
    label,
    fields,
    ui: {
      previewSrc: `/section-previews/${name}.svg`,
      defaultItem: Object.fromEntries(
        Object.entries({
          heading: 'New section',
          background: 'default',
          width: 'wide',
          spacing: 'standard',
          ...defaults,
        }).filter(([name]) => fields.some((field) => field.name === name)),
      ),
      itemProps: (item) => ({
        label: `${label} — ${item.heading || item.emailHeading || 'New section'}`,
      }),
    },
  };
}

export const sharedSectionTemplates: Template[] = [
  defineSection('text', 'Text', [heading, body, ...appearance], {
    heading: 'Text section',
  }),
  defineSection(
    'imageText',
    'Image with text',
    [
      heading,
      body,
      { type: 'image', name: 'image', label: 'Image', required: true },
      {
        type: 'string',
        name: 'imageAlt',
        label: 'Image description',
        required: true,
        description:
          'Describe what the image communicates to someone who cannot see it.',
      },
      {
        type: 'string',
        name: 'imageSide',
        label: 'Image position',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
        ],
      },
      ...appearance,
    ],
    { heading: 'Image with text', imageSide: 'left' },
  ),
  defineSection(
    'faq',
    'Questions and answers',
    [
      heading,
      {
        type: 'object',
        name: 'faqItems',
        label: 'Questions',
        list: true,
        ui: {
          itemProps: (item) => ({ label: item.question || 'New question' }),
        },
        fields: [
          {
            type: 'string',
            name: 'question',
            label: 'Question',
            required: true,
          },
          { type: 'rich-text', name: 'answer', label: 'Answer' },
        ],
      },
      ...appearance,
    ],
    { heading: 'Questions and answers', faqItems: [] },
  ),
  defineSection(
    'callToAction',
    'Call to action',
    [
      heading,
      body,
      { type: 'string', name: 'label', label: 'Button text', required: true },
      sectionLink,
      ...appearance,
    ],
    { heading: 'Get in touch', label: 'Contact us', url: '/contact/' },
  ),
  defineSection(
    'cards',
    'Cards',
    [
      heading,
      introduction,
      {
        type: 'object',
        name: 'cards',
        label: 'Cards',
        list: true,
        ui: { itemProps: (item) => ({ label: item.heading || 'New card' }) },
        fields: [
          heading,
          body,
          { type: 'string', name: 'label', label: 'Link text (optional)' },
          {
            ...sectionLink,
            required: false,
            label: 'Link (optional)',
            ui: {
              validate: (value: unknown) =>
                value ? linkError(value) : undefined,
            },
          },
        ],
      },
      ...appearance,
    ],
    { heading: 'Explore more', cards: [] },
  ),
  defineSection(
    'video',
    'Video',
    [
      heading,
      introduction,
      {
        type: 'string',
        name: 'vimeoId',
        label: 'Vimeo video ID',
        required: true,
        description:
          'Enter only the number in the Vimeo URL. The video loads when visitors choose to watch it.',
        ui: {
          validate: (value) =>
            /^\d+$/.test(value || '')
              ? undefined
              : 'Enter the numeric Vimeo video ID.',
        },
      },
      { type: 'image', name: 'poster', label: 'Preview image (optional)' },
      ...appearance,
    ],
    { heading: 'Watch the video' },
  ),
  defineSection(
    'coordinators',
    'Community coordinators',
    [
      heading,
      description,
      {
        type: 'boolean',
        name: 'showCircleListings',
        label: 'Show named circles and schedules',
      },
      {
        type: 'boolean',
        name: 'showSourceLinks',
        label: 'Show source directory links',
      },
      ...appearance,
    ],
    {
      heading: 'Community coordinators',
      description: '',
      showCircleListings: false,
      showSourceLinks: true,
    },
  ),
];

/** Preserve Contact's two-column composition as an editor-selectable section. */
export const contactConnection: Template = defineSection(
  'connection',
  'Email and ways to get involved',
  [
    {
      type: 'string',
      name: 'email',
      label: 'Team email address',
      required: true,
    },
    {
      type: 'string',
      name: 'emailHeading',
      label: 'Email section heading',
      required: true,
    },
    {
      type: 'string',
      name: 'emailDescription',
      label: 'Email section description',
      required: true,
      ui: { component: 'textarea' },
    },
    {
      type: 'string',
      name: 'pathsHeading',
      label: 'Community paths heading',
      required: true,
    },
    {
      type: 'object',
      name: 'paths',
      label: 'Ways to get involved',
      list: true,
      ui: {
        itemProps: (item) => ({ label: item.title || 'New path' }),
      },
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Heading',
          required: true,
        },
        {
          type: 'string',
          name: 'description',
          label: 'Description',
          ui: { component: 'textarea' },
        },
        {
          type: 'string',
          name: 'label',
          label: 'Link label',
          required: true,
        },
        {
          type: 'string',
          name: 'url',
          label: 'Link URL',
          required: true,
          ui: { validate: (value) => linkError(value) },
        },
      ],
    },
  ],
  {
    emailHeading: 'Contact the team',
    pathsHeading: 'Ways to get involved',
    paths: [],
  },
);
