import { useLingui } from "@lingui/react/macro";
import { defineSplit } from "@/lib/define-split";
import { PickerLoadingRows } from "./PickerLoadingRows";

function ModelReasoningMenuLoading() {
  const { t } = useLingui();
  return (
    <div className="px-1 pt-2">
      <PickerLoadingRows
        label={t`Loading model picker`}
        rowDataAttribute="data-model-menu-loading-row"
      />
    </div>
  );
}

export const ModelReasoningMenu = defineSplit({
  id: "model-reasoning-menu",
  load: () =>
    import("./ModelReasoningMenu").then((module) => module.ModelReasoningMenu),
  loading: ModelReasoningMenuLoading,
  tier: "preload",
});
