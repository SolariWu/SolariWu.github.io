import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactLinks, menu, topLinks } from '../src/site.ts';

const few = { github: 'https://example.com/github', linkedin: 'https://example.com/linkedin' };
const all = { ...few, resume: '/resume.pdf', x: 'https://example.com/x', email: 'me@example.com' };

test('a link shows only if it has a value', () => {
  assert.deepEqual(topLinks(few).map((link) => link.label), ['GitHub', 'LinkedIn']);
  assert.deepEqual(topLinks(all).map((link) => link.label), ['Resume', 'GitHub', 'LinkedIn', 'X', 'Email']);
  assert.deepEqual(contactLinks(few).map((link) => link.label), ['GitHub', 'LinkedIn']);
  assert.deepEqual(contactLinks(all).map((link) => link.label), ['GitHub', 'LinkedIn', 'X']);
});

test('websites and files open in a new tab, email does not', () => {
  assert.deepEqual(
    topLinks(all).map(({ href, newTab }) => [href, newTab]),
    [
      ['/resume.pdf', true],
      ['https://example.com/github', true],
      ['https://example.com/linkedin', true],
      ['https://example.com/x', true],
      ['mailto:me@example.com', false],
    ],
  );
});

test('Writing is in the menu only when there are posts', () => {
  assert.deepEqual(menu(false).map((item) => item.label), ['Projects', 'Court', 'Contact']);
  assert.deepEqual(menu(true).map((item) => item.label), ['Projects', 'Writing', 'Court', 'Contact']);
});
