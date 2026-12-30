import {
  contactConnection,
  sectionList,
  sharedSectionTemplates,
} from './sections';
import type { Collection, Template, TinaField } from 'tinacms';
import { linkError } from '../src/lib/page-paths';

/** Each template owns its content; list order is the rendered section order. */
function sections(templates: Template[]): TinaField {
  return {
    type: 'object',
    name: 'sections',
    label: 'Page sections',
    list: true,
    description:
      'Add, remove, or drag sections to reorder the page below its hero. Removing a section also removes its content when saved.',
    templates,
  };
}

function block(name: string, label: string, fields: TinaField[]): Template {
  return {
    name,
    label,
    fields,
    ui: {
      itemProps: (item) => ({
        label:
          item.heading ||
          item.valuesHeading ||
          item.circlesHeading ||
          item.weekendHeading ||
          item.storiesHeading ||
          item.emailHeading ||
          item.openCircles?.heading ||
          label,
      }),
    },
  };
}

const metaDescription: TinaField = {
  type: 'string',
  name: 'metaDescription',
  label: 'Meta description',
  description: 'Used in search results and when sharing this page.',
  ui: { component: 'textarea' },
};

export const corePages: Collection = {
  name: 'page',
  label: 'Pages',
  path: 'content/pages',
  format: 'md',
  ui: {
    allowedActions: { create: false, delete: false },
    router: ({ document }) => {
      const routes: Record<string, string> = {
        home: '/',
        circles: '/groups/',
        weekend: '/weekend/',
        faq: '/faq/',
        contact: '/contact/',
      };
      return routes[document._sys.filename];
    },
  },
  templates: [
    {
      name: 'home',
      label: 'Home',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Page title',
          isTitle: true,
          required: true,
        },
        metaDescription,
        {
          type: 'string',
          name: 'heading',
          label: 'Heading',
          required: true,
        },
        {
          type: 'image',
          name: 'heroImage',
          label: 'Hero image',
          required: true,
        },
        { type: 'rich-text', name: 'body', label: 'Body', isBody: true },
        sections([
          block('introduction', 'About MKP', [
            {
              type: 'rich-text',
              name: 'aboutMkp',
              label: 'What is MKP?',
            },
            {
              type: 'rich-text',
              name: 'whyWeExist',
              label: 'Why we exist',
            },
            {
              type: 'string',
              name: 'aboutHeading',
              label: 'About heading',
              required: true,
            },
            {
              type: 'string',
              name: 'whyHeading',
              label: 'Purpose heading',
              required: true,
            },
          ]),
          block('principles', 'Our values', [
            {
              type: 'string',
              name: 'valuesHeading',
              label: 'Values section heading',
              required: false,
            },
            {
              type: 'object',
              name: 'valueItems',
              label: 'Values below the hero',
              list: true,
              ui: {
                itemProps: (item) => ({ label: item.label || 'New value' }),
              },
              fields: [
                {
                  type: 'string',
                  name: 'label',
                  label: 'Heading',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'description',
                  label: 'Description',
                  required: true,
                  ui: { component: 'textarea' },
                },
                {
                  type: 'string',
                  name: 'icon',
                  label: 'Icon',
                  required: true,
                  options: [
                    { value: 'users-round', label: 'Brotherhood (people)' },
                    { value: 'sprout', label: 'Growth (sprout)' },
                    {
                      value: 'heart-handshake',
                      label: 'Leadership (handshake)',
                    },
                    {
                      value: 'hand-heart',
                      label: 'Purpose (hand and heart)',
                    },
                  ],
                },
              ],
            },
          ]),
          block('circles', 'Men’s Groups', [
            {
              type: 'string',
              name: 'circlesHeading',
              label: 'Men’s Groups heading',
            },
            {
              type: 'string',
              name: 'circlesDescription',
              label: 'Men’s Groups description',
              ui: { component: 'textarea' },
            },
            {
              type: 'image',
              name: 'circlesImage',
              label: 'Men’s Groups image',
            },
            {
              type: 'string',
              name: 'circlesImageAlt',
              label: 'Men’s Groups image description',
            },
          ]),
          block('weekend', 'Weekend introduction', [
            {
              type: 'string',
              name: 'weekendHeading',
              label: 'Weekend heading',
            },
            {
              type: 'string',
              name: 'weekendDescription',
              label: 'Weekend description',
              ui: { component: 'textarea' },
            },
            { type: 'image', name: 'weekendImage', label: 'Weekend image' },
          ]),
          block('events', 'Upcoming events', [
            {
              type: 'object',
              name: 'events',
              label: 'Upcoming events',
              list: true,
              ui: { itemProps: (item) => ({ label: item.title }) },
              fields: [
                {
                  type: 'string',
                  name: 'title',
                  label: 'Event name',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'date',
                  label: 'Date or date range',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'time',
                  label: 'Time (include time zone)',
                  required: true,
                },
                { type: 'string', name: 'location', label: 'Location' },
                {
                  type: 'string',
                  name: 'zoomUrl',
                  label: 'Zoom link (optional)',
                  ui: {
                    validate: (value) => value && (!/^https:\/\//i.test(value) || linkError(value))
                      ? 'Enter a valid https:// link.'
                      : undefined,
                  },
                },
                {
                  type: 'string',
                  name: 'description',
                  label: 'Simple description',
                  ui: { component: 'textarea' },
                },
                {
                  type: 'string',
                  name: 'contactName',
                  label: 'Contact person or team',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'contactUrl',
                  label: 'Contact link (https://, mailto: or tel:)',
                },
              ],
            },
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
              required: true,
              ui: { component: 'textarea' },
            },
          ]),
          block('testimonials', 'Participant stories', [
            {
              type: 'object',
              name: 'testimonials',
              label: 'Text testimonials',
              list: true,
              fields: [
                {
                  type: 'string',
                  name: 'quote',
                  label: 'Quote',
                  required: true,
                  ui: { component: 'textarea' },
                },
                {
                  type: 'string',
                  name: 'name',
                  label: 'Participant name',
                  required: true,
                },
              ],
            },
            {
              type: 'object',
              name: 'videos',
              label: 'Video testimonials',
              list: true,
              fields: [
                {
                  type: 'string',
                  name: 'title',
                  label: 'Video title',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'url',
                  label: 'Video link (leave empty for placeholder)',
                },
                { type: 'image', name: 'poster', label: 'Preview image' },
              ],
            },
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
              required: true,
              ui: { component: 'textarea' },
            },
          ]),
        ]),
      ],
    },
    {
      name: 'circles',
      label: 'Groups',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Page title',
          isTitle: true,
          required: true,
        },
        metaDescription,
        {
          type: 'string',
          name: 'heading',
          label: 'Hero heading',
          required: true,
        },
        {
          type: 'string',
          name: 'description',
          label: 'Introduction',
          ui: { component: 'textarea' },
        },
        {
          type: 'image',
          name: 'heroImage',
          label: 'Hero background image',
          required: true,
        },
        sections([
          block('tradition', 'About our circles', [
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'firstHeading',
              label: 'First column heading',
              required: true,
            },
            {
              type: 'string',
              name: 'firstParagraphs',
              label: 'First column paragraphs',
              required: true,
              list: true,
            },
            {
              type: 'string',
              name: 'secondHeading',
              label: 'Second column heading',
              required: true,
            },
            {
              type: 'string',
              name: 'secondParagraphs',
              label: 'Second column paragraphs',
              required: true,
              list: true,
            },
          ]),
          block('format', 'How circles work', [
            {
              type: 'object',
              name: 'howItWorks',
              label: 'How circles work',
              list: true,
              fields: [
                {
                  type: 'string',
                  name: 'icon',
                  label: 'Icon',
                  options: [
                    { value: 'calendar', label: 'Calendar' },
                    { value: 'practice', label: 'Practice / care' },
                    { value: 'open', label: 'Open door' },
                    { value: 'group', label: 'Group' },
                  ],
                },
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
                  required: true,
                  ui: { component: 'textarea' },
                },
              ],
            },
          ]),
          block('openCircles', 'Open Circles', [
            {
              type: 'object',
              name: 'openCircles',
              label: 'Open Circles section',
              fields: [
                {
                  type: 'string',
                  name: 'heading',
                  label: 'Heading',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'description',
                  label: 'Introduction',
                  required: true,
                  ui: { component: 'textarea' },
                },
                {
                  type: 'object',
                  name: 'groups',
                  label: 'Hawaii and national open circles',
                  list: true,
                  ui: {
                    itemProps: (item) => ({
                      label: item.name || 'Open circle',
                    }),
                  },
                  fields: [
                    {
                      type: 'string',
                      name: 'name',
                      label: 'Group name',
                      required: true,
                    },
                    {
                      type: 'string',
                      name: 'host',
                      label: 'Host description',
                      required: true,
                    },
                    {
                      type: 'string',
                      name: 'day',
                      label: 'Day label',
                      required: true,
                    },
                    {
                      type: 'string',
                      name: 'schedule',
                      label: 'Schedule (include time zone)',
                      required: true,
                    },
                    {
                      type: 'string',
                      name: 'format',
                      label: 'Meeting format',
                      required: true,
                    },
                    {
                      type: 'string',
                      name: 'notes',
                      label: 'Registration notes',
                      ui: { component: 'textarea' },
                    },
                    {
                      type: 'string',
                      name: 'registrationUrl',
                      label: 'Registration URL',
                      required: true,
                      ui: { validate: (value) => linkError(value) },
                    },
                  ],
                },
                {
                  type: 'string',
                  name: 'nationalHeading',
                  label: 'National heading',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'nationalDescription',
                  label: 'National description',
                  required: true,
                  ui: { component: 'textarea' },
                },
                {
                  type: 'string',
                  name: 'nationalUrl',
                  label: 'National directory URL',
                  required: true,
                  ui: { validate: (value) => linkError(value) },
                },
              ],
            },
          ]),
          block('coordinators', 'Island directory', [
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
              required: true,
              ui: { component: 'textarea' },
            },
          ]),
        ]),
      ],
    },
    {
      name: 'weekend',
      label: 'Weekend',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Page title',
          isTitle: true,
          required: true,
        },
        metaDescription,
        {
          type: 'string',
          name: 'heading',
          label: 'Hero heading',
          required: true,
        },
        {
          type: 'string',
          name: 'description',
          label: 'Hero description',
          ui: { component: 'textarea' },
        },
        {
          type: 'image',
          name: 'heroImage',
          label: 'Hero photograph',
          required: true,
        },
        {
          type: 'string',
          name: 'contactUrl',
          label: 'Conversation / contact URL',
        },
        {
          type: 'string',
          name: 'registrationUrl',
          label: 'Confirmed registration URL (leave empty until available)',
        },
        { type: 'string', name: 'dates', label: 'Weekend dates' },
        { type: 'string', name: 'location', label: 'Venue / location' },
        { type: 'string', name: 'cost', label: 'Registration cost' },
        { type: 'string', name: 'status', label: 'Registration status' },
        sections([
          block('invitation', 'The Invitation', [
            {
              type: 'rich-text',
              name: 'aboutWeekend',
              label: 'About the weekend',
            },
            {
              type: 'rich-text',
              name: 'weekendsInHawaii',
              label: 'Weekends in Hawaii and around the world',
            },
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'aboutHeading',
              label: 'About heading',
              required: true,
            },
            {
              type: 'string',
              name: 'hawaiiHeading',
              label: 'Hawaii heading',
              required: true,
            },
          ]),
          block('expectations', 'What to expect', [
            {
              type: 'object',
              name: 'logistics',
              label: 'What to expect',
              list: true,
              fields: [
                { type: 'string', name: 'title', label: 'Heading' },
                {
                  type: 'string',
                  name: 'description',
                  label: 'Details',
                  ui: { component: 'textarea' },
                },
              ],
            },
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
          ]),
          block('event', 'Enrollment team', [
            {
              type: 'object',
              name: 'weekendContacts',
              label: 'Weekend contacts',
              list: true,
              ui: {
                itemProps: (item) => ({ label: item.name || 'New contact' }),
              },
              fields: [
                {
                  type: 'string',
                  name: 'name',
                  label: 'Name',
                  required: true,
                },
                { type: 'string', name: 'location', label: 'Location' },
                { type: 'image', name: 'photo', label: 'Photo' },
                {
                  type: 'string',
                  name: 'description',
                  label: 'Description',
                  ui: { component: 'textarea' },
                },
                { type: 'string', name: 'phone', label: 'Phone' },
                { type: 'string', name: 'email', label: 'Email' },
              ],
            },
            {
              type: 'string',
              name: 'contactsHeading',
              label: 'Enrollment team heading',
              required: true,
            },
          ]),
          block('stories', 'Video stories', [
            {
              type: 'string',
              name: 'storiesHeading',
              label: 'Stories section heading',
              required: true,
            },
            {
              type: 'object',
              name: 'stories',
              label: 'Video stories',
              list: true,
              ui: {
                itemProps: (item) => ({
                  label: item.title || 'New video story',
                }),
              },
              fields: [
                {
                  type: 'string',
                  name: 'title',
                  label: 'Video caption',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'vimeoId',
                  label: 'Vimeo video ID',
                  required: true,
                  description:
                    'The number in the Vimeo URL, for example 1144403915 from https://vimeo.com/1144403915.',
                  ui: {
                    validate: (value) =>
                      /^\d+$/.test(value || '')
                        ? undefined
                        : 'Enter the numeric Vimeo video ID.',
                  },
                },
              ],
            },
          ]),
          block('practical', 'Logistics and costs', [
            {
              type: 'string',
              name: 'practicalLogistics',
              label: 'Logistics highlights',
              list: true,
            },
            {
              type: 'string',
              name: 'practicalCosts',
              label: 'Cost highlights',
              list: true,
            },
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'logisticsHeading',
              label: 'Logistics heading',
              required: true,
            },
            {
              type: 'string',
              name: 'costsHeading',
              label: 'Costs heading',
              required: true,
            },
          ]),
          block('booking', 'Weekend registration', [
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
              required: true,
              ui: { component: 'textarea' },
            },
            { type: 'image', name: 'bookingImage', label: 'Registration image' },
            { type: 'string', name: 'bookingImageAlt', label: 'Registration image description' },
            { type: 'string', name: 'caption', label: 'Image caption' },
            { type: 'string', name: 'captionEmphasis', label: 'Image caption emphasis' },
            { type: 'string', name: 'regularPrice', label: 'Regular price (optional)' },
            { type: 'string', name: 'priceUnit', label: 'Price unit' },
            { type: 'string', name: 'inclusions', label: 'Registration details', list: true },
            { type: 'string', name: 'registerLabel', label: 'Registration button text' },
            { type: 'string', name: 'registerNote', label: 'Registration button note' },
            { type: 'string', name: 'contactLabel', label: 'Contact button text (when registration link is empty)' },
            { type: 'string', name: 'contactNote', label: 'Contact button note (when registration link is empty)' },
          ]),
        ]),
      ],
    },
    {
      name: 'contact',
      label: 'Contact & Get Involved',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Page title',
          isTitle: true,
          required: true,
        },
        metaDescription,
        {
          type: 'string',
          name: 'heading',
          label: 'Heading',
          required: true,
        },
        {
          type: 'string',
          name: 'description',
          label: 'Introduction',
          ui: { component: 'textarea' },
        },
        sectionList([contactConnection, ...sharedSectionTemplates]),
      ],
    },
    {
      name: 'faq',
      label: 'Faq',
      fields: [
        {
          type: 'string',
          name: 'title',
          label: 'Page title',
          isTitle: true,
          required: true,
        },
        metaDescription,
        {
          type: 'string',
          name: 'heading',
          label: 'Heading',
          required: true,
        },
        {
          type: 'string',
          name: 'description',
          label: 'Introduction',
          ui: { component: 'textarea' },
        },
        sections([
          block('questions', 'Questions and answers', [
            {
              type: 'object',
              name: 'questions',
              label: 'Questions and answers',
              list: true,
              ui: {
                itemProps: (item) => ({
                  label: item.question || 'New question',
                }),
              },
              fields: [
                {
                  type: 'string',
                  name: 'question',
                  label: 'Question',
                  required: true,
                },
                {
                  type: 'string',
                  name: 'answer',
                  label: 'Answer',
                  required: true,
                  description:
                    'Put each paragraph on its own line. Start a line with "- " for a bullet point.',
                  ui: { component: 'textarea' },
                },
              ],
            },
          ]),
          block('contact', 'Contact invitation', [
            {
              type: 'string',
              name: 'heading',
              label: 'Heading',
              required: true,
            },
            {
              type: 'string',
              name: 'description',
              label: 'Description',
              required: true,
              ui: { component: 'textarea' },
            },
            {
              type: 'string',
              name: 'label',
              label: 'Button text',
              required: true,
            },
            {
              type: 'string',
              name: 'url',
              label: 'Button link',
              required: true,
              ui: { validate: linkError },
            },
          ]),
        ]),
      ],
    },
  ],
};
