import { test } from 'node:test';
import assert from 'node:assert/strict';
import { externalLinkAttributes } from '../src/lib/link-attributes.ts';

const origin = 'https://hawaii.mkpusa.org';
test('other web origins open separately with opener protection', () => {
  for (const href of ['https://mkpusa.org/', 'http://example.com/', 'HTTPS://EXAMPLE.COM/events']) {
    assert.deepEqual(externalLinkAttributes(href, origin), { target: '_blank', rel: 'noopener noreferrer' });
  }
});
test('local, same-origin, contact, and invalid links do not open another window', () => {
  for (const href of ['/circles/', '#upcoming', `${origin}/weekend/`, 'mailto:hello@example.com', 'tel:+18085551234', 'https://', undefined, null]) {
    assert.deepEqual(externalLinkAttributes(href, origin), {});
  }
});
