# Specification: FINKI Hub / Уплатници

The spec for the payment-order generator. `../../PROMPT.md` is the build brief that points here.

| File | Contents |
| --- | --- |
| `ktb-form.md` | What the КТБ is, the official rules, field content, how to render and print it |
| `ktb-layout.json` | Exact geometry of the КТБ (Образец 7) on a 1250×770 canvas |
| `validation.md` | Validation and formatting rules with test vectors |
| `finki-presets.json` | FINKI/UKIM fee presets, each with its source |
| `purpose-codes.json` | Curated purpose codes (Шифра) |
| `conventions.md` | FINKI Hub stack, repo, CI and deployment conventions |
| `other-forms.md` | КТД / ВГ / ПГ field lists for later versions |
| `reference/FINKI-uplatnici-KTB.pdf` | Approved reference output (5 presets, one per page) |
| `reference/build_ktb_reference.py` + `reference/orders.json` | The script and data that rendered the reference (Python + reportlab, Liberation Sans) |

The reference PDF predates two decisions in this spec. First, its grey placeholders are italic, but the app should use regular weight (Macedonian italic Cyrillic letterforms differ), and print them only on request. Second, it has no "Документи по дипломирање" or "Друга уплата" presets.

## Data status (9 Dec 2026)

- Accounts, revenue codes and programme were confirmed by the maintainer from FINKI's instructions. ИКСА (750 den., 723012, UKIM account) is also confirmed by other UKIM faculties' 2026/27 enrolment guides.
- **Needs verification with FINKI before launch:**
  - the 100 den. "електронско запишување и заверување" payment: its slip came from FINKI's old site, and FINKI's current fee page counts e-enrollment under Е-УКИМ
  - the 1000 den. amount for "специфики на студиска програма"
  - the description and amount for "документи по дипломирање"
- The КТБ rules come from the 2024 text of the NBRM instruction (Службен весник 223/2024). The current text (105/2025 + 253/2026) couldn't be downloaded, so re-check any rule that matters against it.
