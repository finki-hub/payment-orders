// Relative imports: vite.config.js loads this file to write /payments.json.
import presetsJson from '../data/finki-presets.json';
import { CANONICAL_URL } from './constants';
import { CHOICE_PARAM, presetPagePath } from './preset-pages';

// A machine-readable copy of the presets, published as /payments.json so
// other FINKI Hub services (the chat-bot) can quote a fee with its account
// and revenue code and link the page that fills in the payment order.
// The maintainers' `source` notes stay out.
export const paymentsIndex = () => ({
  accounts: presetsJson.budgetUserAccounts,
  // A kind of study with one price a semester also has that price and a link
  // that opens participation on it.
  creditPrices: presetsJson.creditPrices.map((entry) =>
    entry.credits === undefined
      ? entry
      : {
          ...entry,
          amount: `${String(Math.ceil(entry.price * entry.credits))},00`,
          url: `${CANONICAL_URL}${presetPagePath('participation')}?${CHOICE_PARAM}=${entry.id}`,
        },
  ),
  defaults: presetsJson.defaults,
  groups: presetsJson.groups,
  // JSON.stringify leaves out the undefined source.
  presets: presetsJson.presets.map((preset) => ({
    ...preset,
    // Each variant's page opens with that variant chosen.
    choices:
      'choices' in preset
        ? preset.choices?.map((choice) => ({
            ...choice,
            url: `${CANONICAL_URL}${presetPagePath(preset.id)}?${CHOICE_PARAM}=${choice.id}`,
          }))
        : undefined,
    source: undefined,
    url: `${CANONICAL_URL}${presetPagePath(preset.id)}`,
  })),
  revenueCodes: presetsJson.revenueCodes,
  updated: presetsJson.updated,
  url: `${CANONICAL_URL}/`,
});
