# Add "Уплатници / Payment Orders" to the FINKI Hub homepage

Run this in a clone of `https://github.com/finki-hub/homepage` on a new branch (for example `feat/payment-orders-platform`). It adds one platform card for the new app at `https://uplatnici.finki-hub.com` (repo `finki-hub/payment-orders`).

## Changes

1. **Platform entries.** Insert a new item **right after "Schedules"** (so it becomes the 5th card, before Learnify) in all four languages. Keep the item shape `{ description, name, url }`, and use the URL `https://uplatnici.finki-hub.com` (no trailing slash, like the others).
   - `src/lib/i18n.ts`, English:
     - name `Payment Orders`
     - description `Fill in and print the new KTB payment order for FCSE and UKIM fees.`
   - `src/lib/i18n.ts`, Macedonian:
     - name `Уплатници`
     - description `Пополни и испечати нов платен налог КТБ за уплати кон ФИНКИ и УКИМ.`
   - `src/lib/locales/sq.ts`:
     - name `Urdhërpagesat`
     - description `Plotëso dhe printo urdhërpagesën e re KTB për pagesat ndaj FINKI-t dhe UKIM-it.`
   - `src/lib/locales/tr.ts`:
     - name `Ödeme Talimatları`
     - description `FINKI ve UKIM ödemeleri için yeni KTB ödeme talimatını doldur ve yazdır.`

   The Albanian name follows the NBRM's own Albanian term ("urdhërpagesat"). Ask a native speaker to check the Albanian and Turkish sentences in the PR.

2. **Icon.** In `src/components/Platforms.tsx`, insert a lucide icon into `platformIcons` at the same index (after `CalendarDays`). Use `ReceiptText`, or `Receipt` if this lucide version lacks it. Icons are matched to items by index, so the order must stay aligned with the items.

3. **Grid layout.** The card classes are hand-tuned for 7 items: `index === 4 && 'xl:col-start-2'` centres the second xl row, and the `index === 6` rule centres the last card on `sm`/`lg`. The Learnify styling is keyed on its URL, not its index, so it is unaffected. With 8 items, rebalance so every breakpoint looks intentional:
   - xl: 4 + 4 (the grid is `xl:grid-cols-8` with `xl:col-span-2` cards), so drop the xl offset
   - sm: 2 per row, no centred orphan
   - lg (3 columns): 3 + 3 + 2. Centre the last row if it can be done cleanly (for example a 6-column lg grid with `lg:col-span-2` cards and a `lg:col-start-2` on the 7th card); otherwise leave it left-aligned.

   Replace the index-based rules with ones that still make sense if another card is added later. Check screenshots at 640, 1024 and 1280+ px in both themes.

4. **Analytics link registry.** In `src/lib/analytics-privacy.ts`, add `['https://uplatnici.finki-hub.com/', 'payment-orders']` to `SERVICE_LINKS`. In `tests/analytics-privacy.test.ts`, update the expected ID list in "public registry links map to fixed IDs…" to `['courses-listing', 'theses-listing', 'recordings', 'schedules', 'payment-orders', 'learnify', 'shell', 'chat']`.

5. **Other references.** Search the repo for `timetables.finki-hub.com` and other platform URLs (meta tags, JSON-LD, sitemap, README) and add the new platform wherever the others are listed.

## Done when

- `npm test`, `npm run check`, `npm run lint` and `npm run build` pass. The localization test already checks that every language lists the same URLs in the same order.
- Screenshots of the Platforms section at sm, lg and xl in light and dark themes are attached to the PR.
- The PR description says what was added, credits the translations' reviewers (or flags that the sq/tr strings still need review), and links `finki-hub/payment-orders`.
- Use a conventional commit message such as `feat: add payment orders platform`.
