import { useEffect, useMemo, useRef, useState } from 'react';

import { focusField } from '@/lib/focus-field';
import { type EditorView, isVisibleField } from '@/lib/forms/ktb-fields';
import {
  isKtbFieldId,
  KTB_FIELD_IDS,
  type KtbFieldId,
} from '@/lib/forms/ktb-order';

const FIELD_ID = /^field-(?<id>[A-Za-z]+)$/u;

// The calculator's inputs fill in the amount.
const ALIASES: Record<string, KtbFieldId> = {
  credits: 'amount',
  municipality: 'collectionAccount',
  quota: 'amount',
};

const editedField = (target: EventTarget | null): KtbFieldId | null => {
  if (!(target instanceof HTMLElement)) return null;
  const id = FIELD_ID.exec(target.id)?.groups?.['id'];
  if (id === undefined) return null;

  return ALIASES[id] ?? (isKtbFieldId(id) ? id : null);
};

// The editor field that has focus, so the preview can light up its box.
const useFocusedField = (): KtbFieldId | null => {
  const [focused, setFocused] = useState<KtbFieldId | null>(null);

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      setFocused(editedField(event.target));
    };
    const onFocusOut = (event: FocusEvent) => {
      if (editedField(event.relatedTarget) === null) setFocused(null);
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);

    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  return focused;
};

// Links the preview to the editor: the focused field's box lights up, and
// clicking a box of a field on screen jumps to it. The click is a mouse
// shortcut only: keyboard users already move through the form itself.
export const usePreviewLinks = (view: EditorView) => {
  const previewRef = useRef<HTMLDivElement>(null);
  const focusedField = useFocusedField();
  const editableFields = useMemo(
    () =>
      new Set<string>(KTB_FIELD_IDS.filter((id) => isVisibleField(id, view))),
    [view.advanced, view.amountVaries, view.base],
  );

  useEffect(() => {
    const element = previewRef.current;

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const frame = event.target.closest<SVGGElement>(
        '[data-frame].is-editable',
      );
      const id = frame?.dataset['frame'];
      if (id) focusField(id);
    };

    element?.addEventListener('click', onClick);

    return () => {
      element?.removeEventListener('click', onClick);
    };
  }, []);

  return { editableFields, focusedField, previewRef };
};
