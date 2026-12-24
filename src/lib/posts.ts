// The rules for posts: addresses, order, dates and reading time.

export const categories = ['Research', 'Essays', 'Court'] as const;

export type Category = (typeof categories)[number];

/** The file "My first post.md" gets the address /writing/my-first-post/ */
export function slugFromFile(path: string): string {
  return path
    .split('/')
    .at(-1)!
    .replace(/\.md$/, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

export function newestFirst<T extends { id: string; data: { date: Date } }>(posts: T[]): T[] {
  return posts.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime() || (a.id < b.id ? -1 : 1));
}

/** The next older post. After the oldest post comes the newest. */
export function nextPost<T extends { id: string }>(newestFirst: T[], id: string): T | undefined {
  if (newestFirst.length < 2) return undefined;
  const position = newestFirst.findIndex((post) => post.id === id);
  return newestFirst[(position + 1) % newestFirst.length];
}

export function categoriesInUse(posts: { data: { category: Category } }[]): Category[] {
  return categories.filter((category) => posts.some((post) => post.data.category === category));
}

// Dates in posts have no time, so they are read as midnight in UTC. Showing them in another time
// zone could move the first day of a month into the month before.
const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Such as "Dec 2026" */
export function monthYear(date: Date): string {
  return month.format(date);
}

/**
 * The pages are in English, and Chinese text in them gets this mark. Then screen readers use a Chinese
 * voice, and browsers do not choose the Japanese form of a letter.
 */
export function languageOf(text: string): 'zh' | undefined {
  const withoutCode = text.replace(/^```.*?^```/gms, '');
  const count = (letters: RegExp) => withoutCode.match(letters)?.length ?? 0;
  return count(/\p{Script=Han}/gu) > count(/\p{Script=Latin}+/gu) ? 'zh' : undefined;
}

// This also finds the words in languages without spaces, such as Chinese.
const words = new Intl.Segmenter('en', { granularity: 'word' });

export function readingMinutes(text: string): number {
  const count = [...words.segment(text)].filter((part) => part.isWordLike).length;
  return Math.max(1, Math.round(count / 220));
}
