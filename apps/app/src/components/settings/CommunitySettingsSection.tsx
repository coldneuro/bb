import { useLingui } from "@lingui/react/macro";
import { Button } from "@bb/shared-ui/button";
import { Icon, type IconName } from "@bb/shared-ui/icon";
import { cn } from "@bb/shared-ui/lib/utils";
import {
  SettingsSection,
  SettingsWithControl,
} from "@bb/shared-ui/settings-section";
import { BUG_REPORT_NEW_ISSUE_URL } from "@/lib/bug-report-url";
import { openUrlInExternalBrowser } from "@/lib/url-open-routing";

const DISCORD_INVITE_URL = "https://discord.gg/kvBU6tJhcJ";
const GITHUB_REPO_URL = "https://github.com/get-bb/bb";

interface CommunityLinkRowProps {
  description: string;
  href: string;
  icon: IconName;
  iconClassName?: string;
  label: string;
  openLabel: string;
}

function CommunityLinkRow({
  description,
  href,
  icon,
  iconClassName,
  label,
  openLabel,
}: CommunityLinkRowProps) {
  return (
    <SettingsWithControl label={label} description={description}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-7 gap-1.5 px-2.5 text-xs"
        aria-label={openLabel}
        onClick={() => {
          openUrlInExternalBrowser(href);
        }}
      >
        <Icon name={icon} className={cn("size-3.5 shrink-0", iconClassName)} />
        {openLabel}
        <Icon
          name="ExternalLink"
          className="size-3 shrink-0 text-muted-foreground"
        />
      </Button>
    </SettingsWithControl>
  );
}

interface CommunitySettingsSectionProps {
  onReplaySetupGuide: () => void;
  setupGuideDisabled: boolean;
}

export function CommunitySettingsSection({
  onReplaySetupGuide,
  setupGuideDisabled,
}: CommunitySettingsSectionProps) {
  const { t } = useLingui();
  return (
    <>
      <SettingsSection title={t`Help`}>
        <div className="space-y-5">
          <SettingsWithControl
            label={t`Setup guide`}
            description={t`Walk through connecting an agent, adding projects, plugins, and devices again.`}
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={setupGuideDisabled}
              onClick={onReplaySetupGuide}
            >
              {t`Show setup guide`}
            </Button>
          </SettingsWithControl>
          <CommunityLinkRow
            label={t`Report a bug`}
            description={t`Open a GitHub issue to report a bug or request a feature.`}
            href={BUG_REPORT_NEW_ISSUE_URL}
            icon="Bug"
            openLabel={t`Report a bug`}
          />
        </div>
      </SettingsSection>
      <SettingsSection title={t`Community`}>
        <div className="space-y-5">
          <CommunityLinkRow
            label="Discord"
            description={t`Join the server for support, feedback, and announcements.`}
            href={DISCORD_INVITE_URL}
            icon="DiscordLogo"
            iconClassName="text-brand-discord"
            openLabel={t`Join Discord`}
          />
          <CommunityLinkRow
            label="GitHub"
            description={t`Source code, issues, and releases for the bb project.`}
            href={GITHUB_REPO_URL}
            icon="GithubLogo"
            openLabel={t`View on GitHub`}
          />
        </div>
      </SettingsSection>
    </>
  );
}
