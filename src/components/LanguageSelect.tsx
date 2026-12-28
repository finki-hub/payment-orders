import * as Menu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useRef } from 'react';

import { isLanguage, type Language, languageNames, t } from '@/lib/i18n';

type LanguageSelectProps = {
  language: Language;
  onChange: (language: Language) => void;
};

const LANGUAGES = Object.keys(languageNames).filter(isLanguage);

const focusSelected = (item: HTMLDivElement | null) => {
  item?.focus({ preventScroll: true });
};

// A non-modal radio menu keeps the FINKI Hub picker compatible with the
// site's style-src 'self' policy. It doesn't inject scroll-lock styles.
export const LanguageSelect = ({ language, onChange }: LanguageSelectProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pointerSelectionRef = useRef(false);

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={`${language.toUpperCase()} ${t.header.language}`}
        className="inline-flex h-10 cursor-pointer items-center justify-between gap-1.5 language-picker rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-sm font-medium shadow-sm ring-offset-background backdrop-blur-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=open]:bg-muted [&>svg:last-child]:transition-transform [&[data-state=open]>svg:last-child]:rotate-180"
        ref={triggerRef}
      >
        <Globe
          aria-hidden="true"
          className="size-4"
        />
        <span title={languageNames[language]}>{language.toUpperCase()}</span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 opacity-50"
        />
      </Menu.Trigger>
      <Menu.Content
        align="end"
        className="z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-52 origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto language-picker rounded-lg border border-border/60 bg-popover/95 p-1 text-popover-foreground shadow-lg backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        onCloseAutoFocus={(event) => {
          // Keep keyboard focus visible, but don't draw a ring after a click.
          if (!pointerSelectionRef.current) return;
          pointerSelectionRef.current = false;
          event.preventDefault();
          triggerRef.current?.focus({
            focusVisible: false,
            preventScroll: true,
          });
        }}
        onInteractOutside={() => {
          pointerSelectionRef.current = false;
        }}
        onKeyDown={() => {
          pointerSelectionRef.current = false;
        }}
        sideOffset={10}
      >
        <Menu.Label className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
          {t.header.language}
        </Menu.Label>
        <Menu.RadioGroup
          onValueChange={(code) => {
            if (isLanguage(code)) onChange(code);
          }}
          value={language}
        >
          {LANGUAGES.map((code) => (
            <Menu.RadioItem
              className="group relative flex min-h-10 cursor-default items-center gap-3 rounded-lg py-1.5 pr-8 pl-2 text-sm select-none focus:bg-muted focus:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              key={code}
              onPointerDown={() => {
                pointerSelectionRef.current = true;
              }}
              ref={language === code ? focusSelected : undefined}
              textValue={languageNames[code]}
              value={code}
            >
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-8 items-center justify-center rounded-md border border-border bg-muted/60 text-[0.6875rem] font-semibold tracking-wide text-muted-foreground transition-colors group-data-[state=checked]:border-primary/30 group-data-[state=checked]:bg-primary/10 group-data-[state=checked]:text-[color:var(--language-code,hsl(var(--primary)))]"
              >
                {code.toUpperCase()}
              </span>
              <span
                className="group-data-[state=checked]:font-medium"
                lang={code}
              >
                {languageNames[code]}
              </span>
              <Menu.ItemIndicator className="absolute right-2 flex size-3.5 items-center justify-center text-primary [&>svg]:shrink-0">
                <Check
                  aria-hidden="true"
                  className="size-4"
                />
              </Menu.ItemIndicator>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Content>
    </Menu.Root>
  );
};
