import { useMemo } from "react";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import type { Experiments } from "@bb/domain";
import { useSystemConfig } from "@/hooks/queries/system-queries";
import { useHostDaemon, useLocalHostDaemonAccess } from "@/hooks/useHostDaemon";
import type { LocalHostDaemonAccessState } from "@/lib/local-host-daemon-access";
import {
  usePluginSlotKind,
  type PluginFileOpenerSlot,
} from "@/lib/plugin-slots";
import {
  readSettingsSections,
  type SettingsNavSection,
} from "@/lib/settings-sections";

const sectionLabels = new Map([
  ["general", msg`General`],
  ["providers", msg`Providers`],
  ["ai-services", msg`AI services`],
  ["appearance", msg`Appearance`],
  ["keyboard", msg`Keyboard`],
  ["browser", msg`Browser`],
  ["files", msg`Files`],
  ["projects", msg`Projects`],
  ["machines", msg`Machines`],
  ["mobile", msg`Mobile app`],
  ["devices", msg`Devices`],
  ["environment-variables", msg`Environment variables`],
  ["updates", msg`Updates`],
  ["plugins", msg`Installed plugins`],
  ["marketplaces", msg`Plugin marketplaces`],
  ["experiments", msg`Experiments`],
  ["community", msg`Help and community`],
  ["archived", msg`Archived threads`],
]);

export function useSettingsSections(): readonly SettingsNavSection[] {
  const slots = usePluginSlotKind("appSlots");
  const { _ } = useLingui();
  return useMemo(
    () =>
      readSettingsSections(slots).map((section) => {
        const label = sectionLabels.get(section.id);
        return label === undefined ? section : { ...section, label: _(label) };
      }),
    [_, slots],
  );
}

export function filterSettingsNavSections({
  sections,
  hasDaemon,
  accessState,
  fileOpenerCount,
  experiments,
}: {
  sections: readonly SettingsNavSection[];
  hasDaemon: boolean;
  accessState: LocalHostDaemonAccessState;
  fileOpenerCount: number;
  experiments: Partial<Experiments> | undefined;
}): readonly SettingsNavSection[] {
  return sections.filter((section) => {
    if (section.id === "files") {
      return hasDaemon || accessState !== "unavailable" || fileOpenerCount > 0;
    }
    return (
      section.experiment === undefined ||
      experiments?.[section.experiment] === true
    );
  });
}

export function useSettingsNavSections(
  fileOpeners: readonly PluginFileOpenerSlot[],
): readonly SettingsNavSection[] {
  const sections = useSettingsSections();
  const { hasDaemon } = useHostDaemon();
  const { accessState } = useLocalHostDaemonAccess();
  const experiments = useSystemConfig().data?.experiments;

  return useMemo(
    () =>
      filterSettingsNavSections({
        sections,
        hasDaemon,
        accessState,
        fileOpenerCount: fileOpeners.length,
        experiments,
      }),
    [accessState, experiments, fileOpeners.length, hasDaemon, sections],
  );
}
