/**
 * Copy for /about and /privacy. Both themes and the Markdown versions served to
 * agents (see `markdown.ts`) render from here. Edit the copy here, not in the
 * components.
 */
import { CONTACT } from './home';
import { SYMBOLD } from './services';

export interface InfoSection {
  heading: string;
  paragraphs: string[];
  links?: Array<{ label: string; href: string }>;
}

export interface InfoPage {
  /** Route segment; the geek theme also uses it as the "file name". */
  id: 'about' | 'privacy';
  title: string;
  description: string;
  kicker: string;
  h1: string;
  intro: string;
  sections: InfoSection[];
}

export const ABOUT: InfoPage = {
  id: 'about',
  title: 'About Vasile Pop · Freelance Developer & SDET, Cluj-Napoca',
  description:
    'Who is behind vicusbass.com: Vasile Pop, freelance software developer and senior SDET in Cluj-Napoca, Romania. 21+ years in software, working remotely.',
  kicker: 'About',
  h1: 'About me',
  intro:
    "I'm Vasile Pop, a freelance software developer and senior SDET in Cluj-Napoca, Romania. Online I go by vicusbass. I work remotely, in English or Romanian.",
  sections: [
    {
      heading: 'Where I come from',
      paragraphs: [
        'My first job was in customer care at Orange Romania, in 2002. In 2005 I moved into software testing and stayed: Endava, Tora Trading, Ullink, Intel, SmartUp, ComplyAdvantage, Hopin, LeadIQ and Zartis. Since September 2024 I have been a QA consultant at Distribusion, a B2B transportation platform.',
      ],
      links: [
        { label: 'Full work history', href: '/cv' },
        { label: 'LinkedIn', href: CONTACT.linkedin.href },
      ],
    },
    {
      heading: 'What I do now',
      paragraphs: [
        'Testing is still my main trade: strategy, QA audits, automation in Python and TypeScript, load tests with k6. I also build websites, web and mobile apps, AI agents, integrations and custom CRM/ERP systems, and I test those the same way.',
        'When a project needs branding or visual design, I work with Symbold, a studio here in Cluj. They make it look right, I make it work.',
      ],
      links: [
        { label: 'Services', href: '/services' },
        { label: 'Projects', href: '/projects' },
        { label: 'Symbold', href: SYMBOLD.url },
      ],
    },
    {
      heading: 'How working with me goes',
      paragraphs: [
        'We start with a short call: you explain the problem, I ask the awkward questions. Then you get a written plan with the cost, small releases you can click through every week or two, and a handover with docs and access. I stay around for fixes.',
        'You deal with me directly, from the first call to the last fix.',
      ],
      links: [{ label: 'Get in touch', href: '/contact' }],
    },
    {
      heading: 'Off the clock',
      paragraphs: [
        'I play bass, which explains the domain name. I also built an encyclopedia of whales with my son.',
      ],
    },
  ],
};

export const PRIVACY: InfoPage = {
  id: 'privacy',
  title: 'Privacy · vicusbass.com (Vasile Pop)',
  description:
    'What vicusbass.com does with your data: contact form messages go to my inbox, one cookie remembers your theme, and there are no analytics or ads.',
  kicker: 'Privacy',
  h1: 'Privacy',
  intro:
    'Short version: no analytics, no ads, no tracking. I only get your details if you send them to me.',
  sections: [
    {
      heading: 'Who runs this site',
      paragraphs: [
        `Vasile Pop, in Cluj-Napoca, Romania. For anything about your data, write to ${CONTACT.email}.`,
      ],
    },
    {
      heading: 'When you write to me',
      paragraphs: [
        'The contact form sends me your name, your email address, the subject and your message. I use them to answer you and to work with you if we go ahead.',
        'The message is delivered by Resend, an email service, and lands in my Gmail inbox, so both companies process it. This site has no database and keeps no copy of its own.',
      ],
    },
    {
      heading: 'Cookies and browser storage',
      paragraphs: [
        'There is one, called vp-theme. It remembers whether you picked the geek or the refined view, and it lasts a year. Your browser also keeps the same choice in local storage. Neither is set until you choose a view.',
        'The geek view also leaves a flag in session storage, so the boot screen plays only once. It goes away when you close the tab. None of this identifies you.',
      ],
    },
    {
      heading: 'Hosting',
      paragraphs: [
        'The site runs on Vercel. Like any web host, it processes your IP address and browser details to deliver pages and keep the service secure. Fonts are served from this site, not from Google.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        'Under the GDPR you can ask me what I hold about you, and have it corrected or deleted. An email is enough. If my answer does not satisfy you, you can complain to ANSPDCP, the Romanian data protection authority.',
      ],
      links: [{ label: 'ANSPDCP', href: 'https://www.dataprotection.ro' }],
    },
    {
      heading: 'Changes',
      paragraphs: [
        'Last updated in December 2026. If the site starts doing something new with data, this page will say so.',
      ],
    },
  ],
};
