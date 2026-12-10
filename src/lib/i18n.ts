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
    copyFailed: 'Не успеав да копирам. Означете го текстот и копирајте рачно.',
  },
  app: {
    intro: 'Пополни и испечати платен налог КТБ за уплати кон ФИНКИ и УКИМ.',
    noticeDismiss: 'Затвори го известувањето',
    noticeText:
      'Од 9.11.2026 уплатницата ПП50 е заменета со новиот платен налог КТБ (Образец 7). Старите уплатници повеќе не се примаат.',
    skipToContent: 'Прескокни до содржината',
    title: 'Уплатници',
  },
  ebanking: {
    description:
      'Вредностите што ги бара е-банкарството за уплата кон буџетски корисник.',
    empty: '(празно)',
    fields: {
      amount: 'Износ (MKD)',
      budgetUserAccount: 'Сметка на буџетскиот корисник',
      collectionAccount: 'Уплатна сметка',
      description: 'Опис на плаќањето',
      payeeAccount: 'Сметка на примачот (IBAN)',
      payeeName: 'Примач',
      programme: 'Програма',
      purposeCode: 'Шифра',
      revenueCode: 'Приходна шифра',
    },
    title: 'Податоци за е-банкарство',
  },
  editor: {
    budgetUserOther: 'Друга сметка',
    budgetUserPick: 'Буџетски корисник',
    clearPurposeCode: 'Исчисти',
    dateHint: 'ДДММГГГГ. Оставете празно за да го пополните рачно.',
    descriptionCounter: '{count}/{max} знаци',
    executionDateHint: 'Празно значи ист ден со поднесувањето.',
    labels: {
      programme: 'Програма',
      revenueCode: 'Приходна шифра',
    },
    payerAccountHint:
      'Незадолжително (на пример при уплата во готовина). Внесете ги 15-те цифри; MK07 е веќе испечатено.',
    payerNameHint: 'Име и презиме на студентот.',
    payerTaxIdHint: 'ЕМБГ, 13 цифри.',
    paymentSystemBank: 'Банката одлучува',
    purposeCodeHint:
      'Предлог: {code}. За физички лица шифрата ја внесува банката, па полето може да остане празно.',
    purposeCodeHintEmpty:
      'Незадолжително. За физички лица шифрата ја внесува банката.',
    purposeCodeSuggestions: 'Предлози за шифра',
    rememberDelete: 'Избриши ги',
    rememberHint:
      'Личните податоци остануваат само во овој прелистувач и никогаш не се праќаат никаде.',
    rememberLabel: 'Запомни ги моите податоци на овој уред',
    resetPreset: 'Врати ги вредностите од шаблонот',
    revenueCodeOther: 'Друга шифра',
    revenueCodePick: 'Приходна шифра',
    sections: {
      dates: 'Датуми и систем',
      payee: 'Податоци за примачот',
      payeeHint:
        'Пополнети од шаблонот. Менувајте ги само ако знаете дека се различни.',
      payer: 'Плаќач',
      payment: 'Плаќање',
    },
    title: 'Податоци',
    today: 'Денес',
    todayFor: 'Денес: {label}',
  },
  footer: {
    disclaimer:
      'ФИНКИ Хаб е независна студентска иницијатива, не е поврзана со ФИНКИ, УКИМ ниту НБРМ и не е одобрена од нив. Податоците може да се неточни: проверете ги износите и сметките кај ФИНКИ пред да платите. Официјалните примероци ги печати и заверува банката.',
    privacy:
      'Податоците што ги внесувате остануваат во вашиот прелистувач. Нема сервер.',
    sources: 'Извори',
    sourcesKb: 'Комерцијална банка: Водич за новите платни налози',
    sourcesNbrm: 'НБРМ: Упатство за хартиената форма на платните налози',
    sourcesNlb: 'НЛБ: листа на шифри на целта на плаќањето',
  },
  header: {
    github: 'GitHub репозиториум',
    home: 'ФИНКИ Хаб',
    themeToDark: 'Префрли на темна тема',
    themeToLight: 'Префрли на светла тема',
  },
  presets: {
    amountHintDefault: 'износот го внесувате вие',
    blankDescription: 'Само сметката на Трезорот; сè друго го пополнувате вие.',
    blankTitle: 'Празен КТБ',
    currency: 'ден.',
    needsVerification: 'провери кај ФИНКИ',
    needsVerificationNote:
      '„{title}“: износот или описот уште не се потврдени со ФИНКИ. Проверете ги кај студентската служба пред да платите.',
    title: 'Избери уплата',
  },
  preview: {
    ariaLabel:
      'Платен налог КТБ. Плаќач: {payer}. Примач: {payee}, сметка {payeeAccount}. Буџетски корисник: {budget}. Приходна шифра {revenueCode}, програма {programme}. Износ: {amount}. Опис: {description}.',
    empty: 'непополнето',
    title: 'Преглед',
    zoom: 'Зголеми',
    zoomClose: 'Затвори го зголемениот преглед',
    zoomTitle: 'Преглед во полна големина',
  },
  print: {
    button: 'Печати',
    heading: 'Уплатница: {title}',
    headingAmountUnknown: 'износот го внесува студентот',
    headingBlankTitle: 'КТБ',
    headingOwnerUnknown: 'буџетскиот корисник',
    headingSubtitle:
      'Уплата на сметката на {owner}  ·  {amount}  ·  образец КТБ (замена за ПП50)',
    layout: 'Распоред',
    layoutDouble: '2 копии на A4',
    layoutSingle: '1 по страница',
    note: 'Отпечатениот налог е пополнет водич: банката ги печати и заверува официјалните примероци. Печатете на A4 со 100 % големина.',
    title: 'Печати',
    withGuides: 'Печати со упатства',
    withGuidesHint: 'Празните лични полиња ќе имаат сив текст за пополнување.',
    withHeading: 'Наслов над налогот',
  },
  share: {
    button: 'Сподели шаблон',
    changed: 'Изменети полиња во линкот: {fields}.',
    copied:
      'Линкот е копиран. Ги содржи шаблонот и изменетите полиња, но не и личните податоци.',
    hint: 'Линк до овој шаблон. Вашето име, ЕМБГ и сметка никогаш не се вклучени.',
    includeDescription: 'Вклучи го и описот',
    includeDescriptionHint:
      'Проверете дека описот не содржи име, број на индекс или други лични податоци.',
    unchanged: 'Линкот ќе го отвори шаблонот без измени.',
  },
  validation: {
    amountDecimals: 'Износот може да има најмногу две децимали.',
    amountFormat: 'Износот не е број. Пример: 750 или 750,00.',
    amountNegative: 'Износот не може да биде негативен.',
    budgetUserAccount:
      'Сметката на буџетскиот корисник треба да има точно 15 цифри.',
    budgetUserAccountEmpty: 'Недостасува сметката на буџетскиот корисник.',
    collectionAccount: 'Уплатната сметка треба да има точно 11 цифри.',
    date: 'Датумот не е валиден. Користете ДДММГГГГ, на пример 09122026.',
    description: 'Описот е подолг од {max} знаци ({count}).',
    descriptionOverflow: 'Описот не собира во трите реда на налогот.',
    payeeAccount:
      'Сметката на примачот не е валидна (проверката MK07 не поминува).',
    payeeAccountEmpty: 'Недостасува сметката на примачот.',
    payeeName: 'Името на примачот не собира во полето.',
    payerAccount:
      'Сметката на плаќачот не е валидна: треба 15 цифри што поминуваат проверка со MK07. Проверете за грешка во пишувањето.',
    payerName: 'Името не собира во двата реда на налогот.',
    payerTaxId: 'ЕМБГ треба да има 13 цифри.',
    payerTaxIdChecksum:
      'Контролната цифра на ЕМБГ не се совпаѓа. Проверете за грешка во пишувањето.',
    programme:
      'Програмата треба да има точно 2 знаци (цифри или големи латинични букви).',
    purposeCode: 'Шифрата треба да има 4 латинични знаци, на пример STDY.',
    revenueCode: 'Приходната шифра треба да има точно 6 цифри.',
    revenueCodeEmpty: 'Недостасува приходната шифра.',
    sectionHasWarnings: 'има предупредувања',
    summary: 'Проверете ги овие полиња (печатењето е сепак дозволено):',
    tooLong: 'Вредноста е подолга од полето на налогот.',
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
