# The КТБ form: what it is and how to render it

## Background

On **9 November 2026**, North Macedonia replaced the old paper payment orders (ПП10, ПП30, ПП40, ПП50, ПП53) with standardised orders aligned with ISO 20022. At the same time, denar accounts started being written as IBANs (MK07 + the existing 15-digit account), and the old 3-digit payment codes were replaced by 4-character purpose codes.

| Old | New | Used for |
| --- | --- | --- |
| ПП10 | ВГ – Внесување готовина | cash deposit |
| ПП40 | ПГ – Повлекување готовина | cash withdrawal |
| ПП30 | КТД – Кредитен трансфер во денари | ordinary denar transfer |
| **ПП50** | **КТБ – Кредитен трансфер кон буџетските корисници (Образец 7)** | **payments to public institutions via the Treasury, including all FINKI/UKIM fees** |
| ПП53 | ЗКТ – Збирен кредитен трансфер | payroll batches |

Every FINKI/UKIM student fee is a КТБ, so v1 implements only КТБ. The other forms are described in `other-forms.md` for later.

Sources:
- NBRM, Упатство за хартиената форма на платните налози… (Службен весник 223/2024, re-issued as 105/2025 and amended by 253/2026). The КТБ rules are point 29. Copy of the 2024 text: https://mchamber.mk/Upload/Documents/Упатство%20за%20хартиената%20форма%20на%20платните%20налози,%20согласноста%20за%20директно%20задолжување%20и%20овластувањето%20за%20пренесување.pdf (NBRM's own site blocks scripted downloads).
- Комерцијална банка, "Водич за новите платни налози" (Nov 2026), with old/new images for each form: https://www.kb.mk/content/Vodic-novi-platni-nalozi.pdf
- NLB comparison of old and new purpose codes, and the full code list (Прилог 2): https://www.nlb.mk/pravni-lica/sekojdnevno-bankarstvo/platen-promet/informacija-za-regulatornite-promeni-vo-plateznite-uslugi

## Glossary (use these names in code, the English UI and docs)

"Payment order" is the official English term (NBRM) for платен налог. "Payment slip", the common Balkan rendering of уплатница, is understood but not standard English. The Macedonian UI calls the product **уплатница**/**уплатници** (what students search for) and the form itself **платен налог**.

| Macedonian | English (UI and docs) | Code id |
| --- | --- | --- |
| платен налог / уплатница | payment order | `PaymentOrder`, `KtbOrder` |
| Кредитен трансфер кон буџетските корисници (КТБ) | credit transfer to budget users (KTB) | `ktb` |
| плаќач / примач | payer / payee | `payer*` / `payee*` |
| Наименување на плаќачот / примачот | payer / payee name | `payerName` / `payeeName` |
| Платежна сметка на плаќачот / примачот | payer / payee account | `payerAccount` / `payeeAccount` |
| Даночен број на плаќачот (ЕМБГ / ЕДБ) | payer tax ID (personal ID number) | `payerTaxId` |
| Опис на плаќањето | payment description | `description` |
| Шифра (на целта на плаќањето) | purpose code | `purposeCode` |
| Износ | amount | `amount` |
| Уплатна сметка | collection account (public-revenue account) | `collectionAccount` |
| Платежна сметка на буџетскиот корисник | budget-user account | `budgetUserAccount` |
| Приходна шифра и програма | revenue code and programme | `revenueCode`, `programme` |
| Назив на платниот систем | payment system | `paymentSystem` |
| Датум на поднесувањето | submission date | `submissionDate` |
| Датум (валута) на извршувањето | execution (value) date | `executionDate` |
| Трезор на Министерството за финансии | Treasury of the Ministry of Finance | `TREASURY_ACCOUNT` |

## Rules for the paper form (NBRM instruction, section II)

- Printed **black and white**.
- **The layout of the mandatory fields must not change.** Reproduce `ktb-layout.json` exactly, and don't add, remove, move or rename fields inside the frame.
- The **form title** sits in the top-right corner in **bold**: "Платен налог / Кредитен трансфер кон буџетските корисници - КТБ".
- The top-left box "Информации за и лого на давателот на платежни услуги" belongs to the bank. Leave it as an empty dashed box with its grey caption. Never put the FINKI Hub, FINKI or UKIM logo in it.
- Banks print and stamp two identical copies. The app's printout is a **pre-filled guide** a student can hand to the teller or copy into e-banking. Say so in the UI.

## Field rules (КТБ)

| Field (exact label) | Content |
| --- | --- |
| Наименување на плаќачот | Payer's full name (natural person) or legal-entity name |
| Платежна сметка на плаќачот | `MK07` (printed) + 15-digit account. Optional for cash payments at a counter |
| Даночен број на плаќачот | ЕМБГ of the person the obligation belongs to (ЕДБ for legal entities). Not entered for non-residents without residence |
| Опис на плаќањето (информација од плаќачот за примачот) | Повикување на број – задолжување (if any), then the purpose text. Max 140 characters including spaces. For pension contributions, the folio number goes in the first row |
| Шифра | 4-character purpose code from Прилог 2. Optional. For natural persons, **the bank** enters it from the description |
| Датум на поднесувањето | ДДММГГГГ |
| Датум (валута) на извршувањето | ДДММГГГГ. Empty means the same day as submission |
| Потпис на плаќачот | Handwritten. Always blank |
| Наименување на примачот | Name of the legal entity, **or "Трезор на Министерството за финансии"** (or the Health Insurance Fund Treasury). FINKI presets use "Трезор на Министерството за финансии" |
| Платежна сметка на примачот | `MK07` (printed) + Treasury account `100000000063095` |
| Износ | `MKD` (printed) + amount, right-aligned, no spaces, empty positions guarded with `*` |
| Уплатна сметка | 11 digits (3/3/5 boxes) for public revenues collected via the Revenue Office. Empty for FINKI fees |
| Платежна сметка на буџетскиот корисник | 15 digits, for example `160016170078813` (ФИНКИ) |
| Приходна шифра и програма | 6-digit revenue code + 2-character programme, for example `723012` `41` |
| Назив на платниот систем | Short name of the payment system (КИБС / МИПС). Usually left to the bank |
| Место за заверка на платниот налог | Bank stamp and time (ЧЧ:ММ). Always blank |

## Rendering approach

- Render the form as **one inline SVG** with `viewBox="0 0 1250 770"`, drawn from `ktb-layout.json`. Don't hard-code coordinates in components: keep a typed `ktbLayout` module generated from (or imported from) the JSON, so КТД/ВГ/ПГ can be added later as new layout files.
- **Cells** (account digits, MK07, Шифра, revenue code, programme) are one outer rect plus internal divider lines, so shared borders aren't drawn twice. Each character is centred in its cell.
- **Fonts:** Inter (already used across FINKI Hub). It covers the Macedonian letters ѓ ќ ѕ џ љ њ ј. Wait for `document.fonts.ready` before measuring text or printing. Set `lang="mk"` on the SVG.
- **Text fitting:** names wrap to at most 2 lines and descriptions to 3 rows (row 1 narrower). Measure with a canvas `measureText` using the same font, behind an injectable `measure` function so the wrapping logic is unit-testable. Shrink the font before overflowing, and warn if it still doesn't fit.
- **Placeholders** (`Име и презиме`, `ЕМБГ`) appear only in the on-screen preview, in grey. The **printout leaves empty fields blank** by default; offer a "Печати со упатства" option that prints the grey placeholders.
- **Colours:** pure black strokes and text on white. The preview stays on a white "paper" card in both light and dark themes.
- **Printing:**
  - Layout "1 по страница": A4 landscape, about 10 mm margins, form about 277 mm wide.
  - Layout "2 копии": A4 portrait, two identical forms about 190 mm wide, stacked with a dashed cut line between them. This mirrors banks' two-copy practice.
  - An optional heading above the form (on by default), outside its frame. Large bold "Уплатница: <preset title>", and a smaller grey line "Уплата на сметката на ФИНКИ/УКИМ · <amount or 'износот го внесува студентот'> · образец КТБ (замена за ПП50)". This is what the maintainer asked for in the reference PDF.
  - Inject the `@page { size: … }` rule for the chosen layout right before `window.print()`, because `@page` can't depend on a class. Everything except the print sheet is `print:hidden`.
- `reference/FINKI-uplatnici-KTB.pdf` is the approved reference output for 5 presets, rendered from the same coordinates by `reference/build_ktb_reference.py`. Match its content and geometry. Fonts may differ.
