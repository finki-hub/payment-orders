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
import { presetFromPath, presetPagePath } from '@/lib/preset-pages';
import { BLANK_PRESET_ID } from '@/lib/presets';
import { baseOrderFor, orderFromSearch } from '@/lib/share';

const initialState = () => {
  // A share link's ?preset= wins; otherwise the page (/iksa/) names it.
  const fromSearch = orderFromSearch(location.search);
  const presetId = fromSearch.presetId ?? presetFromPath(location.pathname);
  const order =
    presetId !== null && fromSearch.presetId === null
      ? orderFromSearch(`?preset=${presetId}`).order
      : fromSearch.order;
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

    // Only the preset's page goes into the address bar, never a field value.
    const url = new URL(location.href);

    url.pathname = presetPagePath(id);
    url.search = '';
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
