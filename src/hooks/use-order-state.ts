import { useEffect, useState } from 'react';

import { trackPresetSelected } from '@/lib/analytics';
import {
  type KtbFieldId,
  type KtbOrder,
  withPresetValues,
} from '@/lib/forms/ktb-order';
import {
  clearStoredPayer,
  pickPayer,
  readStoredPayer,
  writeStoredPayer,
} from '@/lib/payer-storage';
import { BLANK_PRESET_ID } from '@/lib/presets';
import { baseOrderFor, orderFromSearch, PRESET_PARAM } from '@/lib/share';

const initialState = () => {
  const { order, presetId } = orderFromSearch(location.search);
  const stored = readStoredPayer();

  return {
    order: stored ? { ...order, ...stored } : order,
    presetId: presetId ?? BLANK_PRESET_ID,
    remember: stored !== null,
  };
};

// The order being edited, its preset, and the opt-in payer storage.
export const useOrderState = () => {
  const [initial] = useState(initialState);
  const [order, setOrder] = useState<KtbOrder>(initial.order);
  const [presetId, setPresetId] = useState(initial.presetId);
  const [remember, setRemember] = useState(initial.remember);

  useEffect(() => {
    if (remember) writeStoredPayer(pickPayer(order));
  }, [remember, order]);

  const selectPreset = (id: string) => {
    setPresetId(id);
    setOrder((current) => withPresetValues(current, baseOrderFor(id)));

    // Only the preset id goes into the address bar, never a field value.
    const url = new URL(location.href);

    url.search = new URLSearchParams({ [PRESET_PARAM]: id }).toString();
    history.replaceState(null, '', url);
    trackPresetSelected(id);
  };

  const updateField = (id: KtbFieldId, value: string) => {
    setOrder((current) => ({ ...current, [id]: value }));
  };

  const resetToPreset = () => {
    setOrder((current) => withPresetValues(current, baseOrderFor(presetId)));
  };

  const changeRemember = (next: boolean) => {
    setRemember(next);
    if (!next) clearStoredPayer();
  };

  const forgetPayer = () => {
    clearStoredPayer();
    setRemember(false);
    setOrder((current) => ({
      ...current,
      payerAccount: '',
      payerName: '',
      payerTaxId: '',
    }));
  };

  return {
    changeRemember,
    forgetPayer,
    order,
    presetId,
    remember,
    resetToPreset,
    selectPreset,
    updateField,
  };
};
