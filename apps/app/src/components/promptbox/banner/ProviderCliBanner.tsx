import type { Translate } from "@/i18n/translate";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Button } from "@bb/shared-ui/button";
import { ActivityMotion } from "@bb/shared-ui/activity-motion";
import { ProviderRequirementBanner } from "./ProviderRequirementBanner";

interface ProviderCliBannerProps {
  displayName: string;
  installed: boolean;
  currentVersion: string | null;
  minimumSupportedVersion: string | null;
  canRunAction: boolean;
  actionRunning: boolean;
  onAction: () => void;
}

function versionRequirementCopy(
  currentVersion: string | null,
  minimumSupportedVersion: string | null,
  translate: Translate,
): string {
  if (currentVersion !== null && minimumSupportedVersion !== null) {
    return translate(
      msg`Installed ${currentVersion}; version ${minimumSupportedVersion} or newer is required.`,
    );
  }
  if (currentVersion !== null) {
    return translate(
      msg`Installed ${currentVersion}; a newer version is required.`,
    );
  }
  if (minimumSupportedVersion !== null) {
    return translate(
      msg`Version ${minimumSupportedVersion} or newer is required.`,
    );
  }
  return translate(msg`A newer version is required.`);
}

export function providerCliBlockedReason(
  provider: { displayName: string; installed: boolean },
  translate: Translate,
): string {
  const { displayName, installed } = provider;
  return installed
    ? translate(msg`Update ${displayName} before starting a thread.`)
    : translate(msg`Install ${displayName} before starting a thread.`);
}

export function ProviderCliBanner({
  displayName,
  installed,
  currentVersion,
  minimumSupportedVersion,
  canRunAction,
  actionRunning,
  onAction,
}: ProviderCliBannerProps) {
  const { t } = useLingui();
  const provider = { displayName, installed };
  const blockedReason = providerCliBlockedReason(provider, t);
  return (
    <ProviderRequirementBanner
      title={
        installed
          ? t`${displayName} update required`
          : t`${displayName} not installed`
      }
      description={
        installed ? (
          <>
            {blockedReason}{" "}
            {versionRequirementCopy(currentVersion, minimumSupportedVersion, t)}
          </>
        ) : (
          blockedReason
        )
      }
      action={
        canRunAction ? (
          <Button
            type="button"
            size="sm"
            className="h-8 shrink-0 px-3"
            disabled={actionRunning}
            onClick={onAction}
          >
            {actionRunning ? (
              <>
                <ActivityMotion motion="spin" icon="Spinner" />
                {installed ? t`Updating…` : t`Installing…`}
              </>
            ) : installed ? (
              t`Update ${displayName}`
            ) : (
              t`Install ${displayName}`
            )}
          </Button>
        ) : null
      }
    />
  );
}
