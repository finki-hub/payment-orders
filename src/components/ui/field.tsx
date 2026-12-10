import type { ComponentProps, ReactNode } from 'react';

import { TriangleAlertIcon } from 'lucide-react';

import { controlClass, fieldId, hintId, warningId } from '@/lib/field-ids';
import { cn } from '@/lib/utils';

type FieldProps = {
  children: ReactNode;
  className?: string;
  hint?: ReactNode;
  id: string;
  label: ReactNode;
  warnings: readonly string[];
};

// A labelled control with its hint and warnings underneath.
export const Field = ({
  children,
  className,
  hint,
  id,
  label,
  warnings,
}: FieldProps) => (
  <div className={cn('grid gap-1.5', className)}>
    <label
      className="text-sm font-medium"
      htmlFor={fieldId(id)}
    >
      {label}
    </label>
    {children}
    {hint === undefined ? null : (
      <p
        className="text-xs text-muted-foreground"
        id={hintId(id)}
      >
        {hint}
      </p>
    )}
    {warnings.length > 0 ? (
      <div
        className="grid gap-0.5"
        id={warningId(id)}
      >
        {warnings.map((warning) => (
          <p
            className="flex items-start gap-1.5 text-xs font-medium text-warning"
            key={warning}
          >
            <TriangleAlertIcon
              aria-hidden="true"
              className="mt-px size-3.5 shrink-0"
            />
            {warning}
          </p>
        ))}
      </div>
    ) : null}
  </div>
);

export const Input = ({
  className,
  type = 'text',
  ...props
}: ComponentProps<'input'>) => (
  <input
    className={cn(controlClass, className)}
    type={type}
    {...props}
  />
);

export const Select = ({ className, ...props }: ComponentProps<'select'>) => (
  <select
    className={cn(controlClass, 'cursor-pointer pr-8', className)}
    {...props}
  />
);

export const Textarea = ({
  className,
  ...props
}: ComponentProps<'textarea'>) => (
  <textarea
    className={cn(controlClass, 'h-auto min-h-20 resize-y', className)}
    {...props}
  />
);

export const Checkbox = ({ className, ...props }: ComponentProps<'input'>) => (
  <input
    className={cn(
      'size-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      className,
    )}
    type="checkbox"
    {...props}
  />
);
