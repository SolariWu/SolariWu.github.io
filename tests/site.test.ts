import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { describe, test } from 'node:test';
import type { HTMLElement } from 'node-html-parser';
import { links } from '../src/site.ts';
import { buildSite } from './build.ts';
import { checkEveryPage } from './check-pages.ts';

const texts = (page: HTMLElement, selector: string) =>
  page.querySelectorAll(selector).map((element) => element.text.replace(/\s+/g, ' ').trim());
const hrefs = (page: HTMLElement, selector: string) =>
  page.querySelectorAll(selector).map((element) => element.getAttribute('href'));

const sections = (page: HTMLElement) => page.querySelectorAll('main > section').map((section) => section.id);

describe('a site without posts', () => {
  const site = buildSite('none', 'tests/posts/none');
  const page = site.page('index.html');

  test('every page follows the rules', () => checkEveryPage(site));

  test('the menu lists the sections in the order of the page', () => {
    assert.deepEqual(hrefs(page, 'nav a'), ['/#projects', '/#court', '/#contact']);
    assert.deepEqual(sections(page), ['top', 'projects', 'court', 'contact']);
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
    assert.deepEqual(texts(page, '#court [aria-live]'), [''], 'Screen readers read what appears here, so it must be empty at first.');
  });

  test('the last line shows the year of the build', () => {
    assert.deepEqual(texts(page, 'footer span'), ['Wei Wu', `© ${new Date().getFullYear()}`]);
  });

  test('a wrong address shows a page that leads home', () => {
    assert.ok(hrefs(site.page('404.html'), 'main a').includes('/'));
  });

  test('nothing tells visitors that posts are missing', () => {
    assert.equal(page.querySelector('#writing'), null);
    assert.equal(page.querySelector('link[rel="alternate"]'), null);
    assert.deepEqual(site.files.filter((file) => /^writing|\.xml$/.test(file)), []);
  });
});

describe('a site with posts', () => {
  const site = buildSite('many', 'tests/posts/many');
  const page = site.page('index.html');
  const postA = site.page('writing/test-post-a/index.html');
  const titleB = 'Test post B: a_name_from_code_that_is_longer_than_a_phone(is_wide=True)';

  test('every page follows the rules', () => checkEveryPage(site));

  test('Writing is between Projects and Court', () => {
    assert.deepEqual(sections(page), ['top', 'projects', 'writing', 'court', 'contact']);
    assert.deepEqual(hrefs(page, 'nav a'), ['/#projects', '/#writing', '/#court', '/#contact']);
  });

  test('the list shows the newest post first', () => {
    assert.deepEqual(texts(page, '#writing h2'), ['Writing ( 3 )']);
    assert.deepEqual(texts(page, '#writing h3'), ['Test post A', titleB, '测试文章 C']);
    assert.deepEqual(texts(page, '#writing time'), ['Dec 2026', 'Nov 2026', 'Oct 2026']);
    assert.deepEqual(hrefs(page, '#writing li a'), ['/writing/test-post-a/', '/writing/test-post-b/', '/writing/测试文章-c/']);
  });

  test('the filters are the categories in use', () => {
    assert.deepEqual(texts(page, '#writing button'), ['All', 'Research', 'Essays']);
  });

  test('a post shows everything that was written in its file', () => {
    assert.deepEqual(texts(postA, 'h1'), ['Test post A']);
    assert.deepEqual(texts(postA, 'article time'), ['Dec 2026']);
    assert.match(postA.text, /One, Two/);
    assert.match(postA.text, /1 min read/);
    assert.match(postA.text, /This is the summary of test post A\./);
    assert.match(postA.text, /This is a quote\./);
    assert.match(postA.text, /The caption of the test picture/);
    assert.ok(postA.querySelector('article img[alt="A line that goes up"]'));
  });

  test('bold and slanted words have their own letters', () => {
    const css = postA.querySelectorAll('style').map((style) => style.text).join('');
    const letters = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(([, face]) => face!).filter((face) => /Aileron.*\.woff2/s.test(face));
    for (const weight of ['400', '600']) {
      for (const style of ['normal', 'italic']) {
        const found = letters.some((face) => face.includes(`font-weight:${weight}`) && face.includes(`font-style:${style}`));
        assert.ok(found, `There are no ${style} letters with the weight ${weight}.`);
      }
    }
    assert.equal(page.querySelectorAll('link[rel="preload"][as="font"]').length, 2, 'The home page needs only two fonts at once.');
  });

  test('Chinese text is marked as Chinese', () => {
    const languages = (page: HTMLElement, selector: string) =>
      page.querySelectorAll(selector).map((element) => element.getAttribute('lang') ?? 'as the page');
    const postC = site.page('writing/测试文章-c/index.html');
    assert.deepEqual(languages(postC, 'h1, .summary, .prose'), ['zh', 'zh', 'zh']);
    assert.deepEqual(languages(postA, 'h1, .summary, .prose'), ['as the page', 'as the page', 'as the page']);
    assert.deepEqual(languages(page, '#writing h3'), ['as the page', 'as the page', 'zh']);
    assert.deepEqual(languages(page, '#writing h3 + p'), ['as the page', 'as the page', 'zh']);
    assert.deepEqual(languages(site.page('writing/test-post-b/index.html'), '.next-title'), ['zh']);
  });

  test('a post has its own preview for links', () => {
    const content = (name: string) => postA.querySelector(`meta[property="${name}"]`)?.getAttribute('content');
    assert.deepEqual(texts(postA, 'title'), ['Test post A · Wei Wu']);
    assert.equal(content('og:title'), 'Test post A · Wei Wu');
    assert.equal(content('og:description'), 'This is the summary of test post A.');
    assert.equal(content('og:type'), 'article');
  });

  test('every page has its own title and description', () => {
    const pages = site.files.filter((file) => file.endsWith('.html')).map((file) => site.page(file));
    const titles = pages.map((page) => page.querySelector('title')?.text);
    const descriptions = pages.map((page) => page.querySelector('meta[name="description"]')?.getAttribute('content'));
    assert.equal(new Set(titles).size, 5, titles.join(' | '));
    assert.equal(new Set(descriptions).size, 5, descriptions.join(' | '));
  });

  test('a post leads back to the list, and on to the next post', () => {
    const links = (file: string) => hrefs(site.page(file), 'article a').filter((href) => /^\/(#|writing)/.test(href!));
    assert.equal(links('writing/test-post-a/index.html')[0], '/#writing');
    assert.equal(links('writing/test-post-a/index.html').at(-1), '/writing/test-post-b/');
    assert.equal(links('writing/test-post-b/index.html').at(-1), '/writing/测试文章-c/');
    assert.equal(links('writing/测试文章-c/index.html').at(-1), '/writing/test-post-a/');
  });

  test('the feed lists every post with its full address', () => {
    const feed = site.read('rss.xml');
    assert.deepEqual(
      [...feed.matchAll(/<item>.*?<link>(.*?)<\/link>/gs)].map(([, link]) => decodeURI(link!)),
      ['test-post-a', 'test-post-b', '测试文章-c'].map((slug) => `https://solariwu.github.io/writing/${slug}/`),
    );
    for (const file of ['index.html', '404.html', 'writing/test-post-a/index.html']) {
      assert.deepEqual(hrefs(site.page(file), 'link[rel="alternate"]'), ['/rss.xml'], `${file} does not name the feed`);
    }
  });
});

describe('a site with one post', () => {
  const site = buildSite('one', 'tests/posts/one');

  test('every page follows the rules', () => checkEveryPage(site));

  test('there is nothing to filter, and no next post', () => {
    assert.deepEqual(texts(site.page('index.html'), '#writing h3'), ['The only test post']);
    assert.deepEqual(texts(site.page('index.html'), '#writing button'), []);
    assert.doesNotMatch(site.page('writing/only-post/index.html').text, /Next/);
  });
});

test('a mistake in a post stops the build and names the file', () => {
  assert.throws(() => buildSite('broken', 'tests/posts/broken'), /no-summary/);
});

describe('the real site', () => {
  const site = buildSite('real');

  test('every page follows the rules', () => checkEveryPage(site));

  test('it has exactly the posts in src/content/writing', () => {
    const files = readdirSync('src/content/writing', { recursive: true, encoding: 'utf8' }).filter((file) => /\.(md|mdx|markdown)$/i.test(file));
    const pages = site.files.filter((file) => /^writing\/.+\.html$/.test(file));
    assert.equal(pages.length, files.length, `files: ${files.join(', ')}; pages: ${pages.join(', ')}`);
  });
});
