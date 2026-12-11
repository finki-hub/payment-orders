import { Pp50Notice } from '@/components/Pp50Notice';
import { t } from '@/lib/i18n';

// The page's title and one line on what it is for, as on the other FINKI Hub
// sites, then the notice about the old ПП50 form.
export const PageIntro = () => (
  <div className="grid gap-3">
    <div className="min-w-0 space-y-1">
      <h2 className="text-2xl leading-8 font-semibold tracking-[-0.015em]">
        {t.app.title}
      </h2>
      <p className="max-w-prose text-sm text-muted-foreground">
        {t.app.intro}
        {t.app.formLanguageNote ? ` ${t.app.formLanguageNote}` : null}
      </p>
    </div>
    <Pp50Notice />
  </div>
);
