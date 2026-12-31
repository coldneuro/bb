import { PluginMobileSettingsSections } from "@/components/plugin/PluginSettingsSections";
import { Trans, useLingui } from "@lingui/react/macro";
import { MobilePlatformIcon } from "@bb/shared-ui/mobile-platform-icon";
import { MobileServerAccess } from "@/components/machines/MachineAccessSettings";
import { mobileAppDownloads } from "@bb/domain";
import { buttonVariants } from "@bb/shared-ui/button";
import { SettingsSection } from "@bb/shared-ui/settings-section";
import { useMobileAppReleases } from "@/hooks/queries/system-settings-queries";
import { getNativeShell } from "@/lib/native-shell";

export function MobileAppSection() {
  const { i18n, t } = useLingui();
  const releases = useMobileAppReleases();
  const android = releases.data?.android;
  const handshake = getNativeShell()?.handshake;
  return (
    <>
      <div
        className="space-y-8"
        aria-label={t`Mobile app downloads`}
        role="group"
      >
        <SettingsSection
          title={
            <span className="flex items-center gap-2">
              <MobilePlatformIcon platform="ios" />
              iOS
            </span>
          }
          description={t`Available through TestFlight.`}
          bodyClassName="space-y-4"
        >
          <p className="text-sm text-subtle-foreground">
            <Trans>
              Install{" "}
              <a
                href="https://apps.apple.com/app/testflight/id899247664"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                TestFlight
              </a>
              , then join the bb beta to install the app on your iPhone.
            </Trans>
          </p>
          <a
            href={mobileAppDownloads.ios}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {t`Join iOS TestFlight`}
          </a>
        </SettingsSection>
        <SettingsSection
          title={
            <span className="flex items-center gap-2">
              <MobilePlatformIcon platform="android" />
              Android
            </span>
          }
          description={t`Direct download for Android phones.`}
          bodyClassName="space-y-4"
        >
          <p className="text-sm text-subtle-foreground">
            {t`Download the APK and open it on your phone to install. Allow installation from your browser if prompted.`}
          </p>
          <p className="text-sm text-subtle-foreground">
            {t`Google Play access is under review. For now, return here for updates.`}
          </p>
          {android ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-subtle-foreground">{t`Version`}</dt>
              <dd>{t`${android.version} (build ${android.versionCode})`}</dd>
              <dt className="text-subtle-foreground">{t`Updated`}</dt>
              <dd>
                <time dateTime={android.updatedAt}>
                  {new Date(android.updatedAt).toLocaleDateString(
                    i18n.locale === "ru" ? "ru" : undefined,
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    },
                  )}
                </time>
              </dd>
              <dt className="text-subtle-foreground">{t`Download size`}</dt>
              <dd>{t`${Math.ceil(android.size / 1024 / 1024)} MB`}</dd>
            </dl>
          ) : (
            <p className="text-sm text-subtle-foreground" role="status">
              {releases.isPending
                ? t`Checking the latest release…`
                : t`Release details are unavailable. You can still download the APK.`}
            </p>
          )}
          <a
            href={mobileAppDownloads.android}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {t`Download Android APK`}
          </a>
        </SettingsSection>
      </div>
      {!handshake && (
        <MobileServerAccess
          renderPluginSettings={(pluginId) => (
            <PluginMobileSettingsSections pluginId={pluginId} />
          )}
        />
      )}
    </>
  );
}
