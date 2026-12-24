# solariwu.github.io

The homepage of Wei Wu: https://solariwu.github.io

It is built with [Astro](https://astro.build). Every push to `main` checks the site and then puts it online. If a check fails, the site stays as it was, and the **Actions** page on GitHub shows what went wrong.

## See the site on your computer

You need [Node.js](https://nodejs.org) 24.

```sh
npm install
npm run dev
```

Open http://localhost:4321. The page changes when you save a file. To stop, press Ctrl+C.

## Write a post

1. Make a new file in `src/content/writing`, for example `my-first-post.md`. The name of the file becomes the address: `/writing/my-first-post/`.
2. Copy this into the file, and change the words:

````md
---
title: My first post
date: 2026-12-31
category: Essays
tags: [Agents, Testing]
summary: One or two sentences about the post.
---

Write your text here. This is a [link](https://example.com), and these are **bold words**.

## A heading

- a point
- another point

> A quote

```python
print("some code")
```
````

- The category is `Research`, `Essays` or `Court`.
- You can leave out the tags.
- If a title or a summary has a colon, put it in quotes: `title: "Agents: a story"`
- Start headings with `##`. The title is already the main heading.

With the first post, the site also gets a Writing part, a Writing link in the menu, and a feed at `/rss.xml`.

### Pictures

Put the picture file next to the post.

To show a picture in the list and at the top of the post, add these lines under the summary:

```yaml
picture:
  file: ./chart.png
  caption: The words under the picture
  description: What the picture shows, for people who cannot see it
```

To show a picture inside the text:

```md
![What the picture shows](./chart.png)
*The words under the picture*
```

## Keep a draft private

Everyone can read this repository, and its old versions too. So write drafts in a folder named `drafts`. Git ignores that folder.

- Drafts show in the preview on your computer (`npm run dev`), but never online.
- GitHub has no copy of them. Keep your own backup.
- To publish a draft, move the file and its pictures to `src/content/writing`.

## Publish

```sh
npm test
git add -A
git commit -m "Add a post"
git push
```

## Change something else

| What | Where |
| --- | --- |
| Links, email address, title and description of the site | `src/site.ts` |
| Text at the top | `src/components/Top.astro` |
| Projects | `src/components/Projects.astro` |
| Contact text | `src/components/Contact.astro` |
| Colors and text sizes | `src/styles/global.css` |
| Picture for link previews, 1200 × 630 | `public/preview.png` |

Files in `public` are online for everyone. Before you add a PDF there, take out your home address and phone number.
