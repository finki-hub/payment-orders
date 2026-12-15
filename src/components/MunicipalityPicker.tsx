import { useEffect } from 'react';

import { Select } from '@/components/ui/field';
import { MUNICIPALITY_STORAGE_KEY } from '@/lib/constants';
import { fieldId, hintId } from '@/lib/field-ids';
import { format, t } from '@/lib/i18n';
import {
  findMunicipality,
  municipalities,
  municipalityAccount,
} from '@/lib/presets';
import { readStorage, writeStorage } from '@/lib/safe-storage';
import { stripSeparators } from '@/lib/validation';

const ACCOUNT = /^840(?<code>\d{3})03161$/u;

type MunicipalityPickerProps = {
  collectionAccount: string;
  onCollectionAccount: (account: string) => void;
};

const codeOf = (account: string): string =>
  ACCOUNT.exec(stripSeparators(account))?.groups?.['code'] ?? '';

// The payer's municipality, for public revenues such as the administrative
// fee: it picks the collection account 840-XXX-03161 and is kept on the
// device, since it rarely changes.
export const MunicipalityPicker = ({
  collectionAccount,
  onCollectionAccount,
}: MunicipalityPickerProps) => {
  const code = codeOf(collectionAccount);

  useEffect(() => {
    const saved = readStorage(MUNICIPALITY_STORAGE_KEY);

    if (saved && collectionAccount.trim() === '' && findMunicipality(saved))
      onCollectionAccount(municipalityAccount(saved));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only when the preset opens.
  }, []);

  return (
    <div
      className="grid gap-1.5 rounded-lg border p-3"
      data-testid="municipality-picker"
    >
      <label
        className="text-sm font-medium"
        htmlFor={fieldId('municipality')}
      >
        {t.presets.municipality}
      </label>
      <Select
        aria-describedby={hintId('municipality')}
        id={fieldId('municipality')}
        onChange={(event) => {
          const next = event.target.value;

          writeStorage(MUNICIPALITY_STORAGE_KEY, next);
          onCollectionAccount(next === '' ? '' : municipalityAccount(next));
        }}
        value={findMunicipality(code) ? code : ''}
      >
        <option value="">{t.presets.municipalityPick}</option>
        {municipalities.map((municipality) => (
          <option
            key={municipality.code}
            value={municipality.code}
          >
            {municipality.name}
          </option>
        ))}
      </Select>
      <p
        className="text-sm text-muted-foreground"
        id={hintId('municipality')}
      >
        {t.presets.municipalityHint}
        {code === '' ? null : (
          <span className="mt-1 block font-medium whitespace-nowrap text-foreground">
            {format(t.presets.municipalityAccount, {
              account: `840-${code}-03161`,
            })}
          </span>
        )}
      </p>
    </div>
  );
};
