import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactLinks, menu, topLinks } from '../src/site.ts';

const few = { github: 'https://github.com/a', linkedin: 'https://www.linkedin.com/in/a' };
const all = { ...few, resume: '/resume.pdf', x: 'https://x.com/a', email: 'a@b.co' };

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
      ['https://github.com/a', true],
      ['https://www.linkedin.com/in/a', true],
      ['https://x.com/a', true],
      ['mailto:a@b.co', false],
    ],
  );
});

test('Writing is in the menu only when there are posts', () => {
  assert.deepEqual(menu(false).map((item) => item.label), ['Projects', 'Court', 'Contact']);
  assert.deepEqual(menu(true).map((item) => item.label), ['Projects', 'Writing', 'Court', 'Contact']);
});
