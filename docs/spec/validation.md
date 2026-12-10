# Validation and formatting rules (with test vectors)

Every rule here becomes a pure function in `src/lib/` with Vitest tests that use the vectors below. Validation **warns, it never blocks printing**: a student can always print what they typed, but every problem is shown next to its field and summarised above the Print button.

## Payment accounts with the MK07 prefix (payer, payee)

- The form prints `MK07` as a fixed prefix, followed by the existing 15-digit account (3-digit bank code + 10 digits + 2 national check digits). Together they form a 19-character IBAN.
- Input: accept digits only, but tolerate pasted spaces, dashes, and a leading `MK07` or `MK 07` (strip them). Store the 15 digits.
- Check: the IBAN `MK07` + 15 digits must satisfy ISO 7064 mod 97-10 (move the first 4 characters to the end, convert letters to numbers A=10…Z=35, and the remainder mod 97 must be 1). For a correct Macedonian account the check digits are always 07, so a failure means a typo in the account.

| 15 digits | Expected |
| --- | --- |
| `100000000063095` (Treasury) | valid |
| `250120000058984` | valid |
| `100000000063096` | invalid (last digit changed) |
| `300000000211222` | invalid |

## Budget-user account (Платежна сметка на буџетскиот корисник)

- Exactly 15 digits, printed **without** an MK07 prefix.
- **Do not** apply the IBAN check: Treasury budget-user accounts use a different structure (10 digits + 3-digit unit `788` + 2-digit user) and do not pass it. For example, both of these are correct but fail mod 97 as MK07:
  - `160016170078813` (ФИНКИ)
  - `160010368978818` (УКИМ)
- Accept input with spaces or dashes, such as `1600161700 788 13`, and strip them.

## Уплатна сметка

- Optional. When present, exactly 11 digits, printed in three boxes split 3 / 3 / 5.

## Приходна шифра и програма

- Revenue code: exactly 6 digits. Programme: exactly 2 characters `[0-9A-Z]`. The rule calls this "a value of eight characters".

## Шифра (purpose code)

- 4 characters, Latin letters, or Latin letters and digits: `^(?=.*[A-Z])[A-Z0-9]{4}$`, upper-cased on input.
- Optional on КТБ. **When the payer is a natural person, the bank enters the code** from the payer's description (NBRM instruction, КТБ rules). So the app labels the preset's code as a suggestion ("Предлог: STDY") and lets the student clear it.
- Suggestions come from `purpose-codes.json`, but any code matching the pattern is accepted.

## Даночен број на плаќачот (ЕМБГ for students)

- Students enter their ЕМБГ (13 digits). Legal entities would enter an ЕДБ, which is out of scope for v1, so accept 13 digits and warn otherwise.
- ЕМБГ checksum (warn only): digits d1..d13,
  `s = 7(d1+d7) + 6(d2+d8) + 5(d3+d9) + 4(d4+d10) + 3(d5+d11) + 2(d6+d12)`,
  `m = 11 − (s mod 11)`, and if `m > 9` then `m = 0`. It is valid when `d13 = m`.

| ЕМБГ (synthetic) | Expected |
| --- | --- |
| `0101990450006` | valid |
| `1503005451235` | valid |
| `3112999412347` | valid |
| `0101990450007` | invalid checksum |

## Износ (amount)

- Input: accept `750`, `750,00`, `750.00`, `1.000,00`, `1 000,00`, `1.000` and `1000.5`. A `.` or `,` followed by one or two final digits is the decimal separator, and separators followed by exactly three digits are thousands separators (so `1.000` = 1000 and `1000.5` = 1000,50). Normalise to an integer number of deni (cents). Reject negatives and more than 2 decimals.
- Print format: decimal comma, exactly two decimals, **no spaces or thousands separators**, right-aligned in the box, with the empty space before it guarded by asterisks. Use `**` followed by the number, as the FINKI slips and the reference PDF do.
  - `750` → `**750,00`
  - `1000.5` → `**1000,50`
  - `1.000,00` → `**1000,00`
- An empty amount prints nothing (the student writes it by hand).

## Опис на плаќањето

- Max **140 characters including spaces** (show a live counter, and warn above 140).
- For КТБ, the content order is: reference number for the debit side (повикување на број – задолжување), if any, then the purpose text.
- Rendering: wrap by words into 3 rows. Row 1 is narrower (it stops where the Шифра cells start). Shrink the font down to a minimum (~14px canvas) before truncating, and never cut text silently: if it still overflows, show a warning.

## Dates

- `Датум на поднесувањето` and `Датум (валута) на извршувањето`: printed as `ДДММГГГГ` with no separators (for example `09122026`). Both are optional; leave them blank by default so students can hand-write them. Offer a "Денес" button.
- If the execution date is empty, the bank treats it as equal to the submission date.

## Назив на платниот систем

- Optional select: empty (default), `КИБС`, `МИПС`. The bank normally decides. Before shipping, verify these short names against the NBRM register of payment-system operators.
