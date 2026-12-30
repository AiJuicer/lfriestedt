// Every word on the page lives here.
// Anything in [brackets] is a placeholder: muted on the page, left out of llms.txt.

export const site = {
  first: 'Luke',
  last: 'Friestedt',
  description: 'The personal site of Luke Friestedt.',
  intro: '[One line about what Luke does goes here.]',
  about: [
    '[Two or three sentences about Luke: location, work, interests.]',
  ],
  now: [
    'Trying out a website on GitHub Pages.',
    '[Something Luke is working on.]',
    '[Something Luke is learning, reading or building.]',
  ],
  // Leave href out and the entry shows as plain text.
  // profile: true marks a page that is Luke, such as a social account.
  links: [
    { label: 'GitHub', href: 'https://github.com/AiJuicer', profile: true },
    { label: 'Page source', href: 'https://github.com/AiJuicer/lfriestedt' },
    { label: '[Email or LinkedIn]' },
  ] as { label: string; href?: string; profile?: boolean }[],
};

export const isPlaceholder = (text: string) => text.startsWith('[');
