import type { APIRoute } from 'astro';
import { isPlaceholder, site } from '../data/site';

// A Markdown version of the page for AI agents (https://llmstxt.org).
// Placeholders are left out so an agent never quotes them as facts.
export const GET: APIRoute = ({ site: origin }) => {
  const url = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/`, origin).href;
  const real = (lines: string[]) => lines.filter((line) => !isPlaceholder(line));
  const section = (title: string, lines: string[]) => (lines.length ? [`## ${title}`, lines.join('\n')] : []);

  const links = site.links
    .filter((link) => link.href)
    .map((link) => `- [${link.label}](${link.href})`);

  const body = [
    `# ${site.first} ${site.last}`,
    `> ${site.description}`,
    ...real([site.intro]),
    ...section('About', real(site.about)),
    ...section('Now', real(site.now).map((line) => `- ${line}`)),
    ...section('Links', [`- [Website](${url})`, ...links]),
  ].join('\n\n');

  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
