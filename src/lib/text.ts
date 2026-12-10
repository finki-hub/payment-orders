// Code points of a string. Payment-order text is Cyrillic and Latin without
// combining marks, so code points are the characters the form shows.
export const chars = (text: string): string[] => Array.from(text);

export const charCount = (text: string): number => chars(text).length;
