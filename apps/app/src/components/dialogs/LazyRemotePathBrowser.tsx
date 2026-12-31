import { useLingui } from "@lingui/react/macro";
import type { ComponentProps } from "react";
import { EmptyState } from "@bb/shared-ui/empty-state";
import { defineSplit } from "@/lib/define-split";
import type { RemotePathBrowser } from "./RemotePathBrowser";

function RemotePathBrowserLoading() {
  const { t } = useLingui();
  return (
    <EmptyState
      icon="Spinner"
      iconMotion="spin"
      message={t`Loading folders…`}
      className="px-2 py-3"
    />
  );
}

export const LazyRemotePathBrowser = defineSplit<
  ComponentProps<typeof RemotePathBrowser>
>({
  id: "remote-path-browser",
  load: () =>
    import("./RemotePathBrowser").then((module) => module.RemotePathBrowser),
  loading: RemotePathBrowserLoading,
  tier: "preload",
});
