import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { sharedSectionTemplates, contactConnection, sectionList } from '../tina/sections.ts';
import { sectionAppearance } from '../src/lib/sections.ts';

// These defaults and picker assets are what editors receive when adding a block.
test('every shared block has a preview, a content label, and defaults for declared fields', async () => {
  assert.equal(sectionList(sharedSectionTemplates).ui.visualSelector, true);
  for (const template of [...sharedSectionTemplates, contactConnection]) {
    await access(new URL(`../public${template.ui.previewSrc}`, import.meta.url));
    const names = template.fields.map((field) => field.name);
    for (const name of Object.keys(template.ui.defaultItem)) {
      assert.ok(names.includes(name), `${template.name}: default ${name} belongs to the schema`);
    }
    const label = template.ui.itemProps({ heading: 'Community news' }).label;
    assert.ok(label.includes(template.label));
    assert.ok(label.includes('Community news'));
  }
});

test('existing blocks keep their design until an appearance option is selected', () => {
  assert.deepEqual(Object.values(sectionAppearance({})), [false, false, false, false]);
  assert.deepEqual(Object.values(sectionAppearance({ background: 'default', width: 'wide', spacing: 'standard' })), [false, false, false, false]);
  assert.deepEqual(sectionAppearance({ background: 'navy', width: 'reading', spacing: 'compact' }), {
    'section-background-light': false,
    'section-background-navy': true,
    'section-width-reading': true,
    'section-spacing-compact': true,
  });
  assert.deepEqual(Object.values(sectionAppearance({ background: 'unknown', width: '10000px', spacing: '0' })), [false, false, false, false]);
});

test('new video and card links reject malformed input in the editor', () => {
  const video = sharedSectionTemplates.find((template) => template.name === 'video');
  const validateVideo = video.fields.find((field) => field.name === 'vimeoId').ui.validate;
  assert.equal(validateVideo('1144403915'), undefined);
  for (const value of ['', 'https://vimeo.com/1144403915', '123?autoplay=1', '<script>']) {
    assert.ok(validateVideo(value), value);
  }
  const cards = sharedSectionTemplates.find((template) => template.name === 'cards').fields.find((field) => field.name === 'cards');
  const validateLink = cards.fields.find((field) => field.name === 'url').ui.validate;
  assert.equal(validateLink(''), undefined);
  assert.equal(validateLink('/contact/'), undefined);
  assert.equal(validateLink('https://example.org/'), undefined);
  assert.ok(validateLink('javascript:alert(1)'));
});
