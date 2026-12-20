import type { KtbFieldId } from './forms/ktb-order';

// Relative imports: vite.config.js loads this file to write the preset pages.
import { LANGUAGE_STORAGE_KEY } from './constants';
import { en } from './locales/en';
import { sq } from './locales/sq';
import { tr } from './locales/tr';
import { readStorage, writeStorage } from './safe-storage';

// Every UI string lives here and in locales/, in the dictionary shape used by
// homepage and courses-listing: Macedonian, English, Albanian and Turkish.
// The payment order itself stays Macedonian in every language: its labels
// come from the layout file and its values from the presets.

const mk = {
  actions: {
    copied: 'Копирано: {label}',
    copy: 'Копирај',
    copyDone: 'Копирано',
    copyFailed:
      'Копирањето не успеа. Означете го текстот и копирајте го рачно.',
  },
  app: {
    // Only the other languages need to say the order stays Macedonian.
    formLanguageNote: '',
    intro: 'Пополнете и испечатете уплатница за ФИНКИ или УКИМ.',
    noticeDismiss: 'Затвори го известувањето',
    noticeText:
      'Старата уплатница ПП50 не важи од 9 ноември 2026. Наместо неа се користи новиот налог КТБ.',
    skipToContent: 'Прескокни до содржината',
    title: 'Уплатници',
  },
  ebanking: {
    description: 'Ако плаќате преку е-банкарство, копирајте ги овие вредности.',
    empty: 'празно',
    fields: {
      amount: 'Износ во денари',
      budgetUserAccount: 'Сметка на буџетскиот корисник',
      collectionAccount: 'Уплатна сметка',
      description: 'Опис на плаќањето',
      payeeAccount: 'Сметка на примачот',
      payeeName: 'Примач',
      programme: 'Програма',
      purposeCode: 'Шифра',
      revenueCode: 'Приходна шифра',
    },
    title: 'Податоци за е-банкарство',
  },
  editor: {
    advanced: 'Напредни опции',
    advancedHint:
      'Внесете ги само вашите податоци. Сè друго е веќе пополнето, а може да го смените во напредните опции.',
    budgetUserOther: 'Друга сметка',
    budgetUserPick: 'Буџетски корисник',
    clearPurposeCode: 'Исчисти',
    credits: 'Број на кредити',
    creditsFormula: '{credits} × {price} ден. = {total} ден.',
    creditsQuota: 'Студирате во',
    dateHint: 'На пример 09122026. Оставете празно ако ќе го пишувате рачно.',
    descriptionCounter: '{count}/{max} знаци',
    executionDateHint: 'Ако е празно, плаќањето е истиот ден.',
    labels: {
      programme: 'Програма',
      revenueCode: 'Приходна шифра',
    },
    payerAccountHint:
      'Не е задолжително. Внесете 15 цифри, MK07 веќе е напишано.',
    payerNameHint: 'Вашето име и презиме.',
    payerTaxIdHint: 'Вашиот ЕМБГ од 13 цифри.',
    paymentSystemBank: 'Банката одлучува',
    purposeCodeHint:
      'Може да остане празно, банката ја пополнува. Предлог {code}.',
    purposeCodeHintEmpty: 'Може да остане празно, банката ја пополнува.',
    purposeCodeSuggestions: 'Предлози за шифра',
    rememberDelete: 'Избриши ги',
    rememberHint: 'Сè што внесувате останува во вашиот прелистувач.',
    rememberLabel: 'Запомни ги моите податоци на овој уред',
    resetPreset: 'Врати го шаблонот',
    revenueCodeOther: 'Друга шифра',
    revenueCodePick: 'Приходна шифра',
    sections: {
      dates: 'Датуми',
      payee: 'Примач',
      payeeHint: 'Ги пополнува шаблонот. Сменете ги само ако сте сигурни.',
      payer: 'Плаќач',
      payment: 'Плаќање',
    },
    title: 'Податоци',
    today: 'Денес',
    todayFor: 'Денес за {label}',
  },
  footer: {
    disclaimer:
      'ФИНКИ Хаб е независна студентска организација која не е поврзана со ФИНКИ или УКИМ.',
    madeWith: 'Направено со ❤️ за студентите на ФИНКИ',
    otherPlatforms: 'Други платформи',
    platforms: {
      chat: 'Чет',
      courses: 'Предмети',
      learnify: 'Learnify',
      recordings: 'Снимки',
      shell: 'Школка',
      theses: 'Трудови',
      timetables: 'Распореди',
    },
  },
  header: {
    github: 'GitHub репозиториум',
    home: 'ФИНКИ Хаб',
    language: 'Јазик',
    themeToDark: 'Префрли на темна тема',
    themeToLight: 'Префрли на светла тема',
  },
  metadata: {
    description:
      'Пополнете и испечатете уплатница за ФИНКИ или УКИМ, на пример за ИКСА, Е-УКИМ или партиципација.',
    presetDescription:
      'Уплатница за {title} кон {owner} ({amount}). Пополнете ја и испечатете ја или копирајте ги податоците за е-банкарство.',
    title: 'ФИНКИ Хаб / Уплатници',
  },
  presets: {
    amountHintDefault: 'износот го внесувате вие',
    blankDescription: 'Сè пополнувате сами.',
    blankTitle: 'Празен налог',
    continue: 'Продолжи',
    currency: 'ден.',
    decrease: 'Еден помалку',
    increase: 'Еден повеќе',
    instalmentNote:
      'Една од {count} еднакви рати. За рати ви треба одобрена молба.',
    instalments: 'Плаќање',
    instalmentsCount: '{count} рати',
    instalmentsWhole: 'Целиот износ',
    municipality: 'Општина каде што живеете',
    municipalityAccount: 'Уплатна сметка: {account}',
    municipalityHint:
      'Таксата оди во буџетот на општината каде што живеете, па уплатната сметка зависи од неа.',
    municipalityOwner: 'Општина',
    municipalityPick: 'Изберете општина',
    notDue: 'не се плаќа во летен',
    planTitle: 'Колку чини семестарот?',
    season: 'Семестар',
    summer: 'Летен',
    title: 'Изберете уплата',
    total: 'Вкупно за семестарот:',
    totalPending: 'Внесете ги кредитите за да го видите вкупниот износ.',
    variant: 'Уплата за',
    winter: 'Зимски',
    winterOnly: 'само во зимски семестар',
  },
  preview: {
    ariaLabel:
      'Платен налог КТБ. Плаќач: {payer}. Примач: {payee}, сметка {payeeAccount}. Буџетски корисник: {budget}. Приходна шифра {revenueCode}, програма {programme}. Износ: {amount}. Опис: {description}.',
    empty: 'непополнето',
    reminder: 'Проверете ги износот и сметката пред да платите.',
    title: 'Преглед',
    zoom: 'Зголеми',
    zoomClose: 'Затвори',
    zoomTitle: 'Преглед во полна големина',
  },
  print: {
    button: 'Печати',
    note: 'Тука ја пополнувате уплатницата, а плаќате преку е-банкарство или во банка.',
    title: 'Печати',
  },
  share: {
    button: 'Сподели шаблон',
    changed: 'Линкот ги содржи вашите измени во {fields}.',
    copied: 'Линкот е копиран, без вашите лични податоци.',
    hint: 'Линк до овој шаблон. Вашите лични податоци не се во него.',
    includeDescription: 'Вклучи го и описот',
    includeDescriptionHint:
      'Прво проверете дали описот содржи име или број на индекс.',
    unchanged: 'Линкот го отвора шаблонот без измени.',
  },
  validation: {
    amountDecimals: 'Износот може да има најмногу две децимали.',
    amountFormat: 'Внесете износ како 750 или 750,00.',
    amountNegative: 'Износот не може да биде негативен.',
    budgetUserAccount: 'Сметката на буџетскиот корисник треба да има 15 цифри.',
    budgetUserAccountEmpty: 'Недостасува сметката на буџетскиот корисник.',
    collectionAccount: 'Уплатната сметка треба да има 11 цифри.',
    collectionAccountEmpty:
      'Недостасува уплатната сметка. Изберете ја општината каде што живеете.',
    date: 'Внесете датум како 09122026.',
    description: 'Описот има {count} знаци, а дозволени се {max}.',
    descriptionOverflow: 'Описот не собира на налогот.',
    payeeAccount: 'Сметката на примачот не е точна.',
    payeeAccountEmpty: 'Недостасува сметката на примачот.',
    payeeName: 'Името на примачот не собира на налогот.',
    payerAccount: 'Вашата сметка не е точна. Проверете ги цифрите.',
    payerName: 'Името не собира на налогот.',
    payerTaxId: 'ЕМБГ треба да има 13 цифри.',
    payerTaxIdChecksum: 'ЕМБГ не е точен. Проверете ги цифрите.',
    programme: 'Програмата треба да има 2 знаци.',
    purposeCode: 'Шифрата треба да има 4 латинични букви, на пример STDY.',
    revenueCode: 'Приходната шифра треба да има 6 цифри.',
    revenueCodeEmpty: 'Недостасува приходната шифра.',
    sectionHasWarnings: 'има предупредувања',
    summary: 'Проверете ги овие полиња. Може да печатите и без тоа.',
    tooLong: 'Текстот не собира на налогот.',
  },
} as const;

export type Translations = Localized<typeof mk> & {
  readonly data?: DataTranslations;
  // Editor labels; Macedonian uses the official labels of the form.
  readonly fieldLabels?: Readonly<Record<KtbFieldId, string>>;
};

// Preset data is written in Macedonian; other languages name it here.
type DataTranslations = {
  readonly budgetUsers: Readonly<Record<string, string>>;
  readonly creditPrices: Readonly<Record<string, string>>;
  readonly groups: Readonly<Record<string, string>>;
  readonly presets: Readonly<
    Record<
      string,
      {
        readonly amountHint?: string;
        readonly choices?: Readonly<Record<string, string>>;
        readonly perItem?: string;
        readonly title: string;
      }
    >
  >;
  readonly revenueCodes: Readonly<Record<string, string>>;
};

type Localized<T> = T extends string
  ? string
  : { readonly [Key in keyof T]: Localized<T[Key]> };

const dictionaries = { en, mk, sq, tr } satisfies Record<string, Translations>;

export type Language = keyof typeof dictionaries;

export const DEFAULT_LANGUAGE: Language = 'mk';

export const translations: Record<Language, Translations> = dictionaries;

export const languageNames = {
  en: 'English',
  mk: 'Македонски',
  sq: 'Shqip',
  tr: 'Türkçe',
} as const satisfies Record<Language, string>;

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(translations, value);

export const storedLanguage = (): Language => {
  const stored = readStorage(LANGUAGE_STORAGE_KEY);

  return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
};

const state = { language: storedLanguage() };
const listeners = new Set<() => void>();

// The active dictionary. Code reads t.section.key when it renders, so
// switching the language swaps the sections in place and re-renders.
export const t: Translations = { ...translations[state.language] };

export const currentLanguage = (): Language => state.language;

export const setLanguage = (language: Language): void => {
  if (language === state.language) return;

  state.language = language;
  writeStorage(LANGUAGE_STORAGE_KEY, language);
  Object.assign(t, { data: undefined, fieldLabels: undefined });
  Object.assign(t, translations[language]);

  for (const listener of listeners) listener();
};

export const subscribeLanguage = (listener: () => void): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const PLACEHOLDER = /\{(?<key>\w+)\}/gu;

// Replaces {name} placeholders.
export const format = (
  template: string,
  values: Record<string, number | string>,
): string =>
  template.replaceAll(PLACEHOLDER, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
