import type { AppLanguage } from "@bb/domain";

let nativeLanguage: AppLanguage = "en";

export function setNativeLanguage(language: AppLanguage): void {
  nativeLanguage = language;
}

export function say(english: string, russian: string): string {
  return nativeLanguage === "ru" ? russian : english;
}

const russianPluralRules = new Intl.PluralRules("ru");

export function russianPlural(
  count: number,
  forms: { one: string; few: string; many: string },
): string {
  const category = russianPluralRules.select(count);
  return category === "one" || category === "few"
    ? forms[category]
    : forms.many;
}
