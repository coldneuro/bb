import { useLingui } from "@lingui/react/macro";
import { Switch } from "@bb/shared-ui/switch";
import { useAtom } from "jotai";
import { SettingsWithControl } from "@bb/shared-ui/settings-section";
import { dimInactiveSplitsAtom } from "@/lib/split-layout/atoms";

export function SplitDimmingSetting() {
  const { t } = useLingui();
  const label = t`Fade inactive splits`;
  const [dimsInactiveSplits, setDimsInactiveSplits] = useAtom(
    dimInactiveSplitsAtom,
  );

  return (
    <SettingsWithControl
      label={label}
      description={t`Fade out splits that do not have focus.`}
    >
      <Switch
        checked={dimsInactiveSplits}
        onCheckedChange={setDimsInactiveSplits}
        aria-label={label}
      />
    </SettingsWithControl>
  );
}
