import type { AppLanguage } from "@bb/domain";
import { menuLabel, roleLabel } from "./desktop-menu-labels.js";
import {
  clipboard,
  Menu,
  shell,
  type ContextMenuParams,
  type Event,
  type MenuItemConstructorOptions,
  type Session,
} from "electron";

export interface DesktopContextMenuWebContents {
  on(
    eventName: "context-menu",
    listener: (event: Event, params: ContextMenuParams) => void,
  ): void;
  copyImageAt(x: number, y: number): void;
  downloadURL(url: string): void;
  replaceMisspelling(text: string): void;
  session: Pick<
    Session,
    "addWordToSpellCheckerDictionary" | "setSpellCheckerEnabled"
  >;
}

interface DesktopContextMenuSpellcheckContext {
  dictionarySuggestions: string[];
  misspelledWord: string;
}

interface BuildDesktopContextMenuTemplateArgs {
  language?: AppLanguage;
  params: ContextMenuParams;
  allowSameOriginLinks: boolean;
  webContents: Pick<
    DesktopContextMenuWebContents,
    "copyImageAt" | "downloadURL" | "replaceMisspelling" | "session"
  >;
}

interface RegisterDesktopContextMenuArgs {
  getLanguage?: () => AppLanguage;
  webContents: DesktopContextMenuWebContents;
}

function pushSeparatorIfNeeded(template: MenuItemConstructorOptions[]): void {
  if (template.length === 0) {
    return;
  }
  if (template.at(-1)?.type === "separator") {
    return;
  }
  template.push({ type: "separator" });
}

function trimTrailingSeparator(
  template: MenuItemConstructorOptions[],
): MenuItemConstructorOptions[] {
  if (template.at(-1)?.type !== "separator") {
    return template;
  }
  return template.slice(0, -1);
}

function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function isWebLink(
  { linkURL, pageURL }: Pick<ContextMenuParams, "linkURL" | "pageURL">,
  allowSameOriginLinks: boolean,
): boolean {
  const link = parseUrl(linkURL);
  if (link === null) {
    return false;
  }
  return (
    (link.protocol === "http:" || link.protocol === "https:") &&
    (allowSameOriginLinks || link.origin !== parseUrl(pageURL)?.origin)
  );
}

async function copyLink(url: string): Promise<void> {
  try {
    await clipboard.writeText(url);
  } catch (error) {
    console.error("Could not copy link", error);
  }
}

function getSpellcheckContextFromParams(
  params: ContextMenuParams,
): DesktopContextMenuSpellcheckContext | null {
  if (!params.isEditable || params.misspelledWord.length === 0) {
    return null;
  }
  return {
    dictionarySuggestions: params.dictionarySuggestions,
    misspelledWord: params.misspelledWord,
  };
}

export function buildDesktopContextMenuTemplate({
  params,
  webContents,
  allowSameOriginLinks,
  language,
}: BuildDesktopContextMenuTemplateArgs): MenuItemConstructorOptions[] {
  const template: MenuItemConstructorOptions[] = [];
  const spellcheckContext = getSpellcheckContextFromParams(params);

  if (spellcheckContext !== null) {
    if (spellcheckContext.dictionarySuggestions.length > 0) {
      for (const suggestion of spellcheckContext.dictionarySuggestions) {
        template.push({
          label: suggestion,
          click: () => {
            webContents.replaceMisspelling(suggestion);
          },
        });
      }
    } else {
      template.push({
        label: menuLabel(language, "No Spelling Suggestions"),
        enabled: false,
      });
    }
    template.push({
      label:
        language === "ru"
          ? `Добавить «${spellcheckContext.misspelledWord}» в словарь`
          : `Add "${spellcheckContext.misspelledWord}" to Dictionary`,
      click: () => {
        webContents.session.addWordToSpellCheckerDictionary(
          spellcheckContext.misspelledWord,
        );
      },
    });
    pushSeparatorIfNeeded(template);
  }

  if (isWebLink(params, allowSameOriginLinks)) {
    template.push({
      label: menuLabel(language, "Open in Browser"),
      click: () => {
        void shell.openExternal(params.linkURL);
      },
    });
  }
  if (params.linkURL.length > 0) {
    template.push({
      label: menuLabel(language, "Copy Link"),
      click: () => {
        void copyLink(params.linkURL);
      },
    });
    pushSeparatorIfNeeded(template);
  }

  if (params.mediaType === "image" && params.srcURL.length > 0) {
    template.push(
      {
        label: menuLabel(language, "Copy Image"),
        enabled: params.hasImageContents,
        click: () => {
          webContents.copyImageAt(params.x, params.y);
        },
      },
      {
        label: menuLabel(language, "Save Image As…"),
        click: () => {
          webContents.downloadURL(params.srcURL);
        },
      },
    );
    pushSeparatorIfNeeded(template);
  }

  if (params.isEditable) {
    const { editFlags } = params;
    template.push(
      {
        role: "undo",
        ...roleLabel(language, "undo"),
        enabled: editFlags.canUndo,
      },
      {
        role: "redo",
        ...roleLabel(language, "redo"),
        enabled: editFlags.canRedo,
      },
      { type: "separator" },
      { role: "cut", ...roleLabel(language, "cut"), enabled: editFlags.canCut },
      {
        role: "copy",
        ...roleLabel(language, "copy"),
        enabled: editFlags.canCopy,
      },
      {
        role: "paste",
        ...roleLabel(language, "paste"),
        enabled: editFlags.canPaste,
      },
      {
        role: "delete",
        ...roleLabel(language, "delete"),
        enabled: editFlags.canDelete,
      },
      { type: "separator" },
      {
        role: "selectAll",
        ...roleLabel(language, "selectAll"),
        enabled: editFlags.canSelectAll,
      },
    );
    return trimTrailingSeparator(template);
  }

  if (params.selectionText.length > 0 && params.editFlags.canCopy) {
    template.push({
      role: "copy",
      ...roleLabel(language, "copy"),
      enabled: true,
    });
  }
  if (params.editFlags.canSelectAll) {
    template.push({
      role: "selectAll",
      ...roleLabel(language, "selectAll"),
      enabled: true,
    });
  }

  return trimTrailingSeparator(template);
}

function showDesktopContextMenu({
  params,
  webContents,
  getLanguage,
}: RegisterDesktopContextMenuArgs & {
  params: ContextMenuParams;
}): void {
  const template = buildDesktopContextMenuTemplate({
    allowSameOriginLinks: false,
    language: getLanguage?.(),
    params,
    webContents,
  });
  if (template.length === 0) {
    return;
  }
  Menu.buildFromTemplate(template).popup();
}

export function registerDesktopContextMenu({
  webContents,
  getLanguage,
}: RegisterDesktopContextMenuArgs): void {
  webContents.session.setSpellCheckerEnabled(true);
  webContents.on("context-menu", (_event, params) => {
    showDesktopContextMenu({ params, webContents, getLanguage });
  });
}
