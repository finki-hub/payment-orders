import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ADVANCED_STORAGE_KEY } from '@/lib/constants';
import { focusField } from '@/lib/focus-field';
import { isVisibleField } from '@/lib/forms/ktb-fields';
import { isKtbFieldId } from '@/lib/forms/ktb-order';
import { BLANK_PRESET_ID } from '@/lib/presets';
import { readStorage, removeStorage, writeStorage } from '@/lib/safe-storage';
import { baseOrderFor } from '@/lib/share';

// Advanced mode shows every field and print option. It is remembered on the
// device (a preference, not personal data) and always on for the blank КТБ,
// where the student fills in the whole form.
export const useAdvancedMode = (presetId: string) => {
  const [chosen, setChosen] = useState(
    () => readStorage(ADVANCED_STORAGE_KEY) === '1',
  );
  const advancedForced = presetId === BLANK_PRESET_ID;
  const advanced = chosen || advancedForced;
  const base = useMemo(() => baseOrderFor(presetId), [presetId]);
  const pendingFocusRef = useRef<null | string>(null);

  useEffect(() => {
    if (chosen) {
      writeStorage(ADVANCED_STORAGE_KEY, '1');
    } else {
      removeStorage(ADVANCED_STORAGE_KEY);
    }
  }, [chosen]);

  // A warning can point at a field simple mode hides: switch to advanced
  // mode, then focus the field once it is rendered.
  const revealField = useCallback(
    (id: string) => {
      if (!isKtbFieldId(id) || isVisibleField(id, advanced, base)) return;
      pendingFocusRef.current = id;
      setChosen(true);
    },
    [advanced, base],
  );

  useEffect(() => {
    const id = pendingFocusRef.current;

    if (advanced && id !== null && focusField(id))
      pendingFocusRef.current = null;
  }, [advanced]);

  return {
    advanced,
    advancedForced,
    base,
    revealField,
    setAdvanced: setChosen,
  };
};
