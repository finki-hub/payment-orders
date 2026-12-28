# FINKI Hub / Payment Orders

A static, client-side-only generator for the new Macedonian КТБ payment order (Образец 7, the replacement for ПП50) for FCSE and UKIM fees. Live at [payments.finki-hub.com](https://payments.finki-hub.com) (alias [uplatnici.finki-hub.com](https://uplatnici.finki-hub.com)).

## Features

- **Simple by default**: students type only their name and ЕМБГ (plus the amount or description when a preset leaves them blank); "Напредни опции" shows every field, the print options and share links, and is remembered on the device
- **FINKI and UKIM fee presets**: ИКСА, Е-УКИМ, participation, programme specifics and more, plus a blank КТБ
- **Live preview**: the official form drawn as SVG from [`docs/spec/ktb-layout.json`](docs/spec/ktb-layout.json), updated on every keystroke, with a full-size view
- **Participation calculator**: enter the credits and the kind of study (state quota 205 ден., co-financing 410 ден., Стручни студии за програмирање 615 ден., one-year master's 1.845 ден., two-year master's 1.281,25 ден. per credit) and the amount fills in; the prices live in `creditPrices` in `src/data/finki-presets.json`
- **Four languages**: Macedonian, English, Albanian and Turkish, picked in the header and remembered like on the other FINKI Hub sites (`finki-hub-lang`). The payment order itself always stays Macedonian
- **Grouped payments**: semester enrolment, exams, study status, documents and other. A semester planner (winter or summer, credits, quota) shows what each semester payment costs and the total; participation can be split into up to three instalments; exam fines and programme changes take a count, and payments with variants (index extension or duplicate, freezing or resuming studies) fill the amount and description
- **Administrative fee** (таксена марка, 50 ден.): pick the municipality you live in and the collection account 840-XXX-03161 is filled in (codes from the Public Revenue Office). The choice is kept on the device
- **A page per payment**: `/iksa/`, `/participation/` and the other presets are built as their own pages with their own title, description and canonical URL, and listed in the generated `sitemap.xml`. Picking a preset moves to its page; share links keep using `?preset=`. A page with variants opens on one with `?choice=`, for example `/other-finki/?choice=withdrawal`; `/participation/?choice=masters` and `?choice=masters-two-year` open on the master's price for a semester, `?choice=state&credits=30` on a quota and its credits
- **Printing**: one Печати button next to the preview prints just the form on one A4 landscape page
- **E-banking values**: every value e-banking asks for, each with a copy button
- **Share links**: a link to the template with any edited non-personal fields; an edited description is included only after an explicit opt-in, since it may hold a name or index number
- **Validation that never blocks**: IBAN (mod 97), ЕМБГ checksum, amounts, codes and the 140-character description, with warnings next to each field
- **Private by design**: no backend; the payer's name, ЕМБГ and account never leave the browser and are stored only after an explicit opt-in
- **Accessible**: WCAG 2.2 AA, checked with axe in light and dark themes on desktop and phone
- **Locked down**: a strict Content Security Policy (no inline styles, the one inline script allowed by hash), `Referrer-Policy: no-referrer` and a self-hosted Inter font, so no third party sees a visit

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

The static site is written to `dist`. `npm run preview` serves it locally.

### Testing

```bash
npm run check      # TypeScript
npm run lint       # ESLint
npm test           # Vitest unit tests
npm run test:e2e   # Playwright + axe (Chromium desktop and Pixel 7, Firefox)
```

Install the Playwright browsers once with `npx playwright install chromium firefox`. Set `E2E_PORT` to run several e2e suites side by side.

### Analytics (optional)

Copy `.env.example` to `.env` and set `VITE_POSTHOG_KEY` to enable PostHog. Only an allowlist of events is sent (`$pageview`, `$web_vitals`, `$exception`, `preset_selected`, `order_printed`, `value_copied`, `share_link_copied`), and none of them carries a field value. `$pageview` says only what kind of site the visit came from (`referrer_kind`), and `$exception` only the error's type and where in the code it happened, never its message.

### Security headers

`public/_headers` (Cloudflare Pages) and `nginx.conf` (Docker) send the same policy. The CSP hash covers the inline theme script in `index.html`: after changing that script, update the hash in both files (`src/lib/security-headers.test.ts` fails until they match). If `VITE_POSTHOG_HOST` points outside `*.posthog.com`, add it to `connect-src`. On the custom domains, the zone's "Add security headers" managed transform replaces `Referrer-Policy` with `same-origin` and `X-Frame-Options` with `SAMEORIGIN`; both still keep the address from other sites and block framing (CSP `frame-ancestors 'none'` wins).

### Docker

```bash
docker compose up --build                 # local build on http://localhost:8080
docker compose -f compose.prod.yaml up    # ghcr.io/finki-hub/payment-orders:latest
```

### Deployment

Pushes to `main` deploy to the Cloudflare Pages project `finki-hub-payment-orders` (domains `payments.finki-hub.com`, canonical, and `uplatnici.finki-hub.com`, which a zone redirect rule sends to the canonical host with a 301, like the other apps' aliases) through the org's reusable workflow (`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are org secrets; `VITE_POSTHOG_KEY` is an org variable). Docker images are published to `ghcr.io/finki-hub/payment-orders`.

## How it is built

| Path | What |
| --- | --- |
| `docs/spec/` | The specification: form rules, layout, validation, presets, codes and the approved reference PDF |
| `src/data/` | Copies of the spec's JSON files; a unit test keeps them identical to `docs/spec/` |
| `src/lib/forms/` | The form model (`KtbOrder`), the layout types, the render model and the editor field config |
| `src/lib/validation.ts` | Pure validation and formatting rules |
| `src/lib/text-fit.ts` | Wrapping and shrink-to-fit behind an injectable `measure` function |
| `src/lib/i18n.ts` | Every UI string (Macedonian for now) |
| `src/components/FormSheet.tsx` | Draws any layout file as one SVG |
| [`src/components/HubFooter.tsx`](src/components/HubFooter.tsx) | Reusable FINKI Hub footer with [usage examples and translations](docs/hub-footer.md) |

A new form (КТД, ВГ, ПГ) needs a new `*-layout.json`, a field config like `src/lib/forms/ktb-fields.ts` and an order type.

## Data sources

Every preset pays into the Treasury account `MK07 100000000063095` (Трезор на Министерството за финансии), programme `41`, with the suggested purpose code `STDY`. The budget-user accounts are ФИНКИ `160016170078813` and УКИМ (Ректорат) `160010368978818`. Accounts, revenue codes and the programme were confirmed by the maintainer from FINKI's instructions (December 2026).

| Preset | Account | Revenue code | Amount | Source | Status |
| --- | --- | --- | --- | --- | --- |
| ИКСА | УКИМ | 723012 | 750,00 | FINKI slip finki-uplatnica-pp50-750-ukim_0.png (2026-08); amount and code also confirmed by Филолошки and Медицински факултет instructions | Confirmed |
| Е-УКИМ | УКИМ | 723019 | 350,00 | FINKI slip e-ukim.png (2026-08); amount 350 den. on FINKI's fee page (item 24); code 723019 per maintainer | Confirmed |
| Електронско запишување и заверување на семестар | УКИМ | 723019 | 100,00 | Slip from oldsite.finki.ukim.mk; FINKI's current fee page counts e-enrollment under Е-УКИМ, so confirm this payment still exists and costs 100 den. Confirmed by the maintainer (Dec 2026). | Confirmed |
| Партиципација | ФИНКИ | 723012 | entered by the student | FINKI slip finki-uplatnica-pp50.png (2025-12) had blank amount, code and description; code 723012 per maintainer | Confirmed |
| Специфики на студиска програма | ФИНКИ | 723014 | 1000,00 | FINKI slip trosoci_za_specifika_na_studiska_programa_0.jpg (2026-08, which used 723012); 723014 per maintainer; confirm amount. Confirmed by the maintainer (Dec 2026). | Confirmed |
| Документи по дипломирање | ФИНКИ | 723011 | entered by the student | Revenue code per maintainer; no slip exists yet, so the description and amount are left to the student. Confirmed by the maintainer (Dec 2026). | Confirmed |
| Друга уплата кон ФИНКИ | ФИНКИ | 723019 | entered by the student | Per maintainer: everything else goes to 723019 on FINKI's account | Confirmed |

Form rules come from the NBRM instruction on the paper form of payment orders (2024 text, Службен весник 223/2024; re-check against 105/2025 and 253/2026), the [Комерцијална банка guide](https://www.kb.mk/content/Vodic-novi-platni-nalozi.pdf) and the [NLB purpose-code list](https://www.nlb.mk/pravni-lica/sekojdnevno-bankarstvo/platen-promet/informacija-za-regulatornite-promeni-vo-plateznite-uslugi).

### Decisions taken where the spec was open

- **Blank КТБ** fills in only the Treasury payee name and account. Programme `41` and the code `STDY` are FINKI/UKIM values, so they are left empty there.
- **Purpose code** is offered as a suggestion (`STDY`) on presets and can be cleared, because the bank enters it for natural persons.
- **Payment system** (`КИБС` / `МИПС`) is empty by default; the short names still need checking against the NBRM register.
- **Invalid amounts** are printed as typed (with a warning) rather than dropped, so printing is never blocked.
- **Collapsed sections** do not open on their own when a warning appears; the warning summary links to the field and opens its section.
- **Payer storage**: "Избриши ги" removes the stored details and clears the payer fields.
- **One layout only**: the two-copies-on-A4-portrait option was dropped to keep printing to a single button.

## License

This project is licensed under the terms of the MIT license.
