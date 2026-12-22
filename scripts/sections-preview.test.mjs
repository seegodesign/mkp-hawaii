import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sharedSectionTemplates } from '../tina/sections.ts';

// Requires the running Astro + Tina dev stack; overlays never save documents.
const origin = process.env.SECTIONS_TEST_ORIGIN || 'http://localhost:4321';
const headers = { 'content-type': 'application/x-tina-preview+json' };
const unescapeAttribute = (value) => value.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const richText = (text) => ({ type: 'root', children: [{ type: 'p', children: [{ type: 'text', text }] }] });
const kinds = ['text', 'imageText', 'faq', 'callToAction', 'cards', 'video', 'coordinators'];

function fixture(prefix, kind, appearance = {}) {
  const content = {
    text: { body: richText('Text block preview') },
    imageText: { image: '/uploads/mens-circle.png', imageAlt: 'Group on grass', imageSide: 'right', body: richText('Image block preview') },
    faq: { faqItems: [{ question: 'Preview question?', answer: richText('Preview answer.') }] },
    callToAction: { body: richText('Invitation preview'), label: 'External destination', url: 'https://example.org/preview' },
    cards: { introduction: 'Card introduction', cards: [
      { heading: 'Safe card', body: richText('Card copy'), label: 'Internal destination', url: '/contact/' },
      { heading: 'Unsafe link suppressed', label: 'Do not render this link', url: 'javascript:alert(1)' },
    ] },
    video: { introduction: 'Video introduction', vimeoId: '1144403915', poster: '/uploads/mens-circle.png' },
    coordinators: { description: 'Shared directory introduction', showSourceLinks: false, showCircleListings: false },
  };
  return { __typename: `${prefix}${kind[0].toUpperCase()}${kind.slice(1)}`, heading: `Preview ${kind}`, ...content[kind], ...appearance };
}

async function prime(path, key) {
  const url = `${origin}${path}`;
  const response = await fetch(url, { method: 'POST', headers: { ...headers, 'X-Tina-Prime': '1' }, body: '{}' });
  assert.equal(response.status, 200, `${path}: prime response`);
  const html = await response.text();
  const forms = [...html.matchAll(/data-tina-form="([^"]+)"/g)].map((match) => JSON.parse(unescapeAttribute(match[1])));
  const form = forms.find((form) => form.data[key]);
  assert.ok(form, `${path}: primary form available`);
  return {
    original: form.data[key].sections,
    render: async (sections) => {
      const data = structuredClone(form.data);
      data[key].sections = sections;
      const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ [form.id]: data }) });
      assert.equal(response.status, 200, `${path}: overlay response`);
      return response.text();
    },
  };
}

function assertUniqueIds(html) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size, 'Repeated blocks have unique IDs');
  for (const match of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
    for (const id of match[1].split(' ')) assert.ok(ids.includes(id), `Label target ${id} exists`);
  }
}

for (const [name, path, key, prefix] of [
  ['Contact', '/tina-island/contact', 'page', 'PageContactSections'],
  ['Custom Pages', '/tina-island/custom-page?relativePath=new-page.md', 'customPage', 'CustomPageSections'],
]) {
  test(`${name}: shared blocks support content, variants, reordering, repetition, removal, and editing metadata`, async () => {
    const preview = await prime(path, key);
    const sections = kinds.map((kind) => fixture(prefix, kind));
    const html = await preview.render(sections);
    const reverse = await preview.render(sections.toReversed());
    for (const output of [html, reverse]) {
      assertUniqueIds(output);
      for (const kind of kinds) assert.ok(output.includes(`Preview ${kind}`), `${kind} content renders`);
      assert.ok(/<details\b[^>]*class="disclosure"[^>]*>/.test(output), 'FAQ remains a native disclosure');
      assert.ok(output.includes('data-tina-field='), 'Field annotations are retained');
      assert.ok(/data-tina-field="[^"]*sections\.0\.heading"/.test(output), 'Fields point to the reordered content path');
      assert.ok(output.includes('target="_blank" rel="noopener noreferrer"'), 'External links open separately');
      assert.ok(!output.includes('javascript:'), 'Unsafe links are not rendered');
      assert.ok(!output.includes('Do not render this link'), 'Cards require a safe link');
      assert.ok(/<template\b[^>]*>\s*<iframe\b/.test(output), 'Video iframe is held in an inert template until activated');
    }
    assert.ok(html.indexOf('Preview text') < html.indexOf('Preview coordinators'));
    assert.ok(reverse.indexOf('Preview coordinators') < reverse.indexOf('Preview text'));

    // Exercise every appearance combination for every shared block in one overlay.
    const variants = [];
    for (const background of ['default', 'light', 'navy']) {
      for (const width of ['wide', 'reading']) {
        for (const spacing of ['standard', 'compact']) {
          variants.push(...kinds.map((kind) => fixture(prefix, kind, { background, width, spacing })));
        }
      }
    }
    const varied = await preview.render(variants);
    assertUniqueIds(varied);
    for (const className of ['section-background-light', 'section-background-navy', 'section-width-reading', 'section-spacing-compact']) {
      assert.ok(varied.includes(className), `${className} rendered`);
    }
    const nativeAndShared = await preview.render([...preview.original, ...sections, ...sections]);
    assertUniqueIds(nativeAndShared);
    const empty = await preview.render([]);
    assert.ok(!/data-tina-field="[^"]*sections\.\d/.test(empty), 'Removing all blocks clears their rendered content');
    const invalidVideo = await preview.render([{ ...fixture(prefix, 'video'), vimeoId: 'bad-id?autoplay=1' }]);
    assert.ok(!invalidVideo.includes('<section-video'), 'Malformed video IDs do not create a player');
  });
}

test('block selector preview images are served by the dev site', async () => {
  for (const template of sharedSectionTemplates) {
    const response = await fetch(`${origin}${template.ui.previewSrc}`);
    assert.equal(response.status, 200, template.name);
    assert.match(response.headers.get('content-type'), /image\/svg\+xml/);
  }
});
