import { menuLabel, roleLabel } from "./desktop-menu-labels.js";
import type { AppLanguage } from "@bb/domain";
import {
  app,
  Menu,
  shell,
  type BaseWindow,
  type MenuItemConstructorOptions,
} from "electron";
import {
  bbDesktopConnectSignInLabel,
  type BbDesktopZoomCommand,
} from "@bb/desktop-contract";
import type { ApplicationMenuAccelerators } from "./desktop-menu-shortcuts.js";
import { builtinServerName } from "./server-target.js";
import type { ConnectServerSyncSkipReason } from "./connect-server-sync.js";

const LOCAL_LOGS_MENU_LABEL = "Local Logs";
const OPEN_NEW_TAB_MENU_LABEL = "New Tab";
const REOPEN_CLOSED_TAB_MENU_LABEL = "Reopen Closed Tab";
const NEW_THREAD_MENU_LABEL = "New Thread";
const NEW_WINDOW_MENU_LABEL = "New Window";
const CLOSE_WINDOW_MENU_LABEL = "Close Window";
const OPEN_SETTINGS_MENU_LABEL = "Settings…";
const VIEW_LICENSE_MENU_LABEL = "View License";
const LICENSE_URL = "https://github.com/get-bb/bb/blob/main/LICENSE";
const UNINSTALL_MENU_LABEL = "How to Uninstall bb";
const UNINSTALL_URL = "https://getbb.app/uninstall";
const TOGGLE_DEVELOPER_TOOLS_MENU_LABEL = "Toggle Developer Tools";
const TOGGLE_DEVELOPER_TOOLS_ACCELERATOR = "Command+Option+I";
const DESKTOP_SETTINGS_MENU_LABEL = "Desktop Settings";
const SERVER_MENU_LABEL = "Server";
const DESKTOP_SETTINGS_SERVER_MENU_ITEM_ID = "bb-desktop-settings-server-menu";
const WINDOW_SERVER_MENU_ITEM_ID = "bb-server-menu";
const SERVER_MENU_ITEM_IDS = [
  DESKTOP_SETTINGS_SERVER_MENU_ITEM_ID,
  WINDOW_SERVER_MENU_ITEM_ID,
];
export const SET_SERVER_URL_MENU_LABEL = "Edit Server…";

interface ApplicationMenuServerItem {
  checked: boolean;
  id: string;
  name: string;
}

export interface InstallApplicationMenuArgs {
  accelerators: ApplicationMenuAccelerators;
  language?: AppLanguage;
  isMac: boolean;
  showBuiltinServer: boolean;
  toggleBuiltinServer(): void;
  openAbout(): void;
  openNewTab(): void;
  openNewThread(): void;
  openSettings(): void;
  reopenClosedTab(): void;
  reloadWindow(
    browserWindow: BaseWindow | undefined,
    ignoreCache: boolean,
  ): void;
  zoomFocusedPage(command: BbDesktopZoomCommand): void;
  closeWindowOrSideTab(browserWindow: BaseWindow | undefined): void;
  createNewWindow(): void;
  openLocalLogs(): void;
  selectServer(serverId: string): void;
  setServerUrl(): void;
  signInToConnect(): void;
  addServer(): void;
  onServerMenuWillShow?: () => void;
  servers: ApplicationMenuServerItem[];
  connectServersSkipReason: ConnectServerSyncSkipReason | null;
}

function createLocalLogsMenuItems(
  args: InstallApplicationMenuArgs,
): MenuItemConstructorOptions[] {
  return [
    { type: "separator" },
    {
      label: menuLabel(args.language, LOCAL_LOGS_MENU_LABEL),
      click() {
        args.openLocalLogs();
      },
    },
  ];
}

export type ServerMenuArgs = Pick<
  InstallApplicationMenuArgs,
  | "isMac"
  | "language"
  | "showBuiltinServer"
  | "toggleBuiltinServer"
  | "addServer"
  | "connectServersSkipReason"
  | "selectServer"
  | "servers"
  | "setServerUrl"
  | "signInToConnect"
>;

export function createServerMenuItems(
  args: ServerMenuArgs,
): MenuItemConstructorOptions[] {
  const serverItems: MenuItemConstructorOptions[] = args.servers.map(
    (server) => ({
      checked: server.checked,
      click() {
        args.selectServer(server.id);
      },
      label: server.name,
      type: "radio" as const,
    }),
  );
  const signInLabel = bbDesktopConnectSignInLabel(
    args.connectServersSkipReason,
  );
  return [
    ...serverItems,
    { type: "separator" },
    ...(signInLabel === null
      ? []
      : [
          {
            label: menuLabel(args.language, signInLabel),
            click() {
              args.signInToConnect();
            },
          },
        ]),
    {
      label: menuLabel(args.language, "Add Server…"),
      click() {
        args.addServer();
      },
    },
    {
      enabled: args.servers.some(
        (server) =>
          server.checked &&
          (server.id.startsWith("custom:") || server.id.startsWith("connect:")),
      ),
      label: menuLabel(args.language, SET_SERVER_URL_MENU_LABEL),
      click() {
        args.setServerUrl();
      },
    },
    { type: "separator" },
    {
      checked: args.showBuiltinServer,
      enabled: !args.servers.some(
        (server) => server.id === "builtin" && server.checked,
      ),
      label:
        args.language === "ru"
          ? args.isMac
            ? "Показывать этот Mac"
            : "Показывать этот компьютер"
          : `Show ${builtinServerName(args.isMac ? "darwin" : "linux")}`,
      type: "checkbox",
      click() {
        args.toggleBuiltinServer();
      },
    },
  ];
}

export function buildApplicationMenuTemplate(
  args: InstallApplicationMenuArgs,
): MenuItemConstructorOptions[] {
  return [
    {
      label: app.name,
      submenu: [
        {
          label:
            args.language === "ru"
              ? `О программе ${app.name}`
              : `About ${app.name}`,
          click() {
            args.openAbout();
          },
        },
        { type: "separator" },
        {
          accelerator: args.accelerators.openSettings,
          click() {
            args.openSettings();
          },
          label: menuLabel(args.language, OPEN_SETTINGS_MENU_LABEL),
        },
        {
          label: menuLabel(args.language, DESKTOP_SETTINGS_MENU_LABEL),
          submenu: [
            {
              id: DESKTOP_SETTINGS_SERVER_MENU_ITEM_ID,
              label: menuLabel(args.language, SERVER_MENU_LABEL),
              submenu: createServerMenuItems(args),
            },
          ],
        },
        { type: "separator" },
        ...(args.isMac
          ? [
              {
                role: "services" as const,
                ...roleLabel(args.language, "services"),
              },
              { type: "separator" as const },
              { role: "hide" as const, ...roleLabel(args.language, "hide") },
              {
                role: "hideOthers" as const,
                ...roleLabel(args.language, "hideOthers"),
              },
              {
                role: "unhide" as const,
                ...roleLabel(args.language, "unhide"),
              },
              { type: "separator" as const },
            ]
          : []),
        { role: "quit", ...roleLabel(args.language, "quit") },
      ],
    },
    {
      label: menuLabel(args.language, "File"),
      submenu: [
        {
          accelerator: args.accelerators.openNewTab,
          click() {
            args.openNewTab();
          },
          label: menuLabel(args.language, OPEN_NEW_TAB_MENU_LABEL),
        },
        {
          accelerator: args.accelerators.reopenClosedTab,
          click() {
            args.reopenClosedTab();
          },
          label: menuLabel(args.language, REOPEN_CLOSED_TAB_MENU_LABEL),
        },
        {
          accelerator: args.accelerators.openNewThread,
          click() {
            args.openNewThread();
          },
          label: menuLabel(args.language, NEW_THREAD_MENU_LABEL),
        },
        {
          accelerator: args.accelerators.createNewWindow,
          click() {
            args.createNewWindow();
          },
          label: menuLabel(args.language, NEW_WINDOW_MENU_LABEL),
        },
        { type: "separator" },
        {
          accelerator: args.accelerators.closeWindowOrSideTab,
          click(_menuItem, browserWindow) {
            if (browserWindow === null) {
              if (args.isMac) {
                Menu.sendActionToFirstResponder("performClose:");
              }
              return;
            }
            args.closeWindowOrSideTab(browserWindow);
          },
          label: menuLabel(args.language, CLOSE_WINDOW_MENU_LABEL),
        },
      ],
    },
    {
      label: menuLabel(args.language, "Edit"),
      submenu: [
        { role: "undo", ...roleLabel(args.language, "undo") },
        { role: "redo", ...roleLabel(args.language, "redo") },
        { type: "separator" },
        { role: "cut", ...roleLabel(args.language, "cut") },
        { role: "copy", ...roleLabel(args.language, "copy") },
        { role: "paste", ...roleLabel(args.language, "paste") },
        { role: "selectAll", ...roleLabel(args.language, "selectAll") },
      ],
    },
    {
      label: menuLabel(args.language, "View"),
      submenu: [
        {
          accelerator: args.accelerators.reloadWindow,
          label: menuLabel(args.language, "Reload"),
          registerAccelerator: false,
          click(_menuItem, browserWindow) {
            args.reloadWindow(browserWindow, false);
          },
        },
        {
          accelerator: args.accelerators.forceReloadWindow,
          label: menuLabel(args.language, "Force Reload"),
          registerAccelerator: false,
          click(_menuItem, browserWindow) {
            args.reloadWindow(browserWindow, true);
          },
        },
        {
          accelerator: args.isMac
            ? TOGGLE_DEVELOPER_TOOLS_ACCELERATOR
            : "Control+Shift+I",
          label: menuLabel(args.language, TOGGLE_DEVELOPER_TOOLS_MENU_LABEL),
          role: "toggleDevTools",
        },
        { type: "separator" },
        {
          accelerator: "CommandOrControl+0",
          label: menuLabel(args.language, "Actual Size"),
          click() {
            args.zoomFocusedPage("reset");
          },
        },
        {
          accelerator: "CommandOrControl+Plus",
          label: menuLabel(args.language, "Zoom In"),
          click() {
            args.zoomFocusedPage("in");
          },
        },
        ...(args.isMac
          ? []
          : [
              {
                accelerator: "CommandOrControl+=",
                label: menuLabel(args.language, "Zoom In"),
                visible: false,
                click() {
                  args.zoomFocusedPage("in");
                },
              },
            ]),
        {
          accelerator: "CommandOrControl+-",
          label: menuLabel(args.language, "Zoom Out"),
          click() {
            args.zoomFocusedPage("out");
          },
        },
        { type: "separator" },
        {
          role: "togglefullscreen",
          ...roleLabel(args.language, "togglefullscreen"),
        },
        ...createLocalLogsMenuItems(args),
      ],
    },
    {
      label: menuLabel(args.language, "Window"),
      submenu: [
        { role: "minimize", ...roleLabel(args.language, "minimize") },
        ...(args.isMac
          ? [{ role: "zoom" as const, ...roleLabel(args.language, "zoom") }]
          : []),
        { type: "separator" },
        {
          id: WINDOW_SERVER_MENU_ITEM_ID,
          label: menuLabel(args.language, SERVER_MENU_LABEL),
          submenu: createServerMenuItems(args),
        },
        ...(args.isMac
          ? [
              { type: "separator" as const },
              { role: "front" as const, ...roleLabel(args.language, "front") },
            ]
          : []),
      ],
    },
    {
      role: "help",
      ...roleLabel(args.language, "help"),
      submenu: [
        {
          label: menuLabel(args.language, VIEW_LICENSE_MENU_LABEL),
          click: () => {
            void shell.openExternal(LICENSE_URL);
          },
        },
        {
          label: menuLabel(args.language, UNINSTALL_MENU_LABEL),
          click: () => {
            void shell.openExternal(UNINSTALL_URL);
          },
        },
      ],
    },
  ];
}

export function installApplicationMenu(args: InstallApplicationMenuArgs): void {
  const menu = Menu.buildFromTemplate(buildApplicationMenuTemplate(args));
  const onServerMenuWillShow = args.onServerMenuWillShow;
  if (onServerMenuWillShow !== undefined) {
    for (const id of SERVER_MENU_ITEM_IDS) {
      menu.getMenuItemById(id)?.submenu?.on("menu-will-show", () => {
        onServerMenuWillShow();
      });
    }
  }
  Menu.setApplicationMenu(menu);
}
