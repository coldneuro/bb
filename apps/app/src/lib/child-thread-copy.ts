import { msg, plural } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";

export function childThreadLabel(translate: Translate): string {
  return translate(msg`child thread`);
}

export function formatChildThreadCount(
  count: number,
  translate: Translate,
): string {
  return translate(
    msg`${plural(count, { one: "# child thread", other: "# child threads" })}`,
  );
}
