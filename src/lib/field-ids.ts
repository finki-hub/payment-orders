// DOM ids shared by editor controls, their hints and warnings, and the
// validation summary that focuses them.
export const fieldId = (id: string) => `field-${id}`;
export const hintId = (id: string) => `field-${id}-hint`;
export const warningId = (id: string) => `field-${id}-warning`;

// aria-describedby for a control: its hint, then its warnings.
export const describedBy = (
  id: string,
  hasHint: boolean,
  hasWarning: boolean,
): string | undefined => {
  const ids = [
    hasHint ? hintId(id) : null,
    hasWarning ? warningId(id) : null,
  ].filter((value) => value !== null);

  return ids.length > 0 ? ids.join(' ') : undefined;
};

export const controlClass =
  'flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-warning';
