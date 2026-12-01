import type { Collection, TinaField } from 'tinacms';
import { linkError, slugError } from '../src/lib/page-paths';

const heading: TinaField = { type: 'string', name: 'heading', label: 'Heading', required: true };
const richText: TinaField = { type: 'rich-text', name: 'body', label: 'Text' };
const link: TinaField = {
  type: 'string', name: 'url', label: 'Link', required: true,
  ui: { validate: linkError },
};

export const customPages: Collection = {
  name: 'customPage', label: 'Custom Pages', path: 'content/custom-pages', format: 'md',
  ui: {
    allowedActions: { create: true, delete: true, createFolder: false, createNestedFolder: false },
    filename: {
      slugify: (values) => (values.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: 'Page URL: our-mission becomes /our-mission/. Use lowercase letters, numbers, and hyphens. The filename keeps the URL stable when the title changes.',
    },
    router: ({ document }) => `/${document._sys.filename}/`,
    beforeSubmit: async ({ values, form }) => {
      const filename = form.path.replace(/^content\/custom-pages\//, '').replace(/\.md$/, '');
      const error = slugError(filename);
      if (error) throw new Error(error);
      return values;
    },
  },
  defaultItem: { title: 'New page', heading: 'New page', sections: [] },
  fields: [
    { type: 'string', name: 'title', label: 'Page title', isTitle: true, required: true,
      // Tina's create form does not run collection.beforeSubmit. Validate its
      // filename through a regular field as well so creation cannot bypass it.
      ui: { validate: (_value, values) => {
        if (typeof values.filename !== 'string') return;
        const error = slugError(values.filename);
        return error ? `Page URL: ${error}` : undefined;
      } } },
    { type: 'string', name: 'description', label: 'Search and sharing description', required: true, ui: { component: 'textarea' } },
    heading,
    { type: 'string', name: 'introduction', label: 'Introduction', ui: { component: 'textarea' } },
    { type: 'image', name: 'heroImage', label: 'Hero image (optional)' },
    { type: 'string', name: 'heroImageAlt', label: 'Hero image description',
      description: 'Describe the photograph for visitors using screen readers.' },
    { type: 'object', name: 'sections', label: 'Page sections', list: true,
      templates: [
        { name: 'text', label: 'Text', fields: [heading, richText] },
        { name: 'imageText', label: 'Image with text', fields: [
          heading, richText,
          { type: 'image', name: 'image', label: 'Image', required: true },
          { type: 'string', name: 'imageAlt', label: 'Image description', required: true },
          { type: 'string', name: 'imageSide', label: 'Image position', options: ['left', 'right'] },
        ] },
        { name: 'faq', label: 'Questions and answers', fields: [heading,
          { type: 'object', name: 'questions', label: 'Questions', list: true,
            ui: { itemProps: (item) => ({ label: item.question || 'New question' }) },
            fields: [
              { type: 'string', name: 'question', label: 'Question', required: true },
              { type: 'rich-text', name: 'answer', label: 'Answer' },
            ] },
        ] },
        { name: 'callToAction', label: 'Call to action', fields: [heading, richText,
          { type: 'string', name: 'label', label: 'Button text', required: true }, link,
        ] },
      ],
    },
  ],
};

const navLinks = (name: string, label: string): TinaField => ({
  type: 'object', name, label, list: true,
  ui: { itemProps: (item) => ({ label: item.label || 'New link' }) },
  fields: [
    { type: 'string', name: 'label', label: 'Link text', required: true }, link,
    ...(name === 'headerLinks' ? [{ type: 'boolean', name: 'button', label: 'Display as a button' } as TinaField] : []),
  ],
});

export const navigation: Collection = {
  name: 'navigation', label: 'Navigation', path: 'content/settings', format: 'json',
  match: { include: 'navigation' },
  ui: { allowedActions: { create: false, delete: false }, global: true },
  fields: [navLinks('headerLinks', 'Header links'), navLinks('footerLinks', 'Footer links')],
};
