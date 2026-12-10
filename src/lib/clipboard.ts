// Copies text, falling back to a hidden textarea where the API is missing.
export const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');

      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- Fallback for browsers without the Clipboard API.
      const ok = document.execCommand('copy');

      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
};
