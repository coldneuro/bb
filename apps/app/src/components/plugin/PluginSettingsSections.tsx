import {
  usePluginSlotKind,
  type PluginSettingsSectionSlot,
} from "@/lib/plugin-slots";
import { useOrderedReveal } from "@/lib/lazy-parts";
import { PluginSlotMount } from "./PluginSlotMount";
import { useLingui } from "@lingui/react";

const ORDERED_SETTINGS_SECTIONS = {
  key: (section: PluginSettingsSectionSlot) =>
    `${section.pluginId}/${section.id}/${section.generation}`,
  parts: (section: PluginSettingsSectionSlot) => [section.component],
};

export function PluginSettingsSections({ pluginId }: { pluginId: string }) {
  const settingsSections = usePluginSlotKind("settingsSections");
  const sections = settingsSections.filter(
    (section) =>
      section.pluginId === pluginId && section.experimental_page === undefined,
  );
  if (sections.length === 0) return null;
  return <PluginSettingsSectionList sections={sections} />;
}

export function PluginMobileSettingsSections({
  pluginId,
}: {
  pluginId: string | null;
}) {
  const settingsSections = usePluginSlotKind("settingsSections");
  const sections = settingsSections.filter(
    (section) =>
      section.experimental_page === "mobile" && section.pluginId === pluginId,
  );
  if (sections.length === 0) return null;
  return <PluginSettingsSectionList sections={sections} />;
}

function PluginSettingsSectionList({
  sections,
}: {
  sections: readonly PluginSettingsSectionSlot[];
}) {
  const { i18n } = useLingui();
  const language = i18n.locale;
  const revealed = useOrderedReveal(sections, ORDERED_SETTINGS_SECTIONS);
  return (
    <div className="space-y-6" data-testid="plugin-settings-sections">
      {revealed.map((section) => {
        const key = `${section.pluginId}/${section.id}/${section.generation}`;
        const localized = section.experimental_localizedText?.[language];
        const title = localized?.title ?? section.title;
        const description = localized?.description ?? section.description;
        return (
          <div key={key} className="space-y-3">
            {title === undefined ? null : (
              <h3 className="text-xs font-medium text-foreground">{title}</h3>
            )}
            {description === undefined ? null : (
              <p className="text-xs leading-snug text-subtle-foreground/75">
                {description}
              </p>
            )}
            <PluginSlotMount
              pluginId={section.pluginId}
              slotKind="settingsSection"
              slotId={section.id}
            >
              <section.component experimental_language={language} />
            </PluginSlotMount>
          </div>
        );
      })}
    </div>
  );
}
