import { useSyncExternalStore } from "react";

const russian: Readonly<Record<string, string>> = {
  "Prompt actions": "Действия с запросом",
  "Attach files": "Прикрепить файлы",
  Skills: "Навыки",
  Plan: "План",
  Goal: "Цель",
  "Send options": "Параметры отправки",
  Send: "Отправить",
  Queue: "В очередь",
  Steer: "Направить",
  "Collapse prompt box": "Свернуть поле ввода",
  Suggestions: "Подсказки",
  "Start voice input": "Начать голосовой ввод",
  "Stop run": "Остановить выполнение",
  "Uploading attachments...": "Загрузка вложений…",
  "The copied image could not be attached":
    "Не удалось прикрепить скопированное изображение",
  Uploading: "Загрузка",
  Remove: "Удалить",
  "Attached image": "Прикреплённое изображение",
  "Attached media preview": "Просмотр вложения",
  "Untitled thread": "Тред без названия",
  "Close suggestions": "Закрыть подсказки",
  "Updating results": "Обновление результатов",
  "Type to search mentions": "Начните вводить для поиска упоминаний",
  "Searching commands…": "Поиск команд…",
  "Searching mentions…": "Поиск упоминаний…",
  "Failed to load commands": "Не удалось загрузить команды",
  "Failed to load suggestions": "Не удалось загрузить подсказки",
  "No matching mentions": "Упоминаний не найдено",
  "No matching commands": "Команд не найдено",
  parent: "родительский",
  "child thread": "дочерний тред",
  "same parent": "общий родитель",
  "same environment": "то же окружение",
  "same env": "то же окр.",
  Attachments: "Вложения",
  Threads: "Треды",
  Projects: "Проекты",
  Sections: "Разделы",
  Folder: "Папка",
  "Thread storage": "Хранилище треда",
  "Project commands": "Команды проекта",
  "User commands": "Команды пользователя",
};

function subscribeToLanguage(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
}

function readLanguage(): string {
  return document.documentElement.lang || "en";
}

export function useLanguage(): string {
  return useSyncExternalStore(subscribeToLanguage, readLanguage, () => "en");
}

export function translateMessage(message: string, language: string): string {
  return language === "ru" ? (russian[message] ?? message) : message;
}

export function useTranslate(): (message: string) => string {
  const language = useLanguage();
  return (message) => translateMessage(message, language);
}
