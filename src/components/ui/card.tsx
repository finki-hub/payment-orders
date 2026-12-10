import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

export const Panel = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <section
    className={cn(
      'rounded-xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5',
      className,
    )}
    {...props}
  />
);

export const PanelTitle = ({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2
    className={cn('text-base font-semibold', className)}
    {...props}
  />
);
