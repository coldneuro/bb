import { createContext, useContext } from "react";

const russian: Readonly<Record<string, string>> = {
  Threads: "Треды",
  Projects: "Проекты",
  Pinned: "Закреплённые",
  Rename: "Переименовать",
  Remove: "Удалить",
  Organize: "Группировка",
  "Sort by": "Сортировка",
  Filter: "Фильтр",
  Back: "Назад",
  "New section": "Новый раздел",
  "Keep at least one filter selected": "Оставьте хотя бы один фильтр",
  Active: "Активные",
  Archived: "Архивные",
  "Empty projects": "Пустые проекты",
  Sections: "Разделы",
  Groups: "Группы",
  "By project": "По проектам",
  "By machine": "По машинам",
  Custom: "Вручную",
  "By environment": "По окружениям",
  "By read status": "По прочтению",
  Rows: "Строки",
  "Provider icons": "Значки провайдеров",
  Metadata: "Метаданные",
  Sort: "Сортировка",
  "Updated at": "По обновлению",
  "Created at": "По созданию",
  Alphabetical: "По алфавиту",
  Ascending: "По возрастанию",
  Descending: "По убыванию",
  "Project settings": "Настройки проекта",
  "No threads": "Нет тредов",
  "Threads unavailable": "Треды недоступны",
  "Hide from list": "Скрыть из списка",
  "Customize list": "Настроить список",
  "Customize actions": "Настроить действия",
  "Row actions": "Действия в строке",
  "Row action": "Действие в строке",
  Done: "Готово",
  Empty: "Пусто",
  Hide: "Скрыть",
  Archive: "Архивировать",
  "New thread in environment": "Новый тред в окружении",
  "Environment actions": "Действия с окружением",
  "Remove section?": "Удалить раздел?",
  "Threads in this section will move back to Threads.":
    "Треды из этого раздела вернутся в «Треды».",
  "Remove section": "Удалить раздел",
  "Load more threads": "Загрузить ещё треды",
  "Loading…": "Загрузка…",
  "Retry loading": "Повторить загрузку",
  "Archived threads unavailable": "Архивные треды недоступны",
  "Loading archived threads…": "Загрузка архивных тредов…",
  "Load more archived threads": "Загрузить ещё архивные треды",
  "Show more": "Показать ещё",
  "Create a section for threads.": "Создайте раздел для тредов.",
  "Section name": "Название раздела",
  "Section name cannot be empty.": "Название раздела не может быть пустым.",
  "Create section": "Создать раздел",
  "Move to section": "Переместить в раздел",
  "Failed to unpin thread.": "Не удалось открепить тред.",
  "Failed to unpin and move thread.":
    "Не удалось открепить и переместить тред.",
  "Failed to move thread.": "Не удалось переместить тред.",
  "Failed to move threads.": "Не удалось переместить треды.",
};

export function translateMessage(
  message: string,
  language: string | undefined,
): string {
  return language === "ru" ? (russian[message] ?? message) : message;
}

export const LanguageContext = createContext("en");

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslate(): (message: string) => string {
  const language = useLanguage();
  return (message) => translateMessage(message, language);
}
