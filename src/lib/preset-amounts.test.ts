import { describe, expect, it } from 'vitest';

import {
  displayDeni,
  participationDeni,
  seasonOfMonth,
  semesterPlan,
  variantDeni,
} from '@/lib/preset-amounts';
import { findPreset, type Preset } from '@/lib/presets';

const preset = (id: string): Preset => {
  const found = findPreset(id);

  if (!found) throw new Error(`No preset ${id}`);

  return found;
};

describe('preset amounts', () => {
  it('formats denars with thousands', () => {
    expect(displayDeni(615_000)).toBe('6.150,00');
    expect(displayDeni(10_000)).toBe('100,00');
    expect(displayDeni(123_456_789)).toBe('1.234.567,89');
  });

  it('multiplies per-item fees and adds them to the chosen variant', () => {
    expect(variantDeni(preset('late-exam-registration'), null, 3)).toBe(
      300_000,
    );
    expect(variantDeni(preset('program-change'), 'newer', 2)).toBe(340_000);
    expect(variantDeni(preset('program-change'), 'same', 0)).toBe(200_000);
    expect(variantDeni(preset('index'), 'duplicate', 0)).toBe(150_000);
    expect(variantDeni(preset('other-finki'), 'custom', 0)).toBeNull();
  });

  it('splits participation into instalments', () => {
    const choice = { credits: '30', quotaId: 'state' };

    expect(participationDeni(choice)).toBe(615_000);
    expect(participationDeni(choice, 3)).toBe(205_000);
    expect(participationDeni({ credits: '30', quotaId: 'masters' })).toBe(
      5_535_000,
    );
    expect(
      participationDeni({ credits: '30', quotaId: 'masters-two-year' }),
    ).toBe(3_843_800);
    expect(
      participationDeni({ credits: '30', quotaId: 'masters-two-year' }, 3),
    ).toBe(1_281_300);
    expect(participationDeni({ credits: '', quotaId: 'state' })).toBeNull();
  });

  it('adds up a semester, with IKSA only in winter', () => {
    const choice = { credits: '30', quotaId: 'state' };

    // The FAQ's empty-semester totals plus 6.150 participation.
    expect(semesterPlan('winter', choice).totalDeni).toBe(835_000);
    expect(semesterPlan('summer', choice).totalDeni).toBe(760_000);
    expect(
      semesterPlan('summer', choice).items.find(
        (item) => item.preset.id === 'iksa',
      )?.due,
    ).toBe(false);
    expect(
      semesterPlan('winter', { credits: '', quotaId: 'state' }).totalDeni,
    ).toBeNull();
  });

  it('knows the season from the month', () => {
    expect(seasonOfMonth(8)).toBe('winter');
    expect(seasonOfMonth(0)).toBe('winter');
    expect(seasonOfMonth(1)).toBe('summer');
    expect(seasonOfMonth(6)).toBe('summer');
  });
});
