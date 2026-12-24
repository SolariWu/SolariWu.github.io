// Builds the site into a folder of its own, so that tests can read the finished pages.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

export type Site = {
  dir: string;
  /** Every file of the site, such as 'index.html'. */
  files: string[];
  has(file: string): boolean;
  read(file: string): string;
  page(file: string): HTMLElement;
};

/** Leave out `postsDir` to build with the real posts. */
export function buildSite(name: string, postsDir?: string): Site {
  const dir = join('.test-dist', name);
  rmSync(dir, { recursive: true, force: true });

  const build = spawnSync(join('node_modules', '.bin', 'astro'), ['build', '--outDir', dir], {
    encoding: 'utf8',
    env: { ...process.env, POSTS_DIR: postsDir },
  });
  if (build.status !== 0) {
    throw new Error(`Building the site "${name}" failed.\n${build.stdout}\n${build.stderr}`);
  }

  const read = (file: string) => readFileSync(join(dir, file), 'utf8');
  return {
    dir,
    files: readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((file) => statSync(join(dir, file)).isFile()),
    has: (file) => existsSync(join(dir, file)) && statSync(join(dir, file)).isFile(),
    read,
    page: (file) => parse(read(file)),
  };
}
