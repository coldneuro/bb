import { say } from "./native-text.js";
import { ipcMain, type BrowserWindow } from "electron";
import { escapeHtmlText } from "@bb/text-utils";
import {
  createDesktopDialogWindow,
  DESKTOP_DIALOG_BASE_CSS,
  showDesktopDialogHtml,
} from "./desktop-dialog-window.js";
import {
  BB_DESKTOP_EXISTING_SERVER_DIALOG_CHOOSE_CHANNEL,
  existingServerDialogChooseRequestSchema,
} from "./existing-server-dialog-ipc.js";
import type { ForeignRuntimeDetails } from "./foreign-runtime.js";
import { BUILTIN_SERVER_NAME } from "./server-target.js";

type ExistingServerDialogChoice = "connect" | "quit" | "replace";

interface OpenExistingServerDialogArgs {
  details: ForeignRuntimeDetails | null;
  parentWindow: BrowserWindow | null;
  preloadPath: string;
  serverUrl: string;
}

interface DetailRow {
  label: string;
  value: string;
}

export function formatStartedAt(startedAt: string, now: Date): string {
  const started = new Date(startedAt);
  if (Number.isNaN(started.getTime())) {
    return startedAt;
  }

  const elapsedMinutes = Math.floor(
    (now.getTime() - started.getTime()) / 60_000,
  );
  if (elapsedMinutes < 1) {
    return say("just now", "только что");
  }
  if (elapsedMinutes < 60) {
    return say(`${elapsedMinutes} min ago`, `${elapsedMinutes} мин назад`);
  }
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) {
    return say(`${elapsedHours} h ago`, `${elapsedHours} ч назад`);
  }
  const elapsedDays = Math.floor(elapsedHours / 24);
  return say(`${elapsedDays} d ago`, `${elapsedDays} дн. назад`);
}

export function formatSurface(surface: string): string {
  return surface === "desktop"
    ? say("the bb desktop app", "приложение bb")
    : say("a terminal", "терминал");
}

function buildDetailRows(args: {
  details: ForeignRuntimeDetails | null;
  now: Date;
  serverUrl: string;
}): DetailRow[] {
  const rows: DetailRow[] = [
    { label: say("Address", "Адрес"), value: args.serverUrl },
  ];
  if (args.details === null) {
    return rows;
  }
  rows.push(
    { label: say("Data", "Данные"), value: args.details.dataDir },
    { label: say("Version", "Версия"), value: args.details.version },
    {
      label: say("Started", "Запущен"),
      value: say(
        `${formatStartedAt(args.details.startedAt, args.now)} by ${formatSurface(args.details.surface)} (pid ${String(args.details.pid)})`,
        `${formatStartedAt(args.details.startedAt, args.now)}, через ${formatSurface(args.details.surface)} (pid ${String(args.details.pid)})`,
      ),
    },
  );
  return rows;
}

interface RenderExistingServerDialogHtmlArgs {
  details: ForeignRuntimeDetails | null;
  now: Date;
  serverUrl: string;
}

export function renderExistingServerDialogHtml(
  args: RenderExistingServerDialogHtmlArgs,
): string {
  const rows = buildDetailRows({
    details: args.details,
    now: args.now,
    serverUrl: args.serverUrl,
  });
  const detailHtml = rows
    .map(
      (row) =>
        `<div class="row"><span>${escapeHtmlText(row.label)}</span><code>${escapeHtmlText(
          row.value,
        )}</code></div>`,
    )
    .join("\n      ");
  const canReplace = args.details !== null;
  const replaceButtonHtml = canReplace
    ? `<button type="button" data-choice="replace">${say("Quit other bb", "Закрыть другой bb")}</button>`
    : "";
  const replaceWarningHtml = canReplace
    ? `<p class="warning">${say("If you stop the running copy, its agent threads stop too.", "Если остановить работающую копию, её треды с агентами тоже остановятся.")}</p>`
    : "";
  const introText = canReplace
    ? say(
        "This app can use the copy that is already running, or you can stop it and start a new one.",
        "Приложение может использовать уже работающую копию, или вы можете остановить её и запустить новую.",
      )
    : say(
        "This app can use the copy that is already running. bb cannot identify that copy, so it cannot stop it for you.",
        "Приложение может использовать уже работающую копию. bb не может определить эту копию, поэтому не сможет остановить её за вас.",
      );

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <title>${say("bb is already running", "bb уже запущен")}</title>
  <style>
${DESKTOP_DIALOG_BASE_CSS}

    .details {
      border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
      border-radius: 6px;
      padding: 8px 10px;
    }

    .row {
      display: flex;
      font-size: 12px;
      gap: 10px;
      line-height: 1.6;
    }

    .row span {
      color: color-mix(in srgb, CanvasText 55%, transparent);
      flex: 0 0 62px;
    }

    .row code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      overflow-wrap: anywhere;
    }

    .warning {
      margin: 12px 0 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 14px;
    }

    button[data-choice="connect"] {
      background: AccentColor;
      border-color: AccentColor;
      color: AccentColorText;
    }
  </style>
</head>
<body>
  <h1>${say(`bb is already running on ${BUILTIN_SERVER_NAME}`, "bb уже запущен на этом компьютере")}</h1>
  <p>${introText}</p>
  <div class="details">
      ${detailHtml}
  </div>
  ${replaceWarningHtml}
  <div class="actions">
    <button type="button" data-choice="quit">${say("Quit this bb", "Закрыть этот bb")}</button>
    ${replaceButtonHtml}
    <button type="button" data-choice="connect">${say("Connect", "Подключиться")}</button>
  </div>
</body>
</html>`;
}

export function openExistingServerDialog(
  args: OpenExistingServerDialogArgs,
): Promise<ExistingServerDialogChoice> {
  const dialogWindow = createDesktopDialogWindow({
    parentWindow: args.parentWindow,
    preloadPath: args.preloadPath,
    title: say("bb is already running", "bb уже запущен"),
    width: 460,
  });

  return new Promise<ExistingServerDialogChoice>((resolvePromise) => {
    let settled = false;

    function finish(choice: ExistingServerDialogChoice): void {
      if (settled) {
        return;
      }
      settled = true;
      ipcMain.removeListener(
        BB_DESKTOP_EXISTING_SERVER_DIALOG_CHOOSE_CHANNEL,
        handleChoose,
      );
      if (!dialogWindow.isDestroyed()) {
        dialogWindow.close();
      }
      resolvePromise(choice);
    }

    function handleChoose(
      event: { sender: { id: number } },
      payload: unknown,
    ): void {
      if (event.sender.id !== dialogWindow.webContents.id) {
        return;
      }
      const parsed = existingServerDialogChooseRequestSchema.safeParse(payload);
      if (!parsed.success) {
        return;
      }
      finish(parsed.data.choice);
    }

    ipcMain.on(BB_DESKTOP_EXISTING_SERVER_DIALOG_CHOOSE_CHANNEL, handleChoose);
    dialogWindow.on("closed", () => {
      finish("quit");
    });

    showDesktopDialogHtml(
      dialogWindow,
      renderExistingServerDialogHtml({
        details: args.details,
        now: new Date(),
        serverUrl: args.serverUrl,
      }),
    );
  });
}
