// Relative imports: vite.config.js loads this file to write /payments.json.
import presetsJson from '../data/finki-presets.json';
import { CANONICAL_URL } from './constants';
import { presetPagePath } from './preset-pages';

// A machine-readable copy of the presets, published as /payments.json so
// other FINKI Hub services (the chat-bot) can quote a fee with its account
// and revenue code and link the page that fills in the payment order.
// The maintainers' `source` notes stay out.
export const paymentsIndex = () => ({
  accounts: presetsJson.budgetUserAccounts,
  creditPrices: presetsJson.creditPrices,
  defaults: presetsJson.defaults,
  groups: presetsJson.groups,
  // JSON.stringify leaves out the undefined source.
  presets: presetsJson.presets.map((preset) => ({
    ...preset,
    source: undefined,
    url: `${CANONICAL_URL}${presetPagePath(preset.id)}`,
  })),
  revenueCodes: presetsJson.revenueCodes,
  updated: presetsJson.updated,
  url: `${CANONICAL_URL}/`,
});
