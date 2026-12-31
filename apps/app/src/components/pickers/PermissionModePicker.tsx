import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";
import { useLingui } from "@lingui/react/macro";
import { useMemo } from "react";
import type { PermissionMode } from "@bb/domain";
import { LIST_HOVER_TRANSITION } from "@bb/shared-ui/motion";
import { cn } from "@bb/shared-ui/lib/utils";
import { OptionPicker, type PickerOption } from "@bb/shared-ui/option-picker";

type PermissionModeOption = PickerOption<PermissionMode>;

function getPermissionModeCompactLabel(
  value: PermissionMode,
  translate: Translate,
): string {
  switch (value) {
    case "full":
      return translate(msg`Full`);
    case "accept-edits":
      return translate(msg`Edits`);
    case "auto":
      return translate(msg`Auto`);
  }
}

const LOCALIZED_PERMISSION_COPY: Record<string, MessageDescriptor> = {
  "Accept Edits": msg`Accept Edits`,
  "Applies edits inside the thread's folders automatically. Anything beyond them asks you first.": msg`Applies edits inside the thread's folders automatically. Anything beyond them asks you first.`,
  "Approve for me": msg`Approve for me`,
  "Same folder sandbox, with requests reviewed automatically. High-risk actions can still come back to you.": msg`Same folder sandbox, with requests reviewed automatically. High-risk actions can still come back to you.`,
  "Full Access": msg`Full Access`,
  "No sandbox and no approvals — the agent can run anything on your machine.": msg`No sandbox and no approvals — the agent can run anything on your machine.`,
};

function localizePermissionCopy(copy: string, translate: Translate): string {
  const descriptor = LOCALIZED_PERMISSION_COPY[copy];
  return descriptor === undefined ? copy : translate(descriptor);
}

function addPermissionModeCompactLabels(
  options: readonly PermissionModeOption[],
  translate: Translate,
): PermissionModeOption[] {
  return options.map((option) => ({
    ...option,
    label: localizePermissionCopy(option.label, translate),
    ...(typeof option.description === "string"
      ? { description: localizePermissionCopy(option.description, translate) }
      : {}),
    compactLabel:
      option.compactLabel ??
      getPermissionModeCompactLabel(option.value, translate),
  }));
}

export interface PermissionModePickerProps {
  value?: PermissionMode;
  options: readonly PickerOption<PermissionMode>[];
  onChange: (value: PermissionMode) => void;
  supported: boolean;
  className?: string;
  muted?: boolean;
  defaultOpen?: boolean;
  modal?: boolean;
  align?: "start" | "center" | "end";
  displayOverride?: {
    label: string;
    compactLabel?: string;
    description?: string;
    title?: string;
  };
  disabled?: boolean;
  showChevronWhenDisabled?: boolean;
  showWhenSingleOption?: boolean;
}

export function PermissionModePicker({
  value,
  options,
  onChange,
  supported,
  className,
  muted = true,
  defaultOpen,
  modal,
  align = "end",
  displayOverride,
  disabled,
  showChevronWhenDisabled,
  showWhenSingleOption = false,
}: PermissionModePickerProps) {
  const { t } = useLingui();
  const compactOptions = useMemo(
    () => addPermissionModeCompactLabels(options, t),
    [options, t],
  );
  if (
    !supported ||
    value === undefined ||
    (!showWhenSingleOption && options.length <= 1)
  ) {
    return null;
  }
  return (
    <OptionPicker
      label={t`Permission mode`}
      value={value}
      options={compactOptions}
      onChange={onChange}
      className={cn(LIST_HOVER_TRANSITION, className)}
      caretClassName="text-subtle-foreground/75"
      contentClassName="max-w-72"
      muted={muted}
      defaultOpen={defaultOpen}
      modal={modal}
      align={align}
      displayOverride={displayOverride}
      disabled={disabled || options.length <= 1}
      showChevronWhenDisabled={showChevronWhenDisabled}
    />
  );
}
