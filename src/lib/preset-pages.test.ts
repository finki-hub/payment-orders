import { describe, expect, it } from 'vitest';

import { translations } from '@/lib/i18n';
import {
  pageMeta,
  PRESET_PAGE_IDS,
  presetFromPath,
  presetPagePath,
} from '@/lib/preset-pages';

describe('preset pages', () => {
  it('maps presets to paths and back', () => {
    for (const id of PRESET_PAGE_IDS) {
      expect(presetFromPath(presetPagePath(id))).toBe(id);
    }

    expect(presetPagePath(null)).toBe('/');
    expect(presetPagePath('blank')).toBe('/');
    expect(presetFromPath('/')).toBeNull();
    expect(presetFromPath('/iksa')).toBe('iksa');
    expect(presetFromPath('/nope/')).toBeNull();
  });

  it('writes a title, description and address per preset', () => {
    expect(pageMeta('iksa', translations.mk)).toEqual({
      description:
        'Уплатница за ИКСА кон УКИМ (750,00 ден.). Пополнете ја и испечатете ја или копирајте ги податоците за е-банкарство.',
      title: 'Уплатница за ИКСА · ФИНКИ Хаб / Уплатници',
      url: 'https://payments.finki-hub.com/iksa/',
    });
    expect(pageMeta('participation', translations.en).title).toBe(
      'Payment slip for Participation · FINKI Hub / Payments',
    );
    expect(pageMeta(null, translations.mk).url).toBe(
      'https://payments.finki-hub.com',
    );
  });
});
