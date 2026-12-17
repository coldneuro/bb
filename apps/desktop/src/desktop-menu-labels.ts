import type { AppLanguage } from "@bb/domain";

const russianMenuLabels: Readonly<Record<string, string>> = {
  "No Spelling Suggestions": "Нет вариантов исправления",
  "Open in Browser": "Открыть в браузере",
  "Copy Link": "Скопировать ссылку",
  "Copy Image": "Скопировать изображение",
  "Save Image As…": "Сохранить изображение как…",
  "Local Logs": "Локальные журналы",
  "New Tab": "Новая вкладка",
  "Reopen Closed Tab": "Открыть закрытую вкладку",
  "New Thread": "Новый тред",
  "New Window": "Новое окно",
  "Close Window": "Закрыть окно",
  "Settings…": "Настройки…",
  "View License": "Лицензия",
  "How to Uninstall bb": "Как удалить bb",
  "Toggle Developer Tools": "Инструменты разработчика",
  "Desktop Settings": "Настройки приложения",
  Server: "Сервер",
  "Edit Server…": "Изменить сервер…",
  "Add Server…": "Добавить сервер…",
  File: "Файл",
  Edit: "Правка",
  View: "Вид",
  Reload: "Обновить",
  "Force Reload": "Обновить без кеша",
  "Actual Size": "Фактический размер",
  "Zoom In": "Увеличить",
  "Zoom Out": "Уменьшить",
  Window: "Окно",
  "Sign in to bb Connect…": "Войти в bb Connect…",
  "Sign in to bb Connect again…": "Снова войти в bb Connect…",
};

const russianRoleLabels = {
  quit: "Выход",
  services: "Службы",
  hide: "Скрыть",
  hideOthers: "Скрыть остальные",
  unhide: "Показать все",
  undo: "Отменить",
  redo: "Повторить",
  cut: "Вырезать",
  copy: "Копировать",
  paste: "Вставить",
  delete: "Удалить",
  selectAll: "Выбрать всё",
  togglefullscreen: "Полноэкранный режим",
  minimize: "Свернуть",
  zoom: "Масштабировать",
  front: "На передний план",
  help: "Справка",
};

export function menuLabel(
  language: AppLanguage | undefined,
  label: string,
): string {
  return language === "ru" ? (russianMenuLabels[label] ?? label) : label;
}

export function roleLabel(
  language: AppLanguage | undefined,
  role: keyof typeof russianRoleLabels,
): { label?: string } {
  return language === "ru" ? { label: russianRoleLabels[role] } : {};
}
