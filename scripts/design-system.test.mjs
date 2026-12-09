import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const css = readFileSync(new URL('../src/styles/globals.css', import.meta.url), 'utf8');
const tokens = new Map([...css.matchAll(/^\s*(--[\w-]+):\s*([^;\n]+);/gm)].map(([, name, value]) => [name, value]));
function resolve(name, visited = new Set()) {
  assert.ok(!visited.has(name), `Circular token: ${name}`);
  assert.ok(tokens.has(name), `Missing token: ${name}`);
  return tokens.get(name).replace(/var\((--[\w-]+)\)/g, (_, next) => resolve(next, new Set([...visited, name])));
}
function color(name) {
  const value = resolve(name);
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    assert.ok([6, 8].includes(hex.length), `Unsupported color: ${value}`);
    const rgba = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    return [...rgba, hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1];
  }
  const match = value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  assert.ok(match, `Unsupported color: ${value}`);
  return [...match.slice(1, 4).map(value => Number(value) / 255), Number(match[4])];
}
function composite(foreground, background) {
  return [...foreground.slice(0, 3).map((channel, index) => channel * foreground[3] + background[index] * (1 - foreground[3])), 1];
}
function luminance(rgb) {
  return rgb.slice(0, 3).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
}
function contrast(foreground, background) {
  const [low, high] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}
function readable(foreground, background, label) {
  const ratio = contrast(foreground, background);
  assert.ok(ratio >= 4.5, `${label}: ${ratio.toFixed(2)}:1 is below 4.5:1`);
}

// WCAG's normal-text threshold, including muted copy and interactive hover colors.
test('shared text roles stay readable on every approved light surface', () => {
  const surfaces = ['--color-surface-page', '--color-surface-soft', '--color-surface-warm', '--color-surface-sand', '--color-surface-tint', '--color-surface-sky', '--yellow', '--yellow-light'];
  const text = ['--color-text-heading', '--color-text-body', '--color-text-muted', '--color-text-soft', '--color-text-emphasis', '--color-text-link', '--navy', '--forest-light', '--teal'];
  for (const background of surfaces) for (const foreground of text) readable(color(foreground), color(background), `${foreground} on ${background}`);
});

test('inverse surfaces and action states have readable text', () => {
  for (const background of ['--navy', '--navy-dark', '--forest']) {
    for (const foreground of ['--color-text-inverse', '--color-text-inverse-muted', '--yellow', '--yellow-light', '--gold-soft', '--sage']) {
      readable(color(foreground), color(background), `${foreground} on ${background}`);
    }
  }
  readable(color('--color-action-primary-text'), color('--color-action-primary'), 'Primary action');
  readable(color('--color-action-primary-text'), color('--yellow-light'), 'Primary hover');
  readable(color('--color-text-inverse'), color('--color-action-secondary'), 'Secondary action');
  readable(color('--color-text-inverse'), color('--teal-bright'), 'Secondary hover');
});

test('photo scrim protects small text even over an entirely white photograph', () => {
  const background = composite(color('--bg-scrim-right'), color('--white'));
  for (const foreground of ['--white', '--mint', '--yellow-light', '--border-warm']) {
    readable(color(foreground), background, `${foreground} over photo scrim`);
  }
  const card = composite(color('--cream-5'), background);
  for (const foreground of ['--white', '--yellow-light']) readable(color(foreground), card, `${foreground} on photo action card`);
});

test('paper cards, map labels, and photo-card hover states stay readable', () => {
  for (const background of ['--color-paper-yellow', '--color-paper-sand', '--color-paper-green']) {
    for (const foreground of ['--ink', '--color-text-heading']) readable(color(foreground), color(background), `${foreground} on ${background}`);
  }
  for (const background of ['--sage', '--mint', '--yellow']) readable(color('--forest-light'), color(background), `Map label on ${background}`);
  const photo = composite(color('--bg-scrim-right'), color('--white'));
  const hover = composite(color('--shadow-navy-44'), photo);
  for (const foreground of ['--white', '--yellow-light']) readable(color(foreground), hover, `${foreground} on photo-card hover`);
});
