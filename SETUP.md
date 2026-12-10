# Setup and launch checklist: FINKI Hub / Уплатници

The names are final: repo `finki-hub/payment-orders`, title **ФИНКИ Хаб / Уплатници** (English: FINKI Hub / Payment Orders), canonical `https://payments.finki-hub.com`, Macedonian alias `https://uplatnici.finki-hub.com`.

## 1. Create the repository

- [ ] Create a **public** repo `finki-hub/payment-orders`, empty (no README, licence or .gitignore; the agent creates them).
  - Description (org style): `Static generator for the new Macedonian payment orders (КТБ) for FCSE fees`
  - Website: `https://payments.finki-hub.com`
- [ ] Clone it and unzip this kit into the root, so that `PROMPT.md`, `SETUP.md`, `HOMEPAGE-PROMPT.md` and `docs/spec/` sit at the top level.
- [ ] Commit the kit on its own first (`docs: add specification`), so the agent's work is easy to review on top of it.

## 2. Build it with the agent

- [ ] Open Claude Code (or your agent) in the repo with network access (npm and cloning the sibling repos) and say:
  > Read PROMPT.md and build the app it describes.
- [ ] Review the final summary, especially the open questions and any dependencies it added.
- [ ] `npm run dev` and check each preset against `docs/spec/reference/FINKI-uplatnici-KTB.pdf`.
- [ ] Print both layouts on a real printer (A4, 100% scale, no "fit to page") and check that the form isn't clipped and the cut line falls between the two copies.
- [ ] Try it on a phone, and in dark mode (the preview and printout must stay black on white).
- [ ] Afterwards, `PROMPT.md`, `SETUP.md` and `HOMEPAGE-PROMPT.md` can be deleted or moved to `docs/`. Keep `docs/spec/`.

## 3. Verify the data with FINKI (before any public link)

- [ ] Does the 100 den. "електронско запишување и заверување" payment still exist separately from Е-УКИМ?
- [ ] Is 1000 den. still the "специфики на студиска програма" amount, and is 723014 its revenue code?
- [ ] What description and amount should "документи по дипломирање" use?
- [ ] Update `src/data/finki-presets.json` (set `needsVerification: false`, with a `source` note) and the README's data-sources section.

## 4. Infrastructure

- [ ] **Cloudflare Pages:** create the project `finki-hub-payment-orders` (Direct Upload; the GitHub workflow deploys it with wrangler). Add custom domains `payments.finki-hub.com` and `uplatnici.finki-hub.com`.
- [ ] **Secrets and variables:** make sure the repo can use `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (org-level secrets if the other repos already use them). Optionally set the `VITE_POSTHOG_KEY` variable (and `VITE_POSTHOG_HOST` if it isn't the EU default).
- [ ] **GHCR:** the Docker workflow publishes `ghcr.io/finki-hub/payment-orders`. Make the package public if the others are.
- [ ] **SonarCloud:** add the project `finki-hub-payment-orders` in the `finki-hub` organisation.
- [ ] **Branch rules on `main`:** require the Lint, Test and Playwright checks. The Dependabot auto-merge workflow relies on them.
- [ ] Assets: replace the copied favicon, `logo.png` and `og-image.png` (1200×630) with app-specific ones if you want.

## 5. Announce

- [ ] Run `HOMEPAGE-PROMPT.md` in a clone of `finki-hub/homepage` to add the platform card, and open the PR.
- [ ] Optional: link it from the Discord bot, the chat-bot's documents, and FINKI Hub social posts.
