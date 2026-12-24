import assert from 'node:assert/strict';
import { test } from 'node:test';

// Five hours behind the dates in the posts. This must be set before the file with the rules is loaded.
process.env.TZ = 'America/New_York';
const { categoriesInUse, languageOf, monthYear, newestFirst, nextPost, readingMinutes, slugFromFile } = await import('../src/lib/posts.ts');

const post = (id: string, day: string) => ({ id, data: { date: new Date(day) } });

test('the month is the one written in the post, in every time zone', () => {
  assert.equal(monthYear(new Date('2026-12-01')), 'Dec 2026');
  assert.equal(monthYear(new Date('2026-12-31')), 'Dec 2026');
});

test('file names become clean addresses', () => {
  assert.equal(slugFromFile('src/content/writing/test-post.md'), 'test-post');
  assert.equal(slugFromFile('src/content/writing/Test Post C.md'), 'test-post-c');
  assert.equal(slugFromFile("What's next?.md"), 'what-s-next');
  assert.equal(slugFromFile('drafts/测试 文章.md'), '测试-文章');
  assert.equal(slugFromFile('Café.md'), 'café'); // the same letter, written in two ways
});

test('the newest post comes first, and posts of the same day keep one order', () => {
  const posts = [post('b', '2026-01-02'), post('c', '2026-03-01'), post('a', '2026-01-02')];
  assert.deepEqual(newestFirst(posts).map(({ id }) => id), ['c', 'a', 'b']);
  assert.deepEqual(newestFirst(posts.toReversed()).map(({ id }) => id), ['c', 'a', 'b']);
  assert.equal(posts[0]!.id, 'b', 'the list that was given must not change');
});

test('"Next" is the next older post, and after the oldest comes the newest', () => {
  const posts = [{ id: 'new' }, { id: 'middle' }, { id: 'old' }];
  assert.equal(nextPost(posts, 'new')?.id, 'middle');
  assert.equal(nextPost(posts, 'middle')?.id, 'old');
  assert.equal(nextPost(posts, 'old')?.id, 'new');
  assert.equal(nextPost([{ id: 'only' }], 'only'), undefined);
});

test('categories are listed once, in a fixed order, and only if they have posts', () => {
  const inCategory = (category: 'Research' | 'Essays' | 'Court') => ({ data: { category } });
  assert.deepEqual(categoriesInUse([inCategory('Court'), inCategory('Research'), inCategory('Court')]), ['Research', 'Court']);
  assert.deepEqual(categoriesInUse([]), []);
});

test('Chinese texts are recognized, also with English words or code in them', () => {
  assert.equal(languageOf('这是一段关于 agent 和 prompt 的测试文字。'), 'zh');
  assert.equal(languageOf(`这是一段测试文字。\n\n\`\`\`js\n${'const answer = 1;\n'.repeat(50)}\`\`\`\n`), 'zh');
  assert.equal(languageOf('This English text is about the word 测试.'), undefined);
  assert.equal(languageOf(''), undefined);
});

test('the reading time fits English and Chinese texts', () => {
  assert.equal(readingMinutes('word '.repeat(50)), 1); // never "0 min"
  assert.equal(readingMinutes('word '.repeat(1100)), 5);
  const chinese = readingMinutes('这是一段中性的测试文字。'.repeat(200)); // 2400 characters
  assert.ok(chinese >= 4 && chinese <= 10, `${chinese} minutes`);
});
