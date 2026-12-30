import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugError, linkError, safeLink } from '../src/lib/page-paths.ts';

test('custom page URLs reject core routes, system paths, and nested or malformed names', () => {
  for (const slug of ['home', 'index', 'circles', 'groups', 'weekend', 'faq', 'contact', 'get-involved', 'admin', 'tina-island', 'uploads', 'fonts', '_astro', '_image', 'robots', 'sitemap', '', '../contact', 'about/team', 'About', 'our--mission', '-mission', 'mission-', 'about.md', 'about?x=1', null]) {
    assert.ok(slugError(slug), `Should reject ${slug}`);
  }
  for (const slug of ['our-mission', 'community', '2027-events']) assert.equal(slugError(slug), undefined);
});

test('CMS links accept site paths and contact links and reject executable or ambiguous links', () => {
  for (const url of ['/', '/our-mission/', '/contact/?subject=hello#form', '#questions', 'https://mkpusa.org/', 'http://localhost:4321/', 'mailto:hello@example.com', 'tel:+18085551234']) {
    assert.equal(linkError(url), undefined, url);
    assert.equal(safeLink(url), url);
  }
  for (const url of ['javascript:alert(1)', 'data:text/html,test', '//example.com', '/\\example.com', ' /contact/', '/bad path', 'https://example.com/\n', '', null]) {
    assert.ok(linkError(url), `Should reject ${url}`);
    assert.equal(safeLink(url), undefined);
  }
});
