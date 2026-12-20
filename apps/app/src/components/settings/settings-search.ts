import { msg } from "@lingui/core/macro";
import type { MessageDescriptor } from "@lingui/core";
import { experimentKeys, type ExperimentKey } from "@bb/domain";
import type { IconName } from "@bb/shared-ui/icon";
import type { PluginSettingsEntry } from "./plugin-settings-entries";
import { localizePluginSetting } from "./plugin-settings-copy";
import {
  EARLY_ADOPTER_LABEL,
  EXPERIMENT_DEFINITIONS,
} from "./experiment-settings-copy";
import {
  type SettingsNavSection,
  type SettingsSectionId,
  getSettingsTargetPath,
} from "./settings-sections";

export type SettingsSearchCondition =
  | "markdownRendererChoices"
  | "cliCommand"
  | "composers"
  | "desktopBrowser"
  | "desktopQuitConfirmation"
  | "diffRenderers"
  | "fileOpeners"
  | "filePreferences"
  | "localhostLinkRewrite"
  | "performanceDiagnostics"
  | "pluginUpdates"
  | "sidebarNavigations"
  | "sourceCodeRenderers"
  | "threadHeaderTitles"
  | "threadRailOutlines"
  | "threadLists";

type SettingsSearchText = string | MessageDescriptor;

export type SettingsSearchTranslate = (message: MessageDescriptor) => string;

interface SettingsSearchSetting {
  keywords: readonly SettingsSearchText[];
  title: SettingsSearchText;
  when?: SettingsSearchCondition;
}

interface SettingsSearchSection {
  keywords: readonly SettingsSearchText[];
  settings: readonly SettingsSearchSetting[];
}

const experimentSearchKeywords: Partial<
  Record<ExperimentKey, readonly string[]>
> = {
  sidebarPagination: [
    "custom",
    "thread list",
    "desktop",
    "mobile",
    "load more",
  ],
  performanceDiagnostics: ["cpu profile", "logs"],
  serverMove: ["migrate", "export", "import", "machine"],
};

export const SETTINGS_SEARCH_INDEX: Record<
  SettingsSectionId,
  SettingsSearchSection
> = {
  general: {
    keywords: [msg`preferences`],
    settings: [
      {
        title: msg`Language`,
        keywords: [msg`locale`, msg`interface`, msg`translation`],
      },
      {
        title: msg`Navigate to threads on creation`,
        keywords: [msg`new thread`, msg`open`, msg`background`],
      },
      {
        title: msg`Ask before quitting`,
        keywords: ["quit", "agents", "confirmation", "desktop"],
        when: "desktopQuitConfirmation",
      },
      {
        title: msg`Default thread followup behavior`,
        keywords: [msg`enter`, msg`steer`, msg`queue`, msg`follow-up`],
      },
      {
        title: msg`Thread archive confirmation`,
        keywords: [msg`confirm`, msg`child threads`],
      },
      {
        title: msg`Show messages from before a context clear`,
        keywords: [msg`history`, msg`clear context`],
      },
      {
        title: msg`App links`,
        keywords: [
          "always allow",
          "native apps",
          "linear",
          "reflect",
          "slack",
          "application links",
          "deep links",
          "URL schemes",
          "approvals",
          "permissions",
        ],
      },
      {
        title: msg`Open links in the in-app browser`,
        keywords: [msg`url`, msg`web`],
        when: "desktopBrowser",
      },
      {
        title: msg`Rewrite localhost links`,
        keywords: [msg`url`, msg`port`, msg`remote`],
        when: "localhostLinkRewrite",
      },
      {
        title: msg`New branch prefix`,
        keywords: [msg`git`, msg`worktree`, msg`branch name`],
      },
      {
        title: "bb CLI",
        keywords: ["command line", "terminal", "path", "install"],
        when: "cliCommand",
      },
      { title: msg`bb CLI skills`, keywords: [msg`agents`, msg`install`] },
      {
        title: msg`Microphone`,
        keywords: [msg`Voice input`, msg`audio`, msg`dictation`, msg`speech`],
      },
      {
        title: msg`Streamer mode`,
        keywords: [msg`privacy`, msg`screen share`, msg`hide models`],
      },
      {
        title: msg`Share anonymous usage data`,
        keywords: [msg`privacy`, msg`telemetry`, msg`analytics`],
      },
      {
        title: msg`Show diagnostic events`,
        keywords: [msg`debug`, msg`troubleshooting`, msg`logs`],
      },
    ],
  },
  providers: {
    keywords: ["agents", "models"],
    settings: [
      {
        title: msg`Allow faster service tiers`,
        keywords: ["fast mode", "priority", "speed"],
      },
      {
        title: msg`Release idle agent sessions`,
        keywords: ["memory", "RAM", "timeout", "retention", "cleanup"],
      },
    ],
  },
  "ai-services": {
    keywords: ["bb cloud", "llm"],
    settings: [
      {
        title: msg`Thread titles`,
        keywords: ["naming", "branch names", "generate"],
      },
      { title: msg`Commit messages`, keywords: ["git", "generate"] },
      {
        title: msg`Voice input`,
        keywords: [
          msg`transcription`,
          msg`dictation`,
          msg`Microphone`,
          msg`speech`,
        ],
      },
    ],
  },
  appearance: {
    keywords: ["look", "interface"],
    settings: [
      {
        title: msg`Theme`,
        keywords: ["dark mode", "light mode", "system", "color scheme"],
      },
      {
        title: msg`Palette`,
        keywords: ["colors", "theme", "syntax highlighting", "custom"],
      },
      { title: msg`Favicon color`, keywords: ["icon", "tab"] },
      { title: msg`Fade inactive splits`, keywords: ["dim", "panes", "focus"] },
      {
        title: "Navigation",
        keywords: ["sidebar", "rail", "top list", "layout", "labels", "plugin"],
        when: "sidebarNavigations",
      },
      {
        title: "Sidebar thread list",
        keywords: ["threads", "plugin"],
        when: "threadLists",
      },
      {
        title: "Source code",
        keywords: ["viewer", "renderer", "syntax highlighting", "files"],
        when: "sourceCodeRenderers",
      },
      {
        title: "Diffs",
        keywords: ["renderer", "split", "unified"],
        when: "diffRenderers",
      },
      {
        title: "Composer",
        keywords: ["prompt box", "input", "editor", "renderer", "plugin"],
        when: "composers",
      },
      {
        title: "Thread header title",
        keywords: ["thread title", "header", "plugin"],
        when: "threadHeaderTitles",
      },
      {
        title: "Thread outline",
        keywords: ["table of contents", "outline", "rail", "plugin"],
        when: "threadRailOutlines",
      },
      {
        title: msg`Sidebar footer`,
        keywords: ["reorder", "buttons", "navigation"],
      },
      {
        title: "Markdown",
        keywords: [
          "code blocks",
          "code fences",
          "directives",
          "renderer",
          "plugin",
        ],
        when: "markdownRendererChoices",
      },
    ],
  },
  keyboard: {
    keywords: ["shortcuts", "keybindings", "hotkeys", "keys"],
    settings: [
      {
        title: msg`Show keyboard hints when holding CMD / Control`,
        keywords: [msg`badges`, msg`shortcut hints`],
      },
    ],
  },
  browser: {
    keywords: ["cookies", "sessions", "import", "sign in", "login"],
    settings: [],
  },
  files: {
    keywords: ["editor", "open with"],
    settings: [
      {
        title: "Default apps",
        keywords: [
          "editor",
          "directory default",
          "file default",
          "open with",
          "file preferences",
        ],
        when: "filePreferences",
      },
      {
        title: "File openers",
        keywords: ["extensions", "file types", "viewer", "plugins"],
        when: "fileOpeners",
      },
    ],
  },
  projects: {
    keywords: ["repositories", "folders", "workspaces"],
    settings: [],
  },
  machines: {
    keywords: [
      "hosts",
      "computers",
      "remote",
      "connection method",
      "server address",
    ],
    settings: [],
  },
  mobile: {
    keywords: ["phone", "ios", "iphone", "android", "testflight", "apk"],
    settings: [],
  },
  devices: {
    keywords: [
      "sign in",
      "sign out",
      "pairing code",
      "access",
      "revoke",
      "browsers",
      "lan",
      "tailscale",
    ],
    settings: [
      {
        title: "Sign in another device",
        keywords: ["pair", "qr code", "pairing code"],
      },
      { title: "Signed-in devices", keywords: ["revoke", "sign out"] },
    ],
  },
  "environment-variables": {
    keywords: ["env", "secrets", "tokens", "gh_token"],
    settings: [],
  },
  updates: {
    keywords: ["upgrade", "version", "release notes", "changelog"],
    settings: [
      { title: "Provider CLIs", keywords: ["agents", "upgrade"] },
      {
        title: "Plugins",
        keywords: ["plugin updates", "outdated", "upgrade"],
        when: "pluginUpdates",
      },
    ],
  },
  plugins: {
    keywords: ["extensions", "manage", "uninstall"],
    settings: [],
  },
  marketplaces: {
    keywords: ["catalog", "sources", "registry"],
    settings: [],
  },
  experiments: {
    keywords: ["beta", "preview", "labs", "feature flags"],
    settings: [
      { title: EARLY_ADOPTER_LABEL, keywords: ["beta", "opt in", "preview"] },
      ...experimentKeys.map((key): SettingsSearchSetting => {
        const title = EXPERIMENT_DEFINITIONS[key].label;
        return {
          title,
          keywords: [
            title.message ?? "",
            ...(experimentSearchKeywords[key] ?? []),
          ],
          ...(key === "performanceDiagnostics" ? { when: key } : {}),
        };
      }),
    ],
  },
  community: {
    keywords: ["help", "support", "feedback"],
    settings: [
      {
        title: msg`Setup guide`,
        keywords: ["onboarding", "getting started", "welcome"],
      },
      {
        title: msg`Report a bug`,
        keywords: ["issue", "feedback", "github", "problem"],
      },
      { title: "Discord", keywords: ["chat", "support"] },
      {
        title: "GitHub",
        keywords: ["issues", "source code", "bug report", "releases"],
      },
    ],
  },
  archived: {
    keywords: ["archive", "restore", "unarchive"],
    settings: [],
  },
};

type SettingsSearchItemIcon =
  | { kind: "section"; name: IconName }
  | { kind: "plugin"; icon: string | null; pluginId: string };

export interface SettingsSearchItem {
  anchor: string | null;
  context: string | null;
  icon: SettingsSearchItemIcon;
  id: string;
  keywords: readonly string[];
  title: string;
  to: string;
}

export interface PluginSettingSearchEntry {
  description: string | null;
  key: string;
  label: string;
  pluginId: string;
}

interface BuildSettingsSearchItemsArgs {
  conditions: ReadonlySet<SettingsSearchCondition>;
  pluginEntries: readonly PluginSettingsEntry[];
  pluginSettings: readonly PluginSettingSearchEntry[];
  sections: readonly SettingsNavSection[];
  translate: SettingsSearchTranslate;
  pluginName?: (pluginId: string, name: string) => string;
}

export function buildSettingsSearchItems(
  args: BuildSettingsSearchItemsArgs,
): SettingsSearchItem[] {
  const text = (value: SettingsSearchText): string =>
    typeof value === "string" ? value : args.translate(value);
  return [
    ...args.sections.flatMap((section) => {
      const indexed = SETTINGS_SEARCH_INDEX[section.id];
      const icon = { kind: "section" as const, name: section.icon };
      const to = getSettingsTargetPath({ section: section.id });
      const sectionLabel = args.translate(section.label);
      return [
        {
          anchor: null,
          context: null,
          icon,
          id: `section:${section.id}`,
          keywords: indexed.keywords.map(text),
          title: sectionLabel,
          to,
        },
        ...indexed.settings
          .filter(
            (setting) =>
              setting.when === undefined || args.conditions.has(setting.when),
          )
          .map((setting) => {
            const title = text(setting.title);
            return {
              anchor: title,
              context: sectionLabel,
              icon,
              id: `setting:${section.id}:${title}`,
              keywords: setting.keywords.map(text),
              title,
              to,
            };
          }),
      ];
    }),
    ...args.pluginEntries.flatMap((plugin) => {
      const title = args.pluginName?.(plugin.id, plugin.label) ?? plugin.label;
      const icon = {
        kind: "plugin" as const,
        icon: plugin.icon,
        pluginId: plugin.id,
      };
      const to = getSettingsTargetPath({ pluginId: plugin.id });
      return [
        {
          anchor: null,
          context: args.translate(msg`Plugin settings`),
          icon,
          id: `plugin:${plugin.id}`,
          keywords: [plugin.id, plugin.label],
          title,
          to,
        },
        ...args.pluginSettings
          .filter((setting) => setting.pluginId === plugin.id)
          .map((setting) => {
            const localized = localizePluginSetting(
              plugin.id,
              setting.key,
              setting,
              args.translate,
            );
            return {
              anchor: localized.label,
              context: title,
              icon,
              id: `plugin-setting:${plugin.id}:${setting.key}`,
              keywords: [
                setting.key,
                setting.label,
                setting.description ?? "",
                localized.description ?? "",
              ],
              title: localized.label,
              to,
            };
          }),
      ];
    }),
  ];
}

const TITLE_PREFIX_RANK = 0;
const TITLE_WORD_RANK = 1;
const TITLE_SUBSTRING_RANK = 2;
const TITLE_TOKENS_RANK = 3;
const KEYWORD_RANK = 4;

function normalizeSearchText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/gu, " ");
}

function rankSettingsSearchItem(
  item: SettingsSearchItem,
  query: string,
  tokens: readonly string[],
): number | null {
  const title = normalizeSearchText(item.title);
  if (title.startsWith(query)) return TITLE_PREFIX_RANK;
  if (title.includes(` ${query}`)) return TITLE_WORD_RANK;
  if (title.includes(query)) return TITLE_SUBSTRING_RANK;
  if (tokens.every((token) => title.includes(token))) return TITLE_TOKENS_RANK;
  const haystack = normalizeSearchText(
    [item.title, item.context ?? "", ...item.keywords].join(" "),
  );
  return tokens.every((token) => haystack.includes(token))
    ? KEYWORD_RANK
    : null;
}

export function searchSettings(
  query: string,
  items: readonly SettingsSearchItem[],
): SettingsSearchItem[] {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery.length === 0) return [];
  const tokens = normalizedQuery.split(" ");
  return items
    .flatMap((item, index) => {
      const rank = rankSettingsSearchItem(item, normalizedQuery, tokens);
      return rank === null ? [] : [{ index, item, rank }];
    })
    .sort(
      (left, right) =>
        left.rank - right.rank ||
        Number(left.item.anchor !== null) -
          Number(right.item.anchor !== null) ||
        left.index - right.index,
    )
    .map((match) => match.item);
}

export const SETTINGS_SEARCH_ANCHOR_STATE_KEY = "settingsSearchAnchor";

export function readSettingsSearchAnchor(state: unknown): string | null {
  if (
    typeof state !== "object" ||
    state === null ||
    !(SETTINGS_SEARCH_ANCHOR_STATE_KEY in state)
  ) {
    return null;
  }
  const anchor = state[SETTINGS_SEARCH_ANCHOR_STATE_KEY];
  return typeof anchor === "string" ? anchor : null;
}
