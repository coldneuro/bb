import { i18n } from "@lingui/core";
import { messages as enMessages } from "../../locales/en/messages.po";
import { DEFAULT_APP_LANGUAGE, type AppLanguage } from "./locales";

i18n.load("en", enMessages);
i18n.activate(DEFAULT_APP_LANGUAGE);

export { i18n };

let requestedLanguage: AppLanguage = DEFAULT_APP_LANGUAGE;

export async function activateLanguage(language: AppLanguage): Promise<void> {
  requestedLanguage = language;
  if (language === "ru" && i18n.locale !== "ru") {
    const { messages } = await import("../../locales/ru/messages.po");
    i18n.load("ru", messages);
  }
  if (language !== requestedLanguage) return;
  i18n.activate(language);
  if (typeof document !== "undefined") document.documentElement.lang = language;
}
