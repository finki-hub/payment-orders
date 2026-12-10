import codesJson from '@/data/purpose-codes.json';

export type PurposeCode = {
  code: string;
  group: string;
  name_en: string;
  name_mk: null | string;
  oldCodes?: string[];
  suggestedFor?: string;
};

export type PurposeCodesFile = { codes: PurposeCode[]; pattern: string };

export const purposeCodesData = codesJson as PurposeCodesFile;
export const purposeCodes: readonly PurposeCode[] = purposeCodesData.codes;

// Macedonian name when known, otherwise the English one. Never invented.
export const purposeCodeName = (code: PurposeCode): string =>
  code.name_mk ?? code.name_en;

// Suggestions match the start of the code or any part of its name.
export const filterPurposeCodes = (
  query: string,
  codes: readonly PurposeCode[] = purposeCodes,
): PurposeCode[] => {
  const needle = query.trim().toLowerCase();

  return needle.length === 0
    ? [...codes]
    : codes.filter(
        (code) =>
          code.code.toLowerCase().startsWith(needle) ||
          purposeCodeName(code).toLowerCase().includes(needle) ||
          code.name_en.toLowerCase().includes(needle),
      );
};
