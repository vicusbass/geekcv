/**
 * Markdown versions of pages, served to agents that ask for `text/markdown`
 * (see `src/middleware.ts`). Built from the same copy modules as the HTML, so
 * the two can't drift apart.
 */
import { CONTACT, HOME } from './home';
import { ABOUT, type InfoPage, PRIVACY } from './info-pages';
import { SERVICES_COPY } from './services';

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const doc = (...blocks: string[]) => `${blocks.join('\n\n')}\n`;

function home(site: string): string {
  const { services, path } = SERVICES_COPY.en;
  return doc(
    `# ${HOME.name}: ${HOME.positioning.toLowerCase()}`,
    `> ${HOME.lead}`,
    `${HOME.location}. ${HOME.availability}`,
    '## Services',
    list(services.map((s) => `[${s.heading}](${site}${path}#${s.id}): ${s.summary}`)),
    '## How it works',
    HOME.process.map((p, i) => `${i + 1}. **${p.title}**: ${p.body}`).join('\n'),
    '## Worked with',
    `${HOME.clients.join(', ')}.`,
    '## Pages',
    list([
      `[About](${site}/about)`,
      `[Projects](${site}/projects)`,
      `[CV](${site}/cv)`,
      `[Writing](${site}/blog)`,
      `[Servicii (Romanian)](${site}/ro/servicii)`,
      `[Privacy](${site}/privacy)`,
      `[llms.txt](${site}/llms.txt): when to use this site, for agents`,
    ]),
    '## Contact',
    list([
      `Email: [${CONTACT.email}](mailto:${CONTACT.email})`,
      `[Contact form](${site}/contact)`,
      `[LinkedIn](${CONTACT.linkedin.href})`,
      `[GitHub](${CONTACT.github.href})`,
    ]),
  );
}

function infoPage(site: string, page: InfoPage): string {
  return doc(
    `# ${page.h1}`,
    page.intro,
    ...page.sections.flatMap((s) => [
      `## ${s.heading}`,
      ...s.paragraphs,
      ...(s.links ? [list(s.links.map((l) => `[${l.label}](${new URL(l.href, site).href})`))] : []),
    ]),
  );
}

/** Pages with a Markdown version, by slashless path. */
export const MARKDOWN_PAGES: Record<string, (site: string) => string> = {
  '/': home,
  '/about': (site) => infoPage(site, ABOUT),
  '/privacy': (site) => infoPage(site, PRIVACY),
};

export function notFoundMarkdown(site: string): string {
  return doc(
    '# 404: page not found',
    'The page you requested does not exist on this site. These list what does:',
    list([
      `[llms.txt](${site}/llms.txt): overview of the site, for agents`,
      `[Sitemap](${site}/sitemap-index.xml): every page`,
      `[Home](${site}/)`,
    ]),
  );
}
