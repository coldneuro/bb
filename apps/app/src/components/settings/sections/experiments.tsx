import { useLingui } from "@lingui/react/macro";
import { EARLY_ADOPTER_LABEL, EXPERIMENT_DEFINITIONS } from "../experiment-settings-copy";
import {
  defaultAppSettings,
  defaultExperiments,
  earlyAdopterExperiments,
  experimentKeys,
  type ExperimentKey,
  type Experiments,
} from "@bb/domain";
import { Icon } from "@bb/shared-ui/icon";
import {
  SettingsSection,
  SettingsWithControl,
} from "@bb/shared-ui/settings-section";
import { Switch } from "@bb/shared-ui/switch";
import { useUpdateGeneralSettings } from "@/hooks/mutations/settings-mutations";
import { useUpdateExperiments } from "@/hooks/mutations/settings-page-mutations";
import { useSystemConfig } from "@/hooks/queries/system-queries";

interface ExperimentsSettingsSectionProps {
  performanceDiagnosticsAvailable: boolean;
  disabled: boolean;
  earlyAdopter: boolean;
  onEarlyAdopterChange: (enabled: boolean) => void;
  experiments: Experiments;
  onExperimentChange: (key: ExperimentKey, enabled: boolean) => void;
}


export function visibleExperimentKeys(
  performanceDiagnosticsAvailable: boolean,
): ExperimentKey[] {
  return experimentKeys.filter(
    (experimentKey) =>
      experimentKey !== "performanceDiagnostics" ||
      performanceDiagnosticsAvailable,
  );
}


export function ExperimentsSettingsSection({
  performanceDiagnosticsAvailable,
  disabled,
  earlyAdopter,
  onEarlyAdopterChange,
  experiments,
  onExperimentChange,
}: ExperimentsSettingsSectionProps) {
  const { t } = useLingui();
  return (
    <>
      <SettingsSection
        banner={
          <section
            data-settings-anchor="Early adopter"
            aria-label={t(EARLY_ADOPTER_LABEL)}
            className="flex scroll-mt-4 items-start gap-3 rounded-lg border border-border bg-accent px-4 py-3.5"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background">
              <Icon
                name="Beaker"
                className="size-4 text-foreground"
                aria-hidden
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-foreground">
                {t`Become an early adopter`}
              </h3>
              <p className="mt-0.5 text-xs leading-snug text-subtle-foreground">
                {t`Get new experiments turned on by default sooner and help us try out features before they reach everyone. Turn this off anytime; experiments you switch yourself keep your choice.`}
              </p>
            </div>
            <Switch
              checked={earlyAdopter}
              disabled={disabled}
              onCheckedChange={onEarlyAdopterChange}
              aria-label={t(EARLY_ADOPTER_LABEL)}
            />
          </section>
        }
      >
        <div className="space-y-5">
          {visibleExperimentKeys(performanceDiagnosticsAvailable).map(
            (experimentKey) => {
              const definition = EXPERIMENT_DEFINITIONS[experimentKey];
              return (
                <SettingsWithControl
                  key={experimentKey}
                  label={t(definition.label)}
                  labelBadge={
                    earlyAdopterExperiments[experimentKey]
                      ? t(EARLY_ADOPTER_LABEL)
                      : undefined
                  }
                  description={t(definition.description)}
                >
                  <Switch
                    checked={experiments[experimentKey]}
                    disabled={disabled}
                    onCheckedChange={(enabled) =>
                      onExperimentChange(experimentKey, enabled)
                    }
                    aria-label={t(definition.label)}
                  />
                </SettingsWithControl>
              );
            },
          )}
        </div>
      </SettingsSection>
    </>
  );
}

export function ExperimentsSettings() {
  const systemConfigQuery = useSystemConfig();
  const generalSettings =
    systemConfigQuery.data?.generalSettings ?? defaultAppSettings;
  const experiments = systemConfigQuery.data?.experiments ?? defaultExperiments;
  const updateGeneralSettingsMutation = useUpdateGeneralSettings();
  const updateExperimentsMutation = useUpdateExperiments();
  return (
    <ExperimentsSettingsSection
      disabled={systemConfigQuery.data === undefined}
      earlyAdopter={generalSettings.earlyAdopter}
      onEarlyAdopterChange={(enabled) =>
        updateGeneralSettingsMutation.mutate({ earlyAdopter: enabled })
      }
      experiments={experiments}
      performanceDiagnosticsAvailable={
        systemConfigQuery.data?.performanceDiagnosticsAvailable ?? false
      }
      onExperimentChange={(key, enabled) =>
        updateExperimentsMutation.mutate({ [key]: enabled })
      }
    />
  );
}
