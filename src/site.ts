// Things you may want to change later: the name, the links and the menu.

export const site = {
  name: 'Wei Wu',
  // The title and description show in search results and link previews.
  title: 'Wei Wu · AI researcher',
  description: 'Wei Wu builds AI agents and works on how to know when they fail.',
};

export type Links = { resume?: string; github: string; linkedin: string; x?: string; email?: string };

// A link shows on the site only if it has a value here.
export const links: Links = {
  // resume: '/resume.pdf', // put the file in the folder "public" first
  github: 'https://github.com/SolariWu',
  linkedin: 'https://www.linkedin.com/in/wuweiwilliam',
  // x: 'https://x.com/your-name',
  email: 'wuwei345@gmail.com',
};

export type LinkItem = { label: string; href: string; newTab: boolean };

const item = (label: string, href?: string): LinkItem[] =>
  href ? [{ label, href, newTab: !href.startsWith('mailto:') }] : [];

/** The links under the headline. */
export function topLinks({ resume, github, linkedin, x, email }: Links): LinkItem[] {
  return [
    ...item('Resume', resume),
    ...item('GitHub', github),
    ...item('LinkedIn', linkedin),
    ...item('X', x),
    ...item('Email', email && `mailto:${email}`),
  ];
}

/** The links under the email button. */
export function contactLinks({ github, linkedin, x }: Links): LinkItem[] {
  return [...item('GitHub', github), ...item('LinkedIn', linkedin), ...item('X', x)];
}

export type MenuItem = { id: 'projects' | 'writing' | 'court' | 'contact'; label: string };

/** Writing is in the menu only when there is something to read. */
export function menu(hasPosts: boolean): MenuItem[] {
  return [
    { id: 'projects', label: 'Projects' },
    ...(hasPosts ? [{ id: 'writing', label: 'Writing' } as const] : []),
    { id: 'court', label: 'Court' },
    { id: 'contact', label: 'Contact' },
  ];
}
