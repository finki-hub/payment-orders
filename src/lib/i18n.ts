import { LANGUAGE_STORAGE_KEY } from '@/lib/constants';
import { readStorage } from '@/lib/safe-storage';

// Every UI string lives here, in the dictionary shape used by homepage and
// courses-listing. v1 ships Macedonian only; English, Albanian and Turkish are
// added as further keys with the same shape. Form labels are not UI strings:
// they come verbatim from the layout file.

const mk = {
  actions: {
    copied: 'Копирано: {label}',
    copy: 'Копирај',
    copyDone: 'Копирано',
    copyFailed:
      'Копирањето не успеа. Означете го текстот и копирајте го рачно.',
  },
  app: {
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
    rememberHint: 'Се чуваат само во овој прелистувач.',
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
      'ФИНКИ Хаб е студентски проект и не е поврзан со ФИНКИ, УКИМ или НБРМ. Проверете ги износот и сметката пред да платите.',
    privacy: 'Сè што внесувате останува во вашиот прелистувач.',
    sources: 'Извори',
    sourcesKb: 'Водич на Комерцијална банка',
    sourcesNbrm: 'Упатство на НБРМ',
    sourcesNlb: 'Шифри за целта на плаќањето, НЛБ',
  },
  header: {
    github: 'GitHub репозиториум',
    home: 'ФИНКИ Хаб',
    themeToDark: 'Префрли на темна тема',
    themeToLight: 'Префрли на светла тема',
  },
  presets: {
    amountHintDefault: 'износот го внесувате вие',
    blankDescription: 'Сè пополнувате сами.',
    blankTitle: 'Празен налог',
    currency: 'ден.',
    title: 'Изберете уплата',
  },
  preview: {
    ariaLabel:
      'Платен налог КТБ. Плаќач: {payer}. Примач: {payee}, сметка {payeeAccount}. Буџетски корисник: {budget}. Приходна шифра {revenueCode}, програма {programme}. Износ: {amount}. Опис: {description}.',
    empty: 'непополнето',
    title: 'Преглед',
    zoom: 'Зголеми',
    zoomClose: 'Затвори',
    zoomTitle: 'Преглед во полна големина',
  },
  print: {
    button: 'Печати',
    heading: 'Уплатница за {title}',
    headingAmountUnknown: 'износот го внесувате вие',
    headingBlankTitle: 'КТБ',
    headingOwnerUnknown: 'буџетскиот корисник',
    headingSubtitle: '{amount} на сметката на {owner}',
    note: 'Ова е пример што го следи вистинскиот налог. Со него платете преку мобилно банкарство или пополнете налог во банка. Печатете на A4 без смалување.',
    title: 'Печати',
    withGuides: 'Упатства во празните полиња',
    withGuidesHint: 'Сив текст што покажува што да напишете.',
    withHeading: 'Наслов над налогот',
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

export type Translations = Localized<typeof mk>;

type Localized<T> = T extends string
  ? string
  : { readonly [Key in keyof T]: Localized<T[Key]> };

const dictionaries = { mk } satisfies Record<string, Translations>;

export type Language = keyof typeof dictionaries;

export const DEFAULT_LANGUAGE: Language = 'mk';

export const translations: Record<Language, Translations> = dictionaries;

export const languageNames = {
  mk: 'Македонски',
} as const satisfies Record<Language, string>;

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(translations, value);

export const storedLanguage = (): Language => {
  const stored = readStorage(LANGUAGE_STORAGE_KEY);

  return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
};

// The active dictionary. Only Macedonian exists in v1.
export const t: Translations = translations[storedLanguage()];

const PLACEHOLDER = /\{(?<key>\w+)\}/gu;

// Replaces {name} placeholders.
export const format = (
  template: string,
  values: Record<string, number | string>,
): string =>
  template.replaceAll(PLACEHOLDER, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
