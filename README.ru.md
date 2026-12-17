# bb RU 0.52.0 для Windows x64

Экспериментальная сборка BB с русскими общими настройками, основной боковой панелью, меню тредов и нативными меню Windows. Поле ввода и часть подписей плагинов пока на английском.

1. [Скачайте установщик](https://github.com/coldneuro/bb/releases/download/bb-ru-0.52.0-r1/bb-ru-0.52.0-x64.exe) и запустите его, затем откройте **bb RU**.
2. Выберите **Settings → General → Language → Русский** или нажмите **RU** внизу боковой панели.

У сборки свой каталог данных `%USERPROFILE%\.bb-ru`. Автообновление отключено. Свежие сборки, SHA-256 и сведения о подписи установщика доступны в [релизах форка](https://github.com/coldneuro/bb/releases).

## Сборка из исходников

Нужны Node.js 22.19.0 или новее в ветке 22, pnpm 12.26.0 и Git for Windows.

```powershell
pnpm install --frozen-lockfile
$env:BB_DESKTOP_RUSSIAN_BUILD = '1'
pnpm exec turbo run desktop:build:win --filter=@bb/desktop --output-logs=new-only
```

Готовый `.exe` находится в `apps/desktop/release`. [Прототип #3721](https://github.com/get-bb/bb/issues/3721) · [Лицензия MIT](LICENSE)
