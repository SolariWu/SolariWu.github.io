import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { HTMLElement } from 'node-html-parser';
import { links } from '../src/site.ts';
import { buildSite } from './build.ts';
import { checkEveryPage } from './check-pages.ts';

const texts = (page: HTMLElement, selector: string) =>
  page.querySelectorAll(selector).map((element) => element.text.replace(/\s+/g, ' ').trim());
const hrefs = (page: HTMLElement, selector: string) =>
  page.querySelectorAll(selector).map((element) => element.getAttribute('href'));

describe('a site without posts', () => {
  const site = buildSite('none', 'tests/posts/none');
  const page = site.page('index.html');

  test('every page follows the rules', () => checkEveryPage(site));

  test('the menu lists the sections in the order of the page', () => {
    assert.deepEqual(hrefs(page, 'nav a'), ['/#projects', '/#court', '/#contact']);
    assert.deepEqual(page.querySelectorAll('main > section').map((section) => section.id), ['top', 'projects', 'court', 'contact']);
  });

  test('the links in src/site.ts are on the page', () => {
    assert.ok(hrefs(page, '#top a').includes(links.github));
    assert.ok(hrefs(page, '#top a').includes(links.linkedin));
    assert.ok(hrefs(page, '#top a').includes(`mailto:${links.email}`));
    assert.ok(hrefs(page, '#contact a').includes(`mailto:${links.email}`));
  });

  test('each project is one link that opens in a new tab', () => {
    const cards = page.querySelectorAll('.cards > *');
    assert.equal(texts(page, '#projects h2')[0], `Projects ( ${cards.length} )`);
    for (const card of cards) {
      assert.equal(card.tagName, 'A');
      assert.match(card.getAttribute('href')!, /^https:/);
      assert.equal(card.getAttribute('target'), '_blank');
      assert.ok(card.querySelector('h3')?.text.trim());
      assert.ok(card.querySelector('p')?.text.trim());
    }
  });

  test('the project pictures are complete before any script runs', () => {
    const terminal = texts(page, '.term-line');
    assert.equal(terminal[0], '$ npx convo-eval run scenarios.json \\');
    assert.equal(terminal.at(-1), 'flight-booking: COMPLETED (3 turns)');

    assert.equal(page.querySelectorAll('.stages > *').length, 3);
    assert.deepEqual(texts(page, '.stages .now'), ['Comprehend']);
    const lists = page.querySelectorAll('.stage-note');
    assert.deepEqual(lists.map((list) => list.hasAttribute('hidden')), [false, true, true]);
    assert.deepEqual(lists.map((list) => list.querySelectorAll('li').length), [3, 3, 3]);
  });

  test('basketball starts at zero, and works without a mouse', () => {
    assert.ok(page.querySelector('#court svg'));
    assert.deepEqual(texts(page, '#court dd'), ['0', '0/0', '0/0']);
    assert.deepEqual(texts(page, '#court button'), ['Take a shot']);
  });

  test('the last line shows the year of the build', () => {
    assert.deepEqual(texts(page, 'footer span'), ['Wei Wu', `© ${new Date().getFullYear()}`]);
  });

  test('a wrong address shows a page that leads home', () => {
    assert.ok(hrefs(site.page('404.html'), 'main a').includes('/'));
  });
});
