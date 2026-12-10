# Other new forms (out of scope for v1)

These are listed so the form model stays generic. Their layouts are **not** measured yet. Before adding one, measure it from the KB guide images (https://www.kb.mk/content/Vodic-novi-platni-nalozi.pdf: ВГ p.4, ПГ p.7, КТД p.9) into a new `*-layout.json`, the same way as `ktb-layout.json`.

Shared rules: `MK07` + 15-digit accounts; amounts right-aligned with `*` guards; dates ДДММГГГГ; a description of up to 140 characters with a 4-character Шифра box at the end of its first row; title bold in the top-right corner; the bank-info box top-left; black-and-white.

## КТД – Кредитен трансфер во денари (replaces ПП30)
Left: Наименување на плаќачот · Платежна сметка на плаќачот (MK07…) · Опис на плаќањето (информација од плаќачот за примачот) + Шифра · Датум на поднесувањето · Потпис на плаќачот.
Right: Наименување на примачот · Платежна сметка на примачот (MK07…) · Валута (MKD fixed) · Износ · Назив на платниот систем · Датум (валута) на извршувањето · Место за заверка на платниот налог.
Description order: повик на број – одобрување, then задолжување, then цел на дознака. Not for non-resident payers or payees, and not for payments to budget users (those use КТБ).

## ВГ – Внесување готовина (replaces ПП10)
Left: Наименување на внесувачот · ЕМБГ или друг број за идентификација на внесувачот · Број на документот за идентификација на внесувачот · Опис на внесувањето готовина + Шифра · Потпис на внесувачот.
Right: Наименување на примачот · Платежна сметка на примачот (MK07…) · Валута · Износ · Држава на нерезидентот · Датум на поднесувањето · Место за заверка на налогот.

## ПГ – Повлекување готовина (replaces ПП40)
Left: Наименување на имателот на платежната сметка · Платежна сметка на имателот (MK07…) · Опис на повлекувањето готовина + Шифра · Датум на поднесувањето · Потпис на имателот на платежната сметка.
Right: Наименување на примачот на готовината · Валута · Износ · ЕМБГ или друг број за идентификација на примачот · Број на документот за идентификација на примачот на готовината · Држава на нерезидентот · Потпис на примачот на готовината · Место за заверка на налогот.

## Not planned
ЗКТ (payroll batches) and КТС (cross-border and non-resident payments) are for companies and banks, not students.
