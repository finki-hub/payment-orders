import { HeartIcon } from 'lucide-react';
import { siDiscord, siGithub } from 'simple-icons';

type HubFooterProps = {
  disclaimer: string;
  discordUrl: string;
  githubUrl: string;
  homeLabel: string;
  homeUrl: string;
  madeWith: string;
  note?: string;
};

const MadeWith = ({ text }: { text: string }) => {
  const heart = '❤️';
  const [before, after] = text.split(heart);

  return (
    <p className="mt-2 border-t pt-5 text-center text-balance">
      {before}
      {after === undefined ? null : (
        <span className="mx-0.5 inline-flex align-middle">
          <HeartIcon
            aria-hidden="true"
            className="size-3.5 fill-current text-destructive"
          />
          <span className="sr-only">{heart}</span>
        </span>
      )}
      {after}
    </p>
  );
};

export const HubFooter = ({
  disclaimer,
  discordUrl,
  githubUrl,
  homeLabel,
  homeUrl,
  madeWith,
  note,
}: HubFooterProps) => (
  <footer className="mt-8 border-t bg-card print:hidden">
    <div className="container mx-auto grid gap-3 py-5 text-sm text-muted-foreground">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-medium text-foreground">
        <a
          className="-ms-1 inline-flex items-center gap-1.5 rounded-sm py-1 text-base font-bold tracking-tight hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href={homeUrl}
        >
          <img
            alt=""
            className="size-8 object-contain"
            height={32}
            src="/logo.png"
            width={32}
          />
          {homeLabel}
        </a>
        <div className="flex items-center gap-2">
          {[
            { href: githubUrl, icon: siGithub },
            { href: discordUrl, icon: siDiscord },
          ].map(({ href, icon }) => (
            <a
              aria-label={icon.title}
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={href}
              key={href}
              rel="noopener noreferrer"
              target="_blank"
            >
              <svg
                aria-hidden="true"
                className="size-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d={icon.path} />
              </svg>
            </a>
          ))}
        </div>
      </div>
      <div className="grid gap-1 text-pretty">
        <p>{disclaimer}</p>
        {note ? <p>{note}</p> : null}
      </div>
      <MadeWith text={madeWith} />
    </div>
  </footer>
);
