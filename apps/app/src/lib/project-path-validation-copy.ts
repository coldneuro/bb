import { msg } from "@lingui/core/macro";
import type { MessageDescriptor } from "@lingui/core";
import {
  INVALID_PROJECT_PATH_MESSAGE,
  PROJECT_PATH_ROOT_MESSAGE,
  UNSUPPORTED_WINDOWS_NETWORK_PROJECT_PATH_MESSAGE,
} from "@bb/domain";
import type { Translate } from "@/i18n/translate";

const MESSAGES: Record<string, MessageDescriptor> = {
  [INVALID_PROJECT_PATH_MESSAGE]: msg`Project path must be an absolute path.`,
  [PROJECT_PATH_ROOT_MESSAGE]: msg`Project path must point to a project directory, not the filesystem root.`,
  [UNSUPPORTED_WINDOWS_NETWORK_PROJECT_PATH_MESSAGE]: msg`Windows network paths are not supported. Map the share to a drive letter and use a path like C:\\Users\\me\\repo.`,
};

export function translateProjectPathValidation(
  message: string,
  translate: Translate,
): string {
  const descriptor = MESSAGES[message];
  return descriptor === undefined ? message : translate(descriptor);
}
