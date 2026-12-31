// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "@lingui/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { activateLanguage, i18n } from "@/i18n/i18n";
import { settleLazyModules } from "@/test/lazy-modules";
import { GeneralSettingsSection } from "@/components/settings/sections/general";

afterEach(async () => {
  cleanup();
  await activateLanguage("en");
});

function renderSection(onLanguageChange = vi.fn()) {
  return render(
    <I18nProvider i18n={i18n}>
      <GeneralSettingsSection
        confirmDesktopQuit={true}
        desktopQuitConfirmationAvailable={false}
        onConfirmDesktopQuitChange={vi.fn()}
        resumeThreadsAfterRestart={false}
        onResumeThreadsAfterRestartChange={vi.fn()}
        confirmThreadArchive={true}
        onConfirmThreadArchiveChange={vi.fn()}
        keepHistoryAfterContextClear={false}
        onKeepHistoryAfterContextClearChange={vi.fn()}
        summarizeShellCommands={true}
        onSummarizeShellCommandsChange={vi.fn()}
        desktopBrowserAvailable={false}
        generalSettingsDisabled={false}
        language={i18n.locale === "ru" ? "ru" : "en"}
        onLanguageChange={onLanguageChange}
        terminalCopyOnSelect={true}
        onTerminalCopyOnSelectChange={vi.fn()}
        managedBranchPrefix="bb/"
        navigateToThreadAfterCreate={false}
        onManagedBranchPrefixChange={vi.fn()}
        onNavigateToThreadAfterCreateChange={vi.fn()}
        onOpenLinksInAppBrowserChange={vi.fn()}
        onRewriteLocalhostLinksChange={vi.fn()}
        onSteerActiveThreadOnEnterChange={vi.fn()}
        openLinksInAppBrowser={false}
        rewriteLocalhostLinks={false}
        steerActiveThreadOnEnter={false}
      />
    </I18nProvider>,
  );
}

describe("General settings language", () => {
  it("shows English section titles by default", () => {
    renderSection();
    expect(screen.getByText("Threads")).toBeDefined();
    expect(screen.getByText("Terminals")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Interface language" }),
    ).toBeDefined();
  });

  it("shows Russian section titles when the locale is ru", async () => {
    await settleLazyModules(activateLanguage("ru"));
    renderSection();
    expect(screen.getByText("Треды")).toBeDefined();
    expect(screen.getByText("Терминалы")).toBeDefined();
    expect(screen.queryByText("Threads")).toBeNull();
  });

  it("switches the rendered text when the locale changes", async () => {
    renderSection();
    expect(screen.getByText("Terminals")).toBeDefined();
    await settleLazyModules(activateLanguage("ru"));
    expect(await screen.findByText("Терминалы")).toBeDefined();
  });

  it("reports the chosen language", () => {
    const onLanguageChange = vi.fn();
    renderSection(onLanguageChange);
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Interface language" }),
      {
        key: "Enter",
      },
    );
    fireEvent.click(screen.getByRole("menuitem", { name: /Русский/ }));
    expect(onLanguageChange).toHaveBeenCalledWith("ru");
  });
});
