import { HubFooter } from '@/components/HubFooter';
import { DISCORD_URL, GITHUB_URL, HUB_URL } from '@/lib/constants';
import { t } from '@/lib/i18n';

export const Footer = () => (
  <HubFooter
    disclaimer={t.footer.disclaimer}
    discordUrl={DISCORD_URL}
    githubUrl={GITHUB_URL}
    homeLabel={t.header.home}
    homeUrl={HUB_URL}
    madeWith={t.footer.madeWith}
  />
);
