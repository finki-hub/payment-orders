import {
  type ComponentProps,
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { Input } from '@/components/ui/field';
import { t } from '@/lib/i18n';
import {
  filterPurposeCodes,
  type PurposeCode,
  purposeCodeName,
} from '@/lib/purpose-codes';
import { cn } from '@/lib/utils';

type PurposeCodeComboboxProps = Omit<
  ComponentProps<'input'>,
  'onChange' | 'value'
> & {
  onValueChange: (value: string) => void;
  value: string;
};

// WAI-ARIA combobox with a list of suggestions. Any valid code can still be
// typed, because the curated list is shorter than the official one.
export const PurposeCodeCombobox = ({
  className,
  onValueChange,
  value,
  ...inputProps
}: PurposeCodeComboboxProps) => {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = useMemo(() => filterPurposeCodes(value), [value]);
  const expanded = open && matches.length > 0;
  const optionId = (index: number) => `${listId}-option-${String(index)}`;

  useEffect(() => {
    if (expanded && active >= 0) {
      document
        .querySelector(`#${CSS.escape(optionId(active))}`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  });

  const choose = (code: PurposeCode) => {
    onValueChange(code.code);
    setOpen(false);
    setActive(-1);
  };

  const move = (step: number) => {
    setOpen(true);
    setActive((current) =>
      matches.length === 0
        ? -1
        : (current + step + matches.length) % matches.length,
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const handlers: Partial<Record<string, () => void>> = {
      ArrowDown: () => {
        move(1);
      },
      ArrowUp: () => {
        move(-1);
      },
      Enter: () => {
        const code = matches[active];

        if (expanded && code) choose(code);
      },
      Escape: () => {
        setOpen(false);
        setActive(-1);
      },
    };
    const handler = handlers[event.key];

    if (!(handler && (event.key !== 'Enter' || (expanded && active >= 0)))) {
      return;
    }

    event.preventDefault();
    handler();
  };

  return (
    <div className="relative">
      <Input
        {...inputProps}
        aria-activedescendant={
          expanded && active >= 0 ? optionId(active) : undefined
        }
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={expanded}
        autoCapitalize="characters"
        className={cn('font-mono uppercase', className)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
        }}
        onChange={(event) => {
          onValueChange(event.target.value.toUpperCase());
          setOpen(true);
          setActive(-1);
        }}
        onClick={() => {
          setOpen((current) => !current);
        }}
        onKeyDown={onKeyDown}
        role="combobox"
        value={value}
      />
      <ul
        aria-label={t.editor.purposeCodeSuggestions}
        className={cn(
          'absolute left-0 top-full z-20 mt-1 max-h-64 w-72 max-w-[calc(100vw-3rem)] overflow-auto rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md',
          !expanded && 'hidden',
        )}
        id={listId}
        role="listbox"
      >
        {matches.map((code, index) => (
          <li
            aria-selected={index === active}
            className={cn(
              'flex cursor-pointer gap-2 rounded px-2 py-1.5',
              index === active
                ? 'bg-accent text-accent-foreground'
                : 'hover:bg-muted',
            )}
            id={optionId(index)}
            key={code.code}
            onClick={() => {
              choose(code);
            }}
            onMouseDown={(event) => {
              // Keeps focus in the input, so blur does not close the list first.
              event.preventDefault();
            }}
            role="option"
          >
            <span className="font-mono font-semibold">{code.code}</span>
            <span className="min-w-0 truncate">{purposeCodeName(code)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
