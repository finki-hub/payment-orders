/* eslint-disable camelcase -- PostHog event and property names are snake_case. */
import type { CaptureResult } from 'posthog-js';

import { describe, expect, it } from 'vitest';

import { sanitizeEvent } from '@/lib/analytics';

const UUID = '01234567-89ab-cdef-0123-456789abcdef';
const SECRETS = [
  'Ана Анева',
  '0101990450006',
  '250120000058984',
  'MK07250120000058984',
  '750,00',
  'Одлука на УКИМ за ИКСА',
];

const capture = (
  event: string,
  properties: Record<string, unknown>,
): CaptureResult => ({ event, properties, uuid: UUID });

const personalJunk = {
  $current_url:
    'https://uplatnici.finki-hub.com/?preset=iksa&description=Одлука на УКИМ за ИКСА&amount=750,00',
  $referrer: 'https://example.com/?name=Ана Анева',
  $set: { name: 'Ана Анева' },
  amount: '750,00',
  description: 'Одлука на УКИМ за ИКСА',
  embg: '0101990450006',
  payerAccount: '250120000058984',
  payerName: 'Ана Анева',
  payerTaxId: '0101990450006',
  value: 'MK07250120000058984',
};

const serialized = (event: CaptureResult | null) => JSON.stringify(event);

describe('analytics sanitiser', () => {
  it.each([
    ['preset_selected', { preset_id: 'iksa' }],
    [
      'order_printed',
      { layout: 'single', preset_id: 'blank', with_heading: true },
    ],
    ['value_copied', { field_id: 'payeeAccount' }],
    ['share_link_copied', { preset_id: 'e-ukim' }],
    ['$pageview', {}],
  ])(
    '%s keeps its dimensions and strips every field value',
    (event, dimensions) => {
      const result = sanitizeEvent(
        capture(event, { ...personalJunk, ...dimensions }),
        null,
      );

      expect(result).not.toBeNull();
      expect(result?.properties).toMatchObject(dimensions);
      for (const secret of SECRETS) {
        expect(serialized(result)).not.toContain(secret);
      }
      expect(result?.properties['$current_url']).toBe(
        'https://uplatnici.finki-hub.com/',
      );
      expect(result?.properties['service']).toBe('payment-orders');
    },
  );

  it('drops events outside the allowlist', () => {
    expect(
      sanitizeEvent(capture('$autocapture', personalJunk), null),
    ).toBeNull();
    expect(sanitizeEvent(capture('$identify', personalJunk), null)).toBeNull();
    expect(sanitizeEvent(capture('$exception', personalJunk), null)).toBeNull();
  });

  it('drops events whose dimensions are values instead of ids', () => {
    expect(
      sanitizeEvent(
        capture('value_copied', { field_id: '0101990450006' }),
        null,
      ),
    ).toBeNull();
    expect(
      sanitizeEvent(capture('value_copied', { field_id: 'payerName' }), null),
    ).toBeNull();
    expect(
      sanitizeEvent(
        capture('preset_selected', { preset_id: 'Ана Анева' }),
        null,
      ),
    ).toBeNull();
    expect(
      sanitizeEvent(
        capture('order_printed', {
          layout: 'single',
          preset_id: 'iksa',
          with_heading: 'yes',
        }),
        null,
      ),
    ).toBeNull();
    expect(
      sanitizeEvent(
        capture('order_printed', {
          layout: '750,00',
          preset_id: 'iksa',
          with_heading: true,
        }),
        null,
      ),
    ).toBeNull();
  });

  it('keeps only web-vitals values', () => {
    const result = sanitizeEvent(
      capture('$web_vitals', {
        $web_vitals_LCP_event: { target: '#payerName' },
        $web_vitals_LCP_value: 1_200,
        ...personalJunk,
      }),
      null,
    );

    expect(result?.properties['$web_vitals_LCP_value']).toBe(1_200);
    expect(result?.properties['$web_vitals_LCP_event']).toBeUndefined();
    for (const secret of SECRETS) {
      expect(serialized(result)).not.toContain(secret);
    }
  });

  it('rejects events without a valid uuid', () => {
    expect(
      sanitizeEvent({ event: '$pageview', properties: {}, uuid: 'x' }, null),
    ).toBeNull();
    expect(sanitizeEvent(null, null)).toBeNull();
  });

  it('adds the build revision only when it is a commit sha', () => {
    const sha = 'a'.repeat(40);

    expect(
      sanitizeEvent(capture('$pageview', {}), sha)?.properties['app_revision'],
    ).toBe(sha);
    expect(
      sanitizeEvent(capture('$pageview', {}), 'dev')?.properties[
        'app_revision'
      ],
    ).toBeUndefined();
  });
});
