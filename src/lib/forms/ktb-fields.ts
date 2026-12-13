import type { HTMLAttributes } from 'react';

import type { KtbFieldId, KtbOrder } from '@/lib/forms/ktb-order';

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
  simple?: SimpleVisibility;
};

export type EditorSection = {
  collapsible: boolean;
  fields: EditorField[];
  hint?: string;
  id: 'dates' | 'payee' | 'payer' | 'payment';
  title: string;
};

// When the field shows without advanced mode: always, only when the preset
// leaves it empty, or (undefined) only in advanced mode.
export type SimpleVisibility = 'always' | 'whenPresetEmpty';

// Built on each call, so the hints and titles follow the current language.
export const ktbEditorSections = (): readonly EditorSection[] => {
  const e = t.editor;

  return [
    {
      collapsible: false,
      fields: [
        {
          autoComplete: 'name',
          control: 'text',
          hint: e.payerNameHint,
          id: 'payerName',
          maxLength: 140,
          simple: 'always',
        },
        {
          autoComplete: 'off',
          control: 'digits',
          hint: e.payerTaxIdHint,
          id: 'payerTaxId',
          inputMode: 'numeric',
          maxLength: 20,
          simple: 'always',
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
          simple: 'whenPresetEmpty',
        },
        {
          autoComplete: 'off',
          control: 'description',
          id: 'description',
          simple: 'whenPresetEmpty',
        },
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
        {
          autoComplete: 'off',
          control: 'text',
          id: 'payeeName',
          maxLength: 140,
        },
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
};

// Programme has no label of its own on the form; the editor needs one.
const editorLabelOverride = (id: KtbFieldId): string | undefined => {
  if (id === 'programme') return t.editor.labels.programme;
  if (id === 'revenueCode') return t.editor.labels.revenueCode;

  return undefined;
};

export const PAYMENT_SYSTEMS = ['КИБС', 'МИПС'] as const;

// The label a field has in the editor: the official form label, or an
// override for fields the form leaves unlabelled.
export const editorLabel = (id: KtbFieldId): string =>
  t.fieldLabels?.[id] ?? editorLabelOverride(id) ?? fieldLabel(ktbLayout, id);

// amountVaries: the preset works the amount out from choices the student
// makes, so simple mode keeps the amount (and those choices) in view.
const isSimpleField = (
  field: EditorField,
  base: KtbOrder,
  amountVaries: boolean,
): boolean =>
  field.simple === 'always' ||
  (field.simple === 'whenPresetEmpty' &&
    (base[field.id].trim() === '' || (field.id === 'amount' && amountVaries)));

// The sections and fields the editor shows. Without advanced mode only what
// the student has to type is left; the preset (base) fills in the rest.
// What decides which fields the editor shows.
export type EditorView = {
  advanced: boolean;
  amountVaries?: boolean;
  base: KtbOrder;
};

export const visibleEditorSections = ({
  advanced,
  amountVaries = false,
  base,
}: EditorView): EditorSection[] =>
  advanced
    ? [...ktbEditorSections()]
    : ktbEditorSections()
        .map((section) => ({
          ...section,
          collapsible: false,
          fields: section.fields.filter((field) =>
            isSimpleField(field, base, amountVaries),
          ),
        }))
        .filter((section) => section.fields.length > 0);

export const isVisibleField = (id: KtbFieldId, view: EditorView): boolean =>
  visibleEditorSections(view).some((section) =>
    section.fields.some((field) => field.id === id),
  );
