# Build FINKI Hub / Уплатници: a payment-order generator

You are building a new FINKI Hub project: a **static, client-side-only web app** where FCSE (ФИНКИ) students pick a fee, fill in their details, see the official payment order filled in live, and **print it** or copy the values into e-banking. So far the repository holds only this brief, `SETUP.md`, `HOMEPAGE-PROMPT.md` and `docs/spec/`.

The form is the new Macedonian **КТБ – Кредитен трансфер кон буџетските корисници (Образец 7)**, which replaced the old ПП50 on 9 November 2026. Every FINKI/UKIM student fee is paid with it.

The specification lives in `docs/spec/`. Read all of it before writing code:

| File | What it gives you |
| --- | --- |
| `docs/spec/ktb-form.md` | Background, **glossary**, official rules, field-by-field content, rendering and printing approach |
| `docs/spec/ktb-layout.json` | **Exact form geometry**: every box, cell, label and title on a 1250×770 canvas. This is the source of truth for the drawing |
| `docs/spec/validation.md` | Validation and formatting rules, with test vectors |
| `docs/spec/finki-presets.json` | FINKI/UKIM fee presets (accounts, revenue codes, amounts, descriptions) |
| `docs/spec/purpose-codes.json` | Curated purpose codes (Шифра) for suggestions |
| `docs/spec/conventions.md` | FINKI Hub stack, repo, CI and deployment conventions |
| `docs/spec/other-forms.md` | КТД/ВГ/ПГ field lists for later (not v1) |
| `docs/spec/reference/` | `FINKI-uplatnici-KTB.pdf`, the approved reference output for 5 presets, plus the script and data that produced it |

## 0. Names (final; keep them in one constants module)

- Repo: `finki-hub/payment-orders`; npm name `finki-hub-payment-orders`
- App title: **ФИНКИ Хаб / Уплатници** (English: **FINKI Hub / Payment Orders**)
- Canonical URL `https://payments.finki-hub.com`, with the Macedonian alias `https://uplatnici.finki-hub.com` (noindex in `_headers`, and a zone redirect rule sends it to the canonical host, like the other apps' aliases). The maintainer chose `payments.` over `payment-orders.`; the site still never handles money, so the UI must keep saying so.
- Cloudflare Pages project `finki-hub-payment-orders`; Docker image `ghcr.io/finki-hub/payment-orders`; SonarCloud key `finki-hub-payment-orders`; localStorage namespace `finki-hub-payment-orders:`

**Terminology:** "payment order" is the official English term (NBRM) for платен налог, so use it in code, the English UI and docs, never "payment slip". The Macedonian UI calls the product **уплатница** and the form **платен налог**. Name types, fields and files after the glossary in `docs/spec/ktb-form.md` (for example `payerTaxId`, `budgetUserAccount`, `collectionAccount`, `revenueCode`).

## 1. Match the org's conventions

Follow `docs/spec/conventions.md`. For exact file contents, clone these **read-only** into a temp directory outside the repo and copy their structure, not their features:
- `https://github.com/finki-hub/timetables-listing` (`web/`): the closest React sibling (tsconfig, eslint, vite config, index.css tokens, ThemeToggle, header, analytics sanitiser, public/, workflows)
- `https://github.com/finki-hub/homepage`: React + shadcn components, header and footer style
- `https://github.com/finki-hub/courses-listing`: Playwright + axe setup, nginx/Docker/compose, DESIGN.md principles
- `https://github.com/finki-hub/.github`: the reusable workflows you call

Use **React 19 + Vite 8 + TypeScript (strict) + Tailwind 4 + Radix/shadcn-style components + lucide-react**, linted with `eslint-config-imperium`, tested with Vitest and Playwright + axe. Don't add other runtime dependencies without a clear reason, and list any you add in your final summary. There is no backend, no API and no server-side code: the build output is static files only.

## 2. What the app does (v1)

### Page structure (one page, Macedonian UI)

1. **Header** (as on the siblings): ФИНКИ Хаб / Уплатници, GitHub link, theme toggle.
2. **Intro**: title plus one line ("Пополни и испечати платен налог КТБ за уплати кон ФИНКИ и УКИМ."). Add a short, dismissible note that ПП50 was replaced by КТБ on 9.11.2026.
3. **Preset picker**: a compact list of the presets in `finki-presets.json` (title, account owner ФИНКИ/УКИМ, and the amount, or the preset's `amountHint` / "износот го внесувате вие" when it is null), plus **"Празен КТБ"**, which starts with only the Treasury defaults. Presets marked `needsVerification` show a small "провери кај ФИНКИ" badge. The selected preset lives in the URL (`?preset=iksa`).
4. **Form editor**, grouped into sections:
   - **Плаќач**: Наименување на плаќачот, Даночен број (ЕМБГ), Платежна сметка на плаќачот (optional, with the static `MK07` prefix shown).
   - **Плаќање**: Износ, Опис на плаќањето (with a live 140-character counter), Шифра (a combobox fed by `purpose-codes.json` that accepts any valid code, labelled as a suggestion because the bank fills it for natural persons).
   - **Примач** (pre-filled by the preset, editable, collapsed by default behind "Податоци за примачот"): Наименување на примачот, Платежна сметка на примачот, Платежна сметка на буџетскиот корисник (a select ФИНКИ/УКИМ plus free entry), Приходна шифра (a select of the 4 revenue codes plus free entry), Програма, Уплатна сметка.
   - **Датуми и систем** (collapsed): the two dates with a "Денес" button, and Назив на платниот систем (empty/КИБС/МИПС).
   - "Врати ги вредностите од шаблонот" resets the preset fields without touching the payer fields.
5. **Live preview**: the КТБ drawn as SVG on a white "paper" card (sticky on desktop, below the editor on phones), updating on every keystroke. Empty payer fields show grey placeholders in the preview only.
6. **Actions**:
   - **Печати**: a layout choice of "1 по страница" (A4 landscape) or "2 копии на A4" (portrait, with a cut line); "Наслов над налогот" (on by default); and "Печати со упатства" (off by default).
   - **Податоци за е-банкарство**: a panel listing each value e-banking asks for (full IBAN `MK07100000000063095`, budget-user account, revenue code, programme, amount, description, code), each with a copy button and a polite live-region confirmation.
   - **Сподели шаблон**: copies a link that encodes the preset and any edited **non-personal** fields.
7. **Validation summary**: warnings next to fields and a short list above the Print button. Warnings never block printing (rules in `validation.md`).
8. **Footer**: the disclaimer (independent student initiative, not affiliated with FINKI/UKIM/NBRM; verify the amounts and accounts with FINKI before paying; the bank prints and stamps the official copies), plus a link to the NBRM/KB sources.

### The form drawing

Follow `docs/spec/ktb-form.md` → "Rendering approach":
- Build the drawing from `ktb-layout.json`, with no magic numbers in components.
- Black-and-white output and the official labels verbatim (Cyrillic, including ѓ/ќ/ѕ/џ/љ/њ/ј). Never use italic Cyrillic.
- The bank's info box stays empty.
- Wrapping and shrink-to-fit go through a testable `measure` function.
- Wait for fonts before printing.
- The printed output must match `docs/spec/reference/FINKI-uplatnici-KTB.pdf` in content and geometry for the same 5 presets. It doesn't have to match pixel for pixel, since the fonts differ.

### Data model

- A `KtbOrder` type holds the field ids from `ktb-layout.json`. It contains raw user input; derived display strings (formatted amount, wrapped lines, IBAN) come from pure functions.
- Presets are loaded from `docs/spec/finki-presets.json`: copy it to `src/data/finki-presets.json` and validate it at build time with a schema test. **Never invent fee data.** Null means the student fills it in.
- Purpose codes come from `src/data/purpose-codes.json`. Show `name_mk` when present, otherwise `name_en`.

## 3. Privacy (hard requirements)

- **Personal fields** are the payer's name, ЕМБГ and account. They never leave the browser: they're excluded from URLs, share links and analytics, and aren't logged.
- They aren't stored by default. An opt-in checkbox "Запомни ги моите податоци на овој уред" saves them in `localStorage` under `finki-hub-payment-orders:payer`, with a visible "Избриши ги" button. Wrap all storage access in try/catch, as the siblings do.
- Autocomplete: `autocomplete="name"` on the payer name; `autocomplete="off"` and `inputmode="numeric"` on the ЕМБГ and account fields.
- Analytics (only when `VITE_POSTHOG_KEY` is set) use an **allowlist** of events, and no event ever contains a field value:
  - `$pageview`
  - `$web_vitals` (values only)
  - `preset_selected {preset_id}`
  - `order_printed {preset_id, layout, with_heading}`
  - `value_copied {field_id}`
  - `share_link_copied {preset_id}`

  Unit tests must prove that names, ЕМБГ, accounts, amounts and descriptions are stripped even if passed in.

## 4. Quality bar

- **Accessibility:** WCAG 2.2 AA. Use real `<label>`s and `aria-describedby` for warnings and hints. The SVG preview has `role="img"` and an `aria-label` summary. Fields are fully keyboard-operable, with visible focus. axe must report no violations in light and dark themes at desktop (1440px) and phone (Pixel 7) sizes. There's no horizontal page scroll at 375px, and the preview scales down instead.
- **Responsive:** two columns (editor | sticky preview) from `lg`, a single column below.
- **Unit tests (Vitest), at least:**
  - the IBAN mod-97 check, including the budget-account exception
  - the ЕМБГ checksum
  - amount parsing and formatting
  - the 140-character limit and wrapping (row 1 narrower)
  - preset → order mapping for every preset (for the 5 presets in the reference PDF, the expected values are the PDF's)
  - URL share encode/decode (with personal fields excluded)
  - the analytics sanitiser
  - a schema check of both JSON data files
  - layout JSON integrity (every field id is known, and boxes are inside the canvas)
- **E2E tests (Playwright):**
  - Select each preset and assert the preview's text for accounts, codes and amount.
  - Type a name and ЕМБГ, then assert they're absent from the URL and the share link.
  - Emulate print media and assert that only the sheet is visible.
  - Generate a PDF with `page.pdf()` for each print layout and assert the page count (1 for "1 по страница", 1 sheet with 2 forms for "2 копии").
  - Run axe on every state.
- Before you finish, `npm run check`, `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e` must pass.

## 5. Repo, CI and deployment

Create everything listed in `conventions.md`:
- package.json scripts, tsconfig, eslint config, vite config (with the `404.html` plugin and `__APP_REVISION__`)
- `index.html` meta and JSON-LD, and `public/` (`_headers`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, icons copied from a sibling for now)
- `.editorconfig`, `.gitattributes`, `.gitignore`, `.dockerignore`, `.env.example`, `.sonarcloud.properties`, `.vscode/settings.json`, MIT `LICENSE`
- `Dockerfile`, `nginx.conf`, `compose.yaml`, `compose.prod.yaml`
- workflows: `lint.yaml` (tsc + eslint), `test.yaml` (vitest), the Playwright job, `deploy.yaml` (Cloudflare Pages), `docker.yaml`, `dependabot.yaml`, plus `.github/dependabot.yaml`
- `README.md` in the sibling format, with a **Data sources** section listing where each preset value came from (copy the `source` fields) and which ones still need verification

Keep `docs/spec/` in the repo as documentation.

## 6. Out of scope for v1 (design so they can be added)

- The КТД, ВГ and ПГ forms (`other-forms.md`): keep the renderer driven by a layout file and the editor driven by a field config, so a new form means a new layout plus field config.
- English, Albanian and Turkish UI: put all UI strings in one dictionary module (`src/lib/i18n.ts`), using the shape courses-listing and homepage use (stored language key `finki-hub-lang`).
- A direct "Преземи PDF" button (browser print-to-PDF covers it for now), loading presets from `data.finki-hub.com` (Directus), and an "I have an old ПП50" converter.

## 7. How to work

- Start with a short plan, scaffold the repo, then build in this order: the data and validation library with tests → the SVG renderer against the reference PDF → the editor → printing → the e-banking panel and sharing → analytics → e2e and accessibility → CI and Docker → README.
- Commit in small, logical steps with conventional messages.
- If the spec is ambiguous or data is missing, choose the conservative option (leave the field blank, warn rather than block), note it in the README, and list it in your final summary. Don't guess fee amounts, account numbers or codes.
- Finish with a summary covering: what was built, how to run it, the test results, any dependencies you added, and open questions for the maintainer (especially the `needsVerification` presets). The manual infrastructure steps are already in `SETUP.md`, and the homepage change has its own brief (`HOMEPAGE-PROMPT.md`). Don't do those yourself: only mention anything in them your implementation changed.
- Don't edit `PROMPT.md`, `SETUP.md`, `HOMEPAGE-PROMPT.md` or the JSON/MD files in `docs/spec/`, except to fix a clear error, which you then report in the summary. Copy the data files into `src/data/` instead.
