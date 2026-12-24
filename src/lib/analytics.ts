/* eslint-disable camelcase -- PostHog option and property names are snake_case. */
import type { CaptureResult, PostHog } from 'posthog-js';

import {
  exceptionDimensions,
  observeErrors,
  pageviewReferrerKind,
} from '@/lib/browser-telemetry';
import { ANALYTICS_SERVICE } from '@/lib/constants';
import { BLANK_PRESET_ID, presets } from '@/lib/presets';

// Analytics run only when VITE_POSTHOG_KEY is set. Every event is rebuilt from
// an allowlist, so no field value (name, ЕМБГ, account, amount, description)
// can ever be sent, even if a caller passes one in by mistake.

const DEFAULT_POSTHOG_HOST = 'https://eu.i.posthog.com';
const MAX_PENDING_EVENTS = 50;

const posthogKey = import.meta.env.VITE_POSTHOG_KEY?.trim() ?? '';
const configuredHost = import.meta.env.VITE_POSTHOG_HOST?.trim();
const posthogHost =
  configuredHost && configuredHost.length > 0
    ? configuredHost
    : DEFAULT_POSTHOG_HOST;

export const ANALYTICS_SCHEMA_VERSION = 1;
const MAX_STRING_LENGTH = 64;

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const REVISION = /^[\da-f]{40}$/u;
const QUERY_OR_HASH = /[#?]/u;
const WEB_VITALS = ['CLS', 'FCP', 'INP', 'LCP'];

export const PRESET_IDS: ReadonlySet<string> = new Set([
  BLANK_PRESET_ID,
  ...presets.map((preset) => preset.id),
]);
export const COPYABLE_FIELD_IDS: ReadonlySet<string> = new Set([
  'amount',
  'budgetUserAccount',
  'collectionAccount',
  'description',
  'payeeAccount',
  'payeeName',
  'programme',
  'purposeCode',
  'revenueCode',
]);

export type AnalyticsEvent =
  | {
      event: 'order_printed';
      properties: { preset_id: string };
    }
  | { event: 'preset_selected'; properties: { preset_id: string } }
  | { event: 'share_link_copied'; properties: { preset_id: string } }
  | { event: 'value_copied'; properties: { field_id: string } };

type Properties = Record<string, unknown>;

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

const isShortString = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= MAX_STRING_LENGTH;

const oneOf = (value: unknown, allowed: ReadonlySet<string>): value is string =>
  typeof value === 'string' && allowed.has(value);

const stripQueryAndHash = (value: string): string => {
  const end = value.search(QUERY_OR_HASH);

  return end === -1 ? value : value.slice(0, end);
};

export const appRevision = (revision: unknown): string | undefined =>
  typeof revision === 'string' && REVISION.test(revision)
    ? revision
    : undefined;

const webVitalsDimensions = (input: Properties): null | Properties => {
  const dimensions: Properties = {};

  // Only the metric values: the `_event` objects carry URLs and DOM targets.
  for (const metric of WEB_VITALS) {
    const key = `$web_vitals_${metric}_value`;
    const value = input[key];

    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      dimensions[key] = value;
    }
  }

  return Object.keys(dimensions).length > 0 ? dimensions : null;
};

const eventDimensions = (
  event: string,
  input: Properties,
): null | Properties => {
  switch (event) {
    case '$exception':
      return exceptionDimensions(input, ANALYTICS_SERVICE);
    case '$pageview':
      return { referrer_kind: pageviewReferrerKind(input['navigation_type']) };
    case '$web_vitals':
      return webVitalsDimensions(input);
    case 'order_printed':
    case 'preset_selected':
    case 'share_link_copied':
      return oneOf(input['preset_id'], PRESET_IDS)
        ? { preset_id: input['preset_id'] }
        : null;
    case 'value_copied':
      return oneOf(input['field_id'], COPYABLE_FIELD_IDS)
        ? { field_id: input['field_id'] }
        : null;
    default:
      return null;
  }
};

// SDK properties worth keeping. Everything else, such as the referrer, initial
// person properties, the page title and the raw user agent, is dropped.
const SDK_IDS = ['distinct_id', '$device_id', '$session_id', '$window_id'];
const SDK_STRINGS = ['$browser', '$device_type', '$lib', '$lib_version', '$os'];
const SDK_COUNTS = [
  '$screen_height',
  '$screen_width',
  '$viewport_height',
  '$viewport_width',
];
// Query strings can hold shared field values, so URLs keep only the path.
const SDK_URLS = ['$current_url', '$host', '$pathname'];

const sdkProperties = (input: Properties): Properties => {
  const properties: Properties = {};

  for (const key of SDK_IDS) {
    const value = input[key];

    if (typeof value === 'string' && UUID.test(value)) {
      properties[key] = value;
    }
  }
  for (const key of SDK_STRINGS) {
    if (isShortString(input[key])) {
      properties[key] = input[key];
    }
  }
  for (const key of SDK_COUNTS) {
    if (isCount(input[key])) {
      properties[key] = input[key];
    }
  }
  for (const key of SDK_URLS) {
    const value = input[key];

    if (typeof value === 'string') {
      properties[key] = stripQueryAndHash(value);
    }
  }
  if (typeof input['token'] === 'string') {
    properties['token'] = input['token'];
  }

  return properties;
};

// Rebuilds every event from an allowlist, so new SDK defaults and person
// property updates ($set, $set_once) never reach PostHog.
export const sanitizeEvent = (
  event: CaptureResult | null,
  revision: unknown = __APP_REVISION__,
): CaptureResult | null => {
  if (!event || !UUID.test(event.uuid)) {
    return null;
  }

  const input = event.properties;
  const dimensions = eventDimensions(event.event, input);

  if (!dimensions) {
    return null;
  }

  const buildRevision = appRevision(revision);
  const properties: Properties = {
    ...sdkProperties(input),
    ...dimensions,
    $geoip_disable: true,
    $process_person_profile: false,
    analytics_schema_version: ANALYTICS_SCHEMA_VERSION,
    service: ANALYTICS_SERVICE,
    ...(buildRevision !== undefined && { app_revision: buildRevision }),
  };
  const timestamp =
    event.timestamp instanceof Date &&
    Number.isFinite(event.timestamp.getTime())
      ? event.timestamp
      : undefined;

  return {
    event: event.event,
    properties,
    ...(timestamp && { timestamp }),
    uuid: event.uuid,
  };
};

type PendingEvent = {
  event: string;
  properties: Properties | undefined;
  // Sent explicitly, so queued events keep the time they happened.
  timestamp?: Date;
};

const pendingEvents: PendingEvent[] = [];
const sdk: { client: null | PostHog; loading: null | Promise<void> } = {
  client: null,
  loading: null,
};

const captureSafely = (
  client: PostHog,
  { event, properties, timestamp }: PendingEvent,
) => {
  try {
    client.capture(event, properties, timestamp ? { timestamp } : undefined);
  } catch {
    // Telemetry is best-effort and must never affect app behavior.
  }
};

// Bundled because external scripts are never loaded (see below). A failure
// only loses web vitals, not the rest of the analytics.
const loadWebVitals = async () => {
  try {
    await import('posthog-js/dist/web-vitals');
  } catch {
    // Web vitals are optional.
  }
};

const loadPostHog = async () => {
  try {
    const [{ posthog }] = await Promise.all([
      import('posthog-js'),
      loadWebVitals(),
    ]);

    posthog.init(posthogKey, {
      advanced_disable_feature_flags: true,
      advanced_disable_flags: true,
      api_host: posthogHost,
      autocapture: false,
      before_send: (event) => sanitizeEvent(event),
      capture_dead_clicks: false,
      // The SDK would send messages; browser-telemetry.ts reports errors without.
      capture_exceptions: false,
      capture_heatmaps: false,
      capture_pageleave: false,
      capture_pageview: 'history_change',
      capture_performance: {
        network_timing: false,
        web_vitals: true,
        web_vitals_attribution: false,
      },
      disable_conversations: true,
      disable_external_dependency_loading: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_web_experiments: true,
      logs: { captureConsoleLogs: false },
      metrics: { network: false },
      persistence: 'memory',
      person_profiles: 'never',
      rageclick: false,
      respect_dnt: true,
      save_campaign_params: false,
      save_referrer: false,
    });
    sdk.client = posthog;

    for (const pending of pendingEvents.splice(0)) {
      captureSafely(posthog, pending);
    }
  } catch {
    // A blocked or failed chunk only disables telemetry.
    pendingEvents.length = 0;
  }
};

const captureQueued = (event: string, properties: Properties): void => {
  if (posthogKey.length === 0) {
    return;
  }

  if (sdk.client) {
    captureSafely(sdk.client, { event, properties });
  } else if (pendingEvents.length < MAX_PENDING_EVENTS) {
    // eslint-disable-next-line unicorn/prefer-temporal -- PostHog requires a Date timestamp.
    pendingEvents.push({ event, properties, timestamp: new Date() });
  }
};

const track = ({ event, properties }: AnalyticsEvent): void => {
  captureQueued(event, properties);
};

export const initAnalytics = (): void => {
  if (posthogKey.length === 0 || sdk.loading) {
    return;
  }

  sdk.loading = loadPostHog();
  observeErrors(captureQueued, ANALYTICS_SERVICE);
};

// The only events the app sends itself. Each takes ids, never field values.
export const trackPresetSelected = (presetId: string): void => {
  track({ event: 'preset_selected', properties: { preset_id: presetId } });
};

export const trackOrderPrinted = (presetId: string): void => {
  track({ event: 'order_printed', properties: { preset_id: presetId } });
};

export const trackValueCopied = (fieldId: string): void => {
  track({ event: 'value_copied', properties: { field_id: fieldId } });
};

export const trackShareLinkCopied = (presetId: string): void => {
  track({ event: 'share_link_copied', properties: { preset_id: presetId } });
};
