import { msg } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";
import type { ThreadRuntimeDisplayStatus } from "@bb/domain";
import { assertNever } from "@bb/core-ui";

export function getFollowUpPromptPlaceholder(
  displayStatus: ThreadRuntimeDisplayStatus,
  translate: Translate,
): string {
  switch (displayStatus) {
    case "provisioning":
      return translate(msg`Setting up environment...`);
    case "starting":
      return translate(msg`Starting thread...`);
    case "stopping":
      return translate(msg`Queue a message to run after the stop`);
    case "waiting-for-host":
      return translate(msg`Queue a message for when the host reconnects`);
    case "error":
      return translate(msg`Send a follow-up message`);
    case "pending":
    case "idle":
    case "active":
      return translate(
        msg`Ask for a follow-up. @ to mention files, folders, sections, or threads`,
      );
    default:
      return assertNever(displayStatus);
  }
}

export function getCompactFollowUpPromptPlaceholder(
  displayStatus: ThreadRuntimeDisplayStatus,
  translate: Translate,
): string {
  switch (displayStatus) {
    case "provisioning":
      return translate(msg`Setting up...`);
    case "starting":
      return translate(msg`Starting...`);
    case "stopping":
      return translate(msg`Queue for after the stop`);
    case "waiting-for-host":
      return translate(msg`Queue for when the host is back`);
    case "error":
      return translate(msg`Send a follow-up`);
    case "pending":
    case "idle":
    case "active":
      return translate(msg`Ask a follow-up`);
    default:
      return assertNever(displayStatus);
  }
}
