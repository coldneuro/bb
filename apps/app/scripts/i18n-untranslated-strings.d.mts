export function findHardcodedStrings(path: string, text: string): string[];
export function findMissingDictionaryKeys(
  dictionaryText: string,
  files: readonly { path: string; text: string }[],
): string[];
export function diffStrings(
  baseline: readonly string[],
  current: readonly string[],
): string[];
export function checkUntranslatedStrings(): string[];
