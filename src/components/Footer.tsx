import {
  BookOpenIcon,
  CalendarDaysIcon,
  GraduationCapIcon,
  MessagesSquareIcon,
  TerminalIcon,
  VideoIcon,
} from 'lucide-react';

import { HubFooter } from '@/components/HubFooter';
import { DISCORD_URL, GITHUB_URL, HUB_URL } from '@/lib/constants';
import { t } from '@/lib/i18n';

// Keep the homepage order, omitting this site.
const platforms = [
  { href: 'https://courses.finki-hub.com', icon: BookOpenIcon, id: 'courses' },
  {
    href: 'https://theses.finki-hub.com',
    icon: GraduationCapIcon,
    id: 'theses',
  },
  {
    href: 'https://recordings.finki-hub.com',
    icon: VideoIcon,
    id: 'recordings',
  },
  {
    href: 'https://timetables.finki-hub.com',
    icon: CalendarDaysIcon,
    id: 'timetables',
  },
  { href: 'https://shell.finki-hub.com', icon: TerminalIcon, id: 'shell' },
  { href: 'https://chat.finki-hub.com', icon: MessagesSquareIcon, id: 'chat' },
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
      links: platforms.map(({ href, icon, id }) => ({
        href,
        icon,
        label: t.footer.platforms[id],
      })),
    }}
  />
);
