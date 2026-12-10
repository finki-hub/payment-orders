import type { HTMLAttributes } from 'react';

import type { KtbFieldId } from '@/lib/forms/ktb-order';

import { fieldLabel, ktbLayout } from '@/lib/forms/ktb-layout';
import { t } from '@/lib/i18n';

// Editor configuration for the КТБ: which controls appear, in which section.
// Labels come from the layout file; a new form adds its own field config.

export type EditorControl =
  | 'account'
  | 'amount'
  | 'budgetUser'
  | 'date'
  | 'description'
  | 'digits'
  | 'paymentSystem'
  | 'purposeCode'
  | 'revenueCode'
  | 'text';

export type EditorField = {
  autoComplete?: string;
  control: EditorControl;
  hint?: string;
  id: KtbFieldId;
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
};

export type EditorSection = {
  collapsible: boolean;
  fields: EditorField[];
  hint?: string;
  id: 'dates' | 'payee' | 'payer' | 'payment';
  title: string;
};

const e = t.editor;

export const ktbEditorSections: readonly EditorSection[] = [
  {
    collapsible: false,
    fields: [
      {
        autoComplete: 'name',
        control: 'text',
        hint: e.payerNameHint,
        id: 'payerName',
        maxLength: 140,
      },
      {
        autoComplete: 'off',
        control: 'digits',
        hint: e.payerTaxIdHint,
        id: 'payerTaxId',
        inputMode: 'numeric',
        maxLength: 20,
      },
      {
        autoComplete: 'off',
        control: 'account',
        hint: e.payerAccountHint,
        id: 'payerAccount',
        inputMode: 'numeric',
        maxLength: 30,
      },
    ],
    id: 'payer',
    title: e.sections.payer,
  },
  {
    collapsible: false,
    fields: [
      {
        autoComplete: 'off',
        control: 'amount',
        id: 'amount',
        inputMode: 'decimal',
        maxLength: 20,
      },
      { autoComplete: 'off', control: 'description', id: 'description' },
      {
        autoComplete: 'off',
        control: 'purposeCode',
        id: 'purposeCode',
        maxLength: 4,
      },
    ],
    id: 'payment',
    title: e.sections.payment,
  },
  {
    collapsible: true,
    fields: [
      { autoComplete: 'off', control: 'text', id: 'payeeName', maxLength: 140 },
      {
        autoComplete: 'off',
        control: 'account',
        id: 'payeeAccount',
        inputMode: 'numeric',
        maxLength: 30,
      },
      {
        autoComplete: 'off',
        control: 'budgetUser',
        id: 'budgetUserAccount',
        inputMode: 'numeric',
        maxLength: 25,
      },
      {
        autoComplete: 'off',
        control: 'revenueCode',
        id: 'revenueCode',
        inputMode: 'numeric',
        maxLength: 6,
      },
      { autoComplete: 'off', control: 'text', id: 'programme', maxLength: 2 },
      {
        autoComplete: 'off',
        control: 'digits',
        id: 'collectionAccount',
        inputMode: 'numeric',
        maxLength: 15,
      },
    ],
    hint: e.sections.payeeHint,
    id: 'payee',
    title: e.sections.payee,
  },
  {
    collapsible: true,
    fields: [
      {
        autoComplete: 'off',
        control: 'date',
        hint: e.dateHint,
        id: 'submissionDate',
        inputMode: 'numeric',
        maxLength: 10,
      },
      {
        autoComplete: 'off',
        control: 'date',
        hint: e.executionDateHint,
        id: 'executionDate',
        inputMode: 'numeric',
        maxLength: 10,
      },
      { control: 'paymentSystem', id: 'paymentSystem' },
    ],
    id: 'dates',
    title: e.sections.dates,
  },
];

// Programme has no label of its own on the form; the editor needs one.
export const EDITOR_LABEL_OVERRIDES: Partial<Record<KtbFieldId, string>> = {
  programme: e.labels.programme,
  revenueCode: e.labels.revenueCode,
};

export const PAYMENT_SYSTEMS = ['КИБС', 'МИПС'] as const;

// The label a field has in the editor: the official form label, or an
// override for fields the form leaves unlabelled.
export const editorLabel = (id: KtbFieldId): string =>
  EDITOR_LABEL_OVERRIDES[id] ?? fieldLabel(ktbLayout, id);
