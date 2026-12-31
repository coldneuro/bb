import { useLingui } from "@lingui/react/macro";
import { msg } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";
import { ExpandableText } from "@bb/shared-ui/expandable-text";
import type { ReactNode } from "react";
import type { SystemExecutionOptionsModelLoadError } from "@bb/server-contract";
import { useUrlAnchorClickHandler } from "@/lib/url-open-routing";

interface ModelLoadErrorMessageProps {
  error: SystemExecutionOptionsModelLoadError;
  providerLabel: string;
  installUrl?: string;
}

interface FormatModelLoadErrorTextArgs {
  translate: Translate;
  error: SystemExecutionOptionsModelLoadError;
  providerLabel: string;
}

export function formatModelLoadErrorSummary({
  providerLabel,
  translate,
}: Pick<FormatModelLoadErrorTextArgs, "providerLabel" | "translate">): string {
  return translate(msg`Could not load models for ${providerLabel}.`);
}

export function formatModelLoadErrorReason({
  error,
  translate,
}: Pick<FormatModelLoadErrorTextArgs, "error" | "translate">): string | null {
  switch (error.code) {
    case "provider_unavailable":
      return translate(msg`Provider plugin failed to load`);
    case "missing_executable":
      return translate(msg`CLI not found`);
    case "auth_required":
      return translate(msg`Not signed in`);
    case "timeout":
      return translate(msg`Timed out`);
    case "failed":
      return error.detail;
  }
}

export function formatModelLoadErrorText(
  args: FormatModelLoadErrorTextArgs,
): string {
  const summary = formatModelLoadErrorSummary(args);
  const reason = formatModelLoadErrorReason(args);
  return reason === null ? summary : `${summary} ${reason}.`;
}

export function formatModelLoadErrorTitle(
  args: FormatModelLoadErrorTextArgs,
): string {
  const summary = formatModelLoadErrorSummary(args);
  const detail = args.error.detail ?? formatModelLoadErrorReason(args);
  return detail === null ? summary : `${summary}\n${detail}`;
}

export function ModelLoadErrorMessage({
  error,
  providerLabel,
  installUrl,
}: ModelLoadErrorMessageProps): ReactNode {
  const { t } = useLingui();
  const helpUrl = error.code === "missing_executable" ? installUrl : undefined;
  const handleHelpLinkClick = useUrlAnchorClickHandler(helpUrl);
  const reason = formatModelLoadErrorReason({ error, translate: t });
  const signInGuidance =
    error.code === "auth_required" && error.detail !== reason
      ? error.detail
      : null;

  return (
    <>
      <span className="block">
        {formatModelLoadErrorSummary({ providerLabel, translate: t })}
      </span>
      {reason === null ? null : (
        <ExpandableText
          expandLabel={t`Show details`}
          className="mt-1 opacity-80"
        >
          {helpUrl === undefined ? (
            reason
          ) : (
            <a
              href={helpUrl}
              target="_blank"
              rel="noreferrer"
              onClick={handleHelpLinkClick}
              className="underline underline-offset-2 hover:text-foreground"
            >
              {reason}
            </a>
          )}
        </ExpandableText>
      )}
      {signInGuidance === null ? null : (
        <ExpandableText
          expandLabel={t`Show details`}
          className="mt-1 opacity-80"
        >
          {signInGuidance}
        </ExpandableText>
      )}
    </>
  );
}
