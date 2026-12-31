import { msg } from "@lingui/core/macro";
import type { MessageDescriptor } from "@lingui/core";
import type { EnvironmentHostLifecycle } from "@bb/domain";

export type MachineRemovalStatus = Exclude<EnvironmentHostLifecycle, "active">;

export const machineRemovalLabels: Record<
  MachineRemovalStatus,
  MessageDescriptor
> = {
  removed: msg`Machine removed`,
  removing: msg`Machine removal in progress`,
  "cleanup-failed": msg`Machine cleanup failed`,
};

export const machineRemovalDescriptions: Record<
  MachineRemovalStatus,
  MessageDescriptor
> = {
  removed: msg`This thread’s machine was removed. You can still view its history.`,
  removing: msg`This thread is unavailable while its machine is being removed. Its history will be preserved.`,
  "cleanup-failed": msg`This thread is unavailable while machine cleanup is pending. Retry cleanup in machine settings, or remove the machine without cleanup if it is gone.`,
};
