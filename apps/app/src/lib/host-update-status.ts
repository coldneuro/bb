import { msg } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";
import type { Host } from "@bb/domain";
import { HOST_DAEMON_PROTOCOL_VERSION } from "@bb/host-daemon-contract/protocol";

const HOST_UPDATE_STALL_THRESHOLD_MS = 2 * 60 * 1000;

export function hostNeedsUpdate(host: Host): boolean {
  return (
    host.status === "disconnected" &&
    host.lastRejectedProtocolVersion !== null &&
    host.lastRejectedProtocolVersion !== HOST_DAEMON_PROTOCOL_VERSION
  );
}

export function hostCanRetryUpdate(host: Host): boolean {
  return (
    hostNeedsUpdate(host) &&
    host.lastRejectedProtocolVersion !== null &&
    host.lastRejectedProtocolVersion < HOST_DAEMON_PROTOCOL_VERSION
  );
}

export function hostUpdateIsStalled(host: Host, now: number): boolean {
  return (
    hostCanRetryUpdate(host) &&
    now - host.updatedAt >= HOST_UPDATE_STALL_THRESHOLD_MS
  );
}

export function formatHostUpdateStatus(
  host: Host,
  translate: Translate,
): string | null {
  if (!hostNeedsUpdate(host)) {
    return null;
  }
  return translate(
    msg`Needs update · daemon protocol ${String(host.lastRejectedProtocolVersion)} · server protocol ${HOST_DAEMON_PROTOCOL_VERSION}`,
  );
}
