import { createContext, useContext } from "react";

const russian: Readonly<Record<string, string>> = {
  "Open in split": "Открыть рядом",
  "View details": "Сведения",
  "Customize navigation": "Настроить навигацию",
  Disable: "Отключить",
  "More navigation items": "Другие пункты навигации",
  "Hide from rail": "Скрыть с панели значков",
  "Hide from top list": "Скрыть из верхнего списка",
  "Hide from sidebar": "Скрыть с боковой панели",
  More: "Ещё",
  Home: "Главная",
};

export const LanguageContext = createContext("en");

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslate(): (message: string) => string {
  const language = useLanguage();
  return (message) =>
    language === "ru" ? (russian[message] ?? message) : message;
}
