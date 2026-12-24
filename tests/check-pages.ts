// Rules that every page of the site must follow.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { HTMLElement } from 'node-html-parser';
import config from '../astro.config.mjs';
import type { Site } from './build.ts';

const home = new URL(config.site!);

export function checkEveryPage(site: Site): void {
  const pages = site.files.filter((file) => file.endsWith('.html'));
  assert.ok(pages.includes('index.html'), 'The site has no home page.');

  for (const file of pages) {
    const page = site.page(file);
    checkHead(site, file, page);
    checkLinks(site, file, page);
    for (const address of loadedAddresses(page)) checkLoaded(site, file, address);
    for (const style of page.querySelectorAll('style')) checkSmallScreens(file, style.text);

    assert.equal(
      page.querySelectorAll('h1').length,
      1,
      `${file} must have one main heading. The title of a post is its main heading, so in the text start headings with ##, not with #.`,
    );
    for (const picture of page.querySelectorAll('img')) {
      assert.ok(picture.hasAttribute('alt'), `${file} has a picture without a text description: ${picture.outerHTML}`);
    }
  }

  for (const file of site.files.filter((file) => file.endsWith('.css'))) {
    for (const address of addressesInCss(site.read(file))) checkLoaded(site, file, address);
    checkSmallScreens(file, site.read(file));
  }
}

/** Older iPhones skip rules such as "@media (width <= 720px)", and then show the page for big screens. */
function checkSmallScreens(file: string, css: string): void {
  assert.doesNotMatch(css, /@media[^{]*[<>]/, `${file} has a rule for small screens that older phones do not understand.`);
}

/** 'writing/a/index.html' is shown at https://.../writing/a/ */
function addressOf(file: string): URL {
  return new URL(encodeURI(file.replace(/index\.html$/, '')), home);
}

function checkHead(site: Site, file: string, page: HTMLElement): void {
  const content = (name: string) => page.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content');
  const canonical = page.querySelector('link[rel="canonical"]')?.getAttribute('href');

  assert.equal(page.querySelector('html')?.getAttribute('lang'), 'en', `${file} does not say its language.`);
  assert.ok(page.querySelector('title')?.text.trim(), `${file} has no title.`);
  assert.ok(content('description'), `${file} has no description.`);

  if (file === '404.html') {
    assert.equal(canonical, undefined, 'The "not found" page is not a page of its own.');
    assert.equal(content('robots'), 'noindex', 'Search engines must not list the "not found" page.');
  } else {
    assert.equal(canonical, addressOf(file).href, `${file} has a wrong address in its head.`);
    assert.equal(content('og:url'), addressOf(file).href, `${file} has a wrong address in its link preview.`);
  }

  for (const name of ['og:type', 'og:title', 'og:description', 'og:image:alt']) {
    assert.ok(content(name), `${file} has no ${name}, so its link preview is not complete.`);
  }
  assert.equal(content('twitter:card'), 'summary_large_image', `${file} has no large link preview.`);

  const picture = new URL(content('og:image') ?? '');
  assert.equal(picture.origin, home.origin, `${file} has a preview picture from another website.`);
  const png = readFileSync(join(site.dir, picture.pathname));
  assert.equal(png.toString('latin1', 1, 4), 'PNG', 'The preview picture is not a PNG file.');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], 'The preview picture must be 1200 × 630.');
}

function checkLinks(site: Site, file: string, page: HTMLElement): void {
  for (const link of page.querySelectorAll('a[href], link[rel="alternate"]')) {
    const href = link.getAttribute('href')!;
    if (link.getAttribute('target') === '_blank') {
      assert.match(link.getAttribute('rel') ?? '', /noreferrer/, `${file}: the link to ${href} needs rel="noreferrer".`);
    }

    // Links to other pages of this site start with "/". A full address can lead to another website of the
    // same account, such as https://solariwu.github.io/some-project/, so it is not checked here.
    const target = new URL(href, addressOf(file));
    if (target.origin !== home.origin || /^https?:/i.test(href)) continue;

    const path = decodeURI(target.pathname).slice(1);
    const targetFile = target.pathname.endsWith('/') ? `${path}index.html` : path;
    const samePage = href.startsWith('#');
    assert.ok(samePage || site.has(targetFile), `${file} links to ${href}, but that page does not exist.`);
    if (target.hash) {
      const id = decodeURIComponent(target.hash.slice(1));
      const targetPage = samePage ? page : site.page(targetFile);
      assert.ok(targetPage.querySelector(`[id="${id}"]`), `${file} links to ${href}, but nothing there is named "${id}".`);
    }
  }
}

/** Everything the browser fetches by itself when it opens the page. */
function loadedAddresses(page: HTMLElement): string[] {
  const all = (selector: string, attribute: string) =>
    page.querySelectorAll(selector).map((element) => element.getAttribute(attribute)!);

  return [
    ...all('[src]', 'src'),
    ...all('[srcset]', 'srcset').flatMap((set) => set.split(',').map((part) => part.trim().split(/\s+/)[0]!)),
    ...page
      .querySelectorAll('link[href]')
      .filter((link) => !['canonical', 'alternate'].includes(link.getAttribute('rel') ?? ''))
      .map((link) => link.getAttribute('href')!),
    ...page.querySelectorAll('style').flatMap((style) => addressesInCss(style.text)),
    ...all('[style]', 'style').flatMap(addressesInCss),
  ];
}

function addressesInCss(css: string): string[] {
  return [...css.matchAll(/url\(\s*['"]?([^'")]+)|@import\s+['"]([^'"]+)/g)].map((match) => (match[1] ?? match[2])!);
}

function checkLoaded(site: Site, file: string, address: string): void {
  if (/^(data:|#)/.test(address)) return;
  assert.match(
    address,
    /^\/(?!\/)/,
    `${file} loads ${address}, which is not part of this site. For a picture in a post, save the file next to the post and write ![description](./file-name.png).`,
  );
  const path = decodeURI(address.slice(1)).split(/[?#]/)[0]!;
  assert.ok(site.has(path), `${file} needs ${address}, but that file does not exist.`);
}
