import { afterEach, describe, expect, it } from "vitest";
import { formatQuitConfirmation } from "../src/desktop-quit-text.js";
import { renderExistingServerDialogHtml } from "../src/existing-server-dialog.js";
import { setNativeLanguage } from "../src/native-text.js";

afterEach(() => setNativeLanguage("en"));

describe("native text", () => {
  it("keeps the English quit confirmation by default", () => {
    expect(formatQuitConfirmation(2, "win32")).toEqual({
      title: "Quit bb?",
      message: "2 agents are working on this computer's bb server",
      detail: "Quitting bb stops them.",
      buttons: ["Quit anyway", "Cancel"],
      checkboxLabel: "Don't ask again",
    });
    expect(formatQuitConfirmation(null, "darwin").message).toBe(
      "Agents may be working on this Mac's bb server",
    );
  });

  it.each([
    [1, "1 агент работает на сервере bb этого компьютера"],
    [3, "3 агента работают на сервере bb этого компьютера"],
    [5, "5 агентов работают на сервере bb этого компьютера"],
    [21, "21 агент работает на сервере bb этого компьютера"],
  ])("agrees the Russian agent count for %i", (count, message) => {
    setNativeLanguage("ru");
    expect(formatQuitConfirmation(count, "win32").message).toBe(message);
  });

  it("switches the running-copy dialog to Russian", () => {
    setNativeLanguage("ru");
    const html = renderExistingServerDialogHtml({
      details: null,
      now: new Date(0),
      serverUrl: "http://127.0.0.1:19272",
    });
    expect(html).toContain("bb уже запущен на этом компьютере");
    expect(html).not.toContain("bb is already running");
  });
});
