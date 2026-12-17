# bb RU 0.52.0 для Windows

Экспериментальная локализованная сборка на базе BB Desktop 0.52.0. Переведены общие настройки, основные элементы боковой панели, часть действий с проектами и тредами и нативные меню Windows. Поле ввода сообщения и часть подписей плагинов пока на английском.

1. Скачайте `bb-ru-0.52.0-x64.exe` из раздела Releases этого форка.
2. Установите и откройте **bb RU**.
3. Выберите **Settings → General → Language → Русский**. Переключение действует сразу.

Сборка использует собственный каталог данных `%USERPROFILE%\.bb-ru`. Для установки новой версии скачайте её из этого форка. Автоматическое обновление отключено. Исходный проект распространяется под лицензией [MIT](LICENSE).

## Сборка установщика

На Windows с Node.js 22.19.0 или новее в ветке Node 22, pnpm 12.26.0 и Git for Windows выполните в PowerShell:

```powershell
pnpm install --frozen-lockfile
$env:BB_DESKTOP_RUSSIAN_BUILD = '1'
pnpm exec turbo run desktop:build:win --filter=@bb/desktop --output-logs=new-only
```

Установщик появится в `apps/desktop/release`. За основу переключателя языка взят [прототип из задачи #3721](https://github.com/get-bb/bb/issues/3721).
