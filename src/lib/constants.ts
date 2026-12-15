// Every public name of the app lives here, so a rename touches one file.
export const APP_TITLE = 'ФИНКИ Хаб / Уплатници';
export const APP_TITLE_EN = 'FINKI Hub / Payment Orders';
export const APP_NAME = 'Уплатници';
export const REPO = 'finki-hub/payment-orders';
export const REPO_URL = `https://github.com/${REPO}`;
export const NPM_NAME = 'finki-hub-payment-orders';
export const CANONICAL_URL = 'https://payments.finki-hub.com';
export const ALIAS_URL = 'https://uplatnici.finki-hub.com';
export const HUB_URL = 'https://finki-hub.com';
export const CLOUDFLARE_PROJECT = 'finki-hub-payment-orders';
export const DOCKER_IMAGE = 'ghcr.io/finki-hub/payment-orders';
export const SONAR_KEY = 'finki-hub-payment-orders';
export const ANALYTICS_SERVICE = 'payment-orders';

export const STORAGE_NAMESPACE = 'finki-hub-payment-orders:';
export const PAYER_STORAGE_KEY = `${STORAGE_NAMESPACE}payer`;
export const ADVANCED_STORAGE_KEY = `${STORAGE_NAMESPACE}advanced`;
export const CREDITS_STORAGE_KEY = `${STORAGE_NAMESPACE}credits`;
export const MUNICIPALITY_STORAGE_KEY = `${STORAGE_NAMESPACE}municipality`;
export const NOTICE_STORAGE_KEY = `${STORAGE_NAMESPACE}pp50-notice-dismissed`;
export const LANGUAGE_STORAGE_KEY = 'finki-hub-lang';

// The Treasury account every КТБ to a budget user is paid into.
export const TREASURY_ACCOUNT = '100000000063095';
export const IBAN_PREFIX = 'MK07';
export const CURRENCY = 'MKD';

export const SOURCES = {
  kbGuide: 'https://www.kb.mk/content/Vodic-novi-platni-nalozi.pdf',
  nbrmInstruction:
    'https://mchamber.mk/Upload/Documents/Упатство%20за%20хартиената%20форма%20на%20платните%20налози,%20согласноста%20за%20директно%20задолжување%20и%20овластувањето%20за%20пренесување.pdf',
  nlbCodes:
    'https://www.nlb.mk/pravni-lica/sekojdnevno-bankarstvo/platen-promet/informacija-za-regulatornite-promeni-vo-plateznite-uslugi',
} as const;
