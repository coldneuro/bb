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
