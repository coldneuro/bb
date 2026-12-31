import { russianPlural, say } from "./native-text.js";

interface QuitConfirmationText {
  title: string;
  message: string;
  detail: string;
  buttons: string[];
  checkboxLabel: string;
}

export function formatQuitConfirmation(
  count: number | null,
  platform: NodeJS.Platform,
): QuitConfirmationText {
  const isMac = platform === "darwin";
  const server = isMac ? "this Mac's bb server" : "this computer's bb server";
  const russianServer = isMac
    ? "на сервере bb этого Mac"
    : "на сервере bb этого компьютера";
  return {
    title: say("Quit bb?", "Выйти из bb?"),
    message:
      count === null
        ? say(
            `Agents may be working on ${server}`,
            `Возможно, агенты работают ${russianServer}`,
          )
        : say(
            `${count} agent${count === 1 ? " is" : "s are"} working on ${server}`,
            `${count} ${russianPlural(count, { one: "агент работает", few: "агента работают", many: "агентов работают" })} ${russianServer}`,
          ),
    detail: say(
      `Quitting bb stops ${count === 1 ? "it" : "them"}.`,
      count === 1
        ? "При выходе из bb он остановится."
        : "При выходе из bb они остановятся.",
    ),
    buttons: [say("Quit anyway", "Всё равно выйти"), say("Cancel", "Отмена")],
    checkboxLabel: say("Don't ask again", "Больше не спрашивать"),
  };
}
