import { HubFooter } from '@/components/HubFooter';
import { DISCORD_URL, GITHUB_URL, HUB_URL } from '@/lib/constants';
import { t } from '@/lib/i18n';

// Keep the homepage order, omitting this site.
const platforms = [
  { href: 'https://courses.finki-hub.com', id: 'courses' },
  { href: 'https://theses.finki-hub.com', id: 'theses' },
  { href: 'https://recordings.finki-hub.com', id: 'recordings' },
  { href: 'https://timetables.finki-hub.com', id: 'timetables' },
  { href: 'https://learnify.mk', id: 'learnify' },
  { href: 'https://shell.finki-hub.com', id: 'shell' },
  { href: 'https://chat.finki-hub.com', id: 'chat' },
] as const;

export const Footer = () => (
  <HubFooter
    disclaimer={t.footer.disclaimer}
    discordUrl={DISCORD_URL}
    githubUrl={GITHUB_URL}
    homeLabel={t.header.home}
    homeUrl={HUB_URL}
    madeWith={t.footer.madeWith}
    platforms={{
      label: t.footer.otherPlatforms,
      links: platforms.map(({ href, id }) => ({
        href,
        label: t.footer.platforms[id],
      })),
    }}
  />
);
