import type { MessageDescriptor } from "@lingui/core";
import { msg, plural } from "@lingui/core/macro";
import type { Translate } from "@/i18n/translate";
import { useLingui } from "@lingui/react/macro";
import { useLayoutEffect, useRef, useState } from "react";
import {
  isBackgroundAgentTaskType,
  isBackgroundScriptTaskType,
} from "@bb/domain";
import type { TimelineWorkflowWorkRow } from "@bb/server-contract";
import {
  PROMPT_STACK_CARD_HEADER_BUTTON_CLASS,
  PROMPT_STACK_CARD_ROW_HEIGHT,
  PromptStackCard,
} from "@/components/promptbox/banner/PromptStackCard";
import { LiveDurationText } from "@/components/thread/timeline/LiveDurationText";
import { Icon } from "@bb/shared-ui/icon";
import { useIsCompactViewport } from "@bb/shared-ui/hooks/use-compact-viewport";
import { observeSharedResize } from "@bb/shared-ui/lib/shared-resize-observer";
import { ActivityRowIcon, ActivityRowText } from "@bb/shared-ui/activity-row";
import {
  activityMetaClass,
  activityRowClass,
} from "@bb/shared-ui/activity-row-styles";
import { cn } from "@bb/shared-ui/lib/utils";
import {
  PROMPT_STACK_DISCLOSURE_TRIGGER_CLASS,
  PromptStackHoverChevron,
  useDisclosureFocusHandoff,
  AnimatedDisclosureBody,
} from "@bb/shared-ui/prompt-stack-disclosure";

const BODY_ID = "thread-background-commands-card-body";
const TOGGLE_ID = "thread-background-commands-card-toggle";
const COMPACT_PROMPT_SHELL_MAX_WIDTH_REM = 34;
const DEFAULT_ROOT_FONT_SIZE_PX = 16;

function isCompactPromptShellWidth(width: number): boolean {
  const parsedRootFontSize =
    typeof window === "undefined"
      ? Number.NaN
      : Number.parseFloat(
          window.getComputedStyle(document.documentElement).fontSize,
        );
  const rootFontSize = Number.isFinite(parsedRootFontSize)
    ? parsedRootFontSize
    : DEFAULT_ROOT_FONT_SIZE_PX;
  return width <= COMPACT_PROMPT_SHELL_MAX_WIDTH_REM * rootFontSize;
}

type BackgroundActivityKind = "agent" | "command" | "script";

interface BackgroundActivityDisplay {
  icon: "Code" | "Terminal" | "UserRoundPlus";
  label: MessageDescriptor;
  runningPrefix: MessageDescriptor;
}

const BACKGROUND_ACTIVITY_DISPLAY: Record<
  BackgroundActivityKind,
  BackgroundActivityDisplay & {
    groupLabel: MessageDescriptor;
    collapseLabel: MessageDescriptor;
    runningCount: (count: number) => MessageDescriptor;
    stopLabel: (description: string) => MessageDescriptor;
  }
> = {
  agent: {
    icon: "UserRoundPlus",
    label: msg`Background agent`,
    runningPrefix: msg`Running background agent:`,
    groupLabel: msg`Background agents`,
    collapseLabel: msg`Collapse background agents`,
    runningCount: (count) =>
      msg`${plural(count, { one: "Running # background agent", other: "Running # background agents" })}`,
    stopLabel: (description) => msg`Stop background agent: ${description}`,
  },
  command: {
    icon: "Terminal",
    label: msg`Background command`,
    runningPrefix: msg`Running background command:`,
    groupLabel: msg`Background commands`,
    collapseLabel: msg`Collapse background commands`,
    runningCount: (count) =>
      msg`${plural(count, { one: "Running # background command", other: "Running # background commands" })}`,
    stopLabel: (description) => msg`Stop background command: ${description}`,
  },
  script: {
    icon: "Code",
    label: msg`Background script`,
    runningPrefix: msg`Running background script:`,
    groupLabel: msg`Background scripts`,
    collapseLabel: msg`Collapse background scripts`,
    runningCount: (count) =>
      msg`${plural(count, { one: "Running # background script", other: "Running # background scripts" })}`,
    stopLabel: (description) => msg`Stop background script: ${description}`,
  },
};

function backgroundActivityKind(
  row: TimelineWorkflowWorkRow,
): BackgroundActivityKind {
  if (isBackgroundAgentTaskType(row.taskType)) {
    return "agent";
  }
  return isBackgroundScriptTaskType(row.taskType) ? "script" : "command";
}

function backgroundActivityDisplay(
  row: TimelineWorkflowWorkRow,
): BackgroundActivityDisplay {
  return BACKGROUND_ACTIVITY_DISPLAY[backgroundActivityKind(row)];
}

function sharedBackgroundActivityKind(
  rows: readonly TimelineWorkflowWorkRow[],
): BackgroundActivityKind | null {
  const kinds = new Set(rows.map(backgroundActivityKind));
  const [only] = kinds;
  return kinds.size === 1 && only !== undefined ? only : null;
}

function backgroundActivityGroupLabel(
  rows: readonly TimelineWorkflowWorkRow[],
  translate: Translate,
): string {
  const kind = sharedBackgroundActivityKind(rows);
  return kind === null
    ? translate(msg`Background activity`)
    : translate(BACKGROUND_ACTIVITY_DISPLAY[kind].groupLabel);
}

function BackgroundScriptDetails({ row }: { row: TimelineWorkflowWorkRow }) {
  const { t } = useLingui();
  const script = row.script;
  const outputRef = useRef<HTMLPreElement>(null);
  const output = script?.outputTail ?? null;
  useLayoutEffect(() => {
    const element = outputRef.current;
    if (element !== null) {
      element.scrollTop = element.scrollHeight;
    }
  }, [output]);
  if (script === null) {
    return null;
  }
  const quiet =
    script.currentCall === null &&
    script.lastNotice === null &&
    output === null;
  return (
    <div
      className="ml-5 flex min-w-0 flex-col gap-0.5 pb-1 pr-3 text-xs text-muted-foreground"
      aria-label={t`What ${row.description} is doing`}
    >
      {script.currentCall === null ? null : (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="shrink-0 text-subtle-foreground">{t`Waiting for`}</span>
          <span
            className="min-w-0 truncate font-mono text-2xs"
            title={script.currentCall}
          >
            {script.currentCall}
          </span>
        </div>
      )}
      {script.lastNotice === null ? null : (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="shrink-0 text-subtle-foreground">{t`Said`}</span>
          <span className="min-w-0 line-clamp-2 break-words">
            {script.lastNotice}
          </span>
        </div>
      )}
      {output === null ? null : (
        <pre
          ref={outputRef}
          className="max-h-24 min-w-0 overflow-auto whitespace-pre-wrap break-all rounded-sm bg-muted/40 px-2 py-1 font-mono text-2xs leading-snug text-muted-foreground"
          aria-label={t`Output of ${row.description}`}
        >
          {output}
        </pre>
      )}
      {quiet ? (
        <span className="text-subtle-foreground">{t`Nothing printed yet`}</span>
      ) : null}
    </div>
  );
}

function backgroundActivityModel(row: TimelineWorkflowWorkRow): string | null {
  return isBackgroundAgentTaskType(row.taskType) ? row.model : null;
}

function backgroundActivityAriaLabel(
  row: TimelineWorkflowWorkRow,
  translate: Translate,
): string {
  const label = translate(backgroundActivityDisplay(row).label);
  const model = backgroundActivityModel(row);
  return model
    ? translate(msg`${label}: ${row.description} · Model ${model}`)
    : `${label}: ${row.description}`;
}

function compactBackgroundActivityLabel(
  rows: readonly TimelineWorkflowWorkRow[],
  translate: Translate,
): string {
  const kind = sharedBackgroundActivityKind(rows);
  if (kind === null) {
    return translate(
      msg`${plural(rows.length, { one: "Running # background activity", other: "Running # background activities" })}`,
    );
  }
  return translate(BACKGROUND_ACTIVITY_DISPLAY[kind].runningCount(rows.length));
}

function BackgroundActivitySummary({ row }: { row: TimelineWorkflowWorkRow }) {
  const { t } = useLingui();
  const display = backgroundActivityDisplay(row);
  const model = backgroundActivityModel(row);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-1 text-left">
      <span
        className={cn(
          "shrink-0 whitespace-nowrap",
          activityMetaClass("active"),
        )}
      >
        {t(display.runningPrefix)}
      </span>
      <ActivityRowText
        state="active"
        className="min-w-0 truncate"
        title={row.description}
      >
        {row.description}
      </ActivityRowText>
      {model ? (
        <span
          className={cn(
            "shrink-0 whitespace-nowrap font-mono text-2xs",
            activityMetaClass("active"),
          )}
          title={t`Model: ${model}`}
        >
          {model}
        </span>
      ) : null}
    </span>
  );
}

function StopBackgroundActivityButton({
  row,
  onStop,
}: {
  row: TimelineWorkflowWorkRow;
  onStop: (row: TimelineWorkflowWorkRow) => void;
}) {
  const { t } = useLingui();
  const stopLabel =
    BACKGROUND_ACTIVITY_DISPLAY[backgroundActivityKind(row)].stopLabel;
  return (
    <button
      type="button"
      className="relative cursor-pointer rounded-sm text-muted-foreground underline decoration-transparent underline-offset-2 transition-colors after:absolute after:-inset-x-1.5 after:-inset-y-2 after:content-[''] hover:text-destructive-text hover:decoration-current focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      aria-label={t(stopLabel(row.description))}
      onClick={() => onStop(row)}
    >
      {t`Stop`}
    </button>
  );
}

function BackgroundActivityTrailing({
  row,
  onStop,
}: {
  row: TimelineWorkflowWorkRow;
  onStop: (row: TimelineWorkflowWorkRow) => void;
}) {
  return (
    <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-subtle-foreground">
      <span className="tabular-nums">
        <LiveDurationText startedAt={row.script?.startedAt ?? row.startedAt} />
      </span>
      {row.stoppable ? (
        <>
          <span aria-hidden="true">·</span>
          <StopBackgroundActivityButton row={row} onStop={onStop} />
        </>
      ) : null}
    </span>
  );
}

interface ThreadBackgroundCommandsCardProps {
  commands: TimelineWorkflowWorkRow[];
  isExpanded: boolean;
  onToggle: () => void;
  onStop: (row: TimelineWorkflowWorkRow) => void;
}

function readIsCompactCard(width: number): boolean | null {
  return width > 0 ? isCompactPromptShellWidth(width) : null;
}

export function ThreadBackgroundCommandsCard({
  commands,
  isExpanded,
  onToggle,
  onStop,
}: ThreadBackgroundCommandsCardProps) {
  const newest = commands[0];
  if (!newest) {
    return null;
  }
  return (
    <BackgroundCommandsCard
      commands={commands}
      newest={newest}
      isExpanded={isExpanded}
      onToggle={onToggle}
      onStop={onStop}
    />
  );
}

function BackgroundCommandsCard({
  commands,
  newest,
  isExpanded,
  onToggle,
  onStop,
}: ThreadBackgroundCommandsCardProps & { newest: TimelineWorkflowWorkRow }) {
  const { t } = useLingui();
  const isCompactViewport = useIsCompactViewport();
  const cardRef = useRef<HTMLElement>(null);
  const [isCompactCard, setIsCompactCard] = useState<boolean | null>(null);
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (card === null || typeof ResizeObserver === "undefined") return;
    setIsCompactCard(readIsCompactCard(card.getBoundingClientRect().width));
    return observeSharedResize(card, {
      read: (entry) =>
        readIsCompactCard(
          entry?.borderBoxSize?.[0]?.inlineSize ??
            card.getBoundingClientRect().width,
        ),
      write: setIsCompactCard,
    });
  }, []);
  const { triggerRef, collapseRef, onTriggerClick, onCollapseClick } =
    useDisclosureFocusHandoff(isExpanded, onToggle);
  const isCompact = isCompactCard ?? isCompactViewport;
  const hasScript = commands.some(
    (row) => backgroundActivityKind(row) === "script",
  );
  const canExpand = commands.length > 1 || isCompact || hasScript;
  const summaryLabel = compactBackgroundActivityLabel(commands, t);
  const showNewestInSummary = !isCompact && !isExpanded;
  const newestDisplay = backgroundActivityDisplay(newest);
  const groupLabel = backgroundActivityGroupLabel(commands, t);
  const sharedKind = sharedBackgroundActivityKind(commands);
  const showNewestTrailing = showNewestInSummary && commands.length === 1;

  return (
    <PromptStackCard
      rootRef={cardRef}
      ariaLabel={groupLabel}
      className="overflow-hidden"
      style={{ minHeight: PROMPT_STACK_CARD_ROW_HEIGHT }}
    >
      <div
        className={activityRowClass(
          "active",
          "flex items-center rounded-none p-0",
        )}
      >
        {canExpand ? (
          <button
            type="button"
            id={TOGGLE_ID}
            aria-expanded={isExpanded}
            aria-controls={BODY_ID}
            aria-label={
              showNewestInSummary
                ? `${summaryLabel}: ${newest.description}`
                : summaryLabel
            }
            ref={triggerRef}
            onClick={onTriggerClick}
            className={cn(
              PROMPT_STACK_CARD_HEADER_BUTTON_CLASS,
              PROMPT_STACK_DISCLOSURE_TRIGGER_CLASS,
            )}
          >
            <ActivityRowIcon
              state="active"
              name={newestDisplay.icon}
              className="size-3.5 shrink-0"
            />
            <span className="flex min-w-0 flex-1 items-center gap-1 text-left">
              <span
                className={cn(
                  "min-w-0 truncate font-medium",
                  showNewestInSummary && "shrink-0",
                )}
              >
                {summaryLabel}
              </span>
              {showNewestInSummary ? (
                <>
                  <span
                    aria-hidden="true"
                    className={activityMetaClass("active")}
                  >
                    ·
                  </span>
                  <span
                    className={cn(
                      "min-w-0 truncate",
                      activityMetaClass("active"),
                    )}
                    title={newest.description}
                  >
                    {newest.description}
                  </span>
                </>
              ) : null}
            </span>
            <PromptStackHoverChevron isExpanded={isExpanded} />
          </button>
        ) : null}
        {canExpand && showNewestTrailing ? (
          <span className="shrink-0 pr-3 text-xs">
            <BackgroundActivityTrailing row={newest} onStop={onStop} />
          </span>
        ) : null}
        {canExpand ? null : (
          <div
            className="flex min-h-8 w-full min-w-0 cursor-default items-center gap-1.5 rounded-none px-3 py-1.5 text-xs text-foreground"
            aria-label={backgroundActivityAriaLabel(newest, t)}
          >
            <ActivityRowIcon
              state="active"
              name={newestDisplay.icon}
              className="size-3.5 shrink-0"
            />
            <BackgroundActivitySummary row={newest} />
            <BackgroundActivityTrailing row={newest} onStop={onStop} />
          </div>
        )}
      </div>
      {canExpand ? (
        <AnimatedDisclosureBody
          id={BODY_ID}
          labelledBy={TOGGLE_ID}
          isExpanded={isExpanded}
          collapsedBorder="none"
          collapseLabel={
            sharedKind === null
              ? t`Collapse background activity`
              : t(BACKGROUND_ACTIVITY_DISPLAY[sharedKind].collapseLabel)
          }
          collapseRef={collapseRef}
          onCollapse={onCollapseClick}
        >
          <div className="flex flex-col gap-0.5 py-1">
            {commands.map((row) => {
              const display = backgroundActivityDisplay(row);
              const model = backgroundActivityModel(row);
              return (
                <div key={row.id} className="flex min-w-0 flex-col">
                  <div
                    className={cn(
                      "flex min-w-0 gap-1.5 px-3 py-0.5 text-xs",
                      isCompact ? "items-start" : "items-center",
                    )}
                  >
                    <span className="flex h-[1lh] shrink-0 items-center">
                      <Icon
                        name={display.icon}
                        className="size-3.5 text-muted-foreground/60"
                        aria-hidden="true"
                      />
                    </span>
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-muted-foreground",
                        isCompact ? "line-clamp-2 break-all" : "truncate",
                      )}
                      title={row.description}
                    >
                      {row.description}
                    </span>
                    {model ? (
                      <span
                        className="shrink-0 whitespace-nowrap font-mono text-2xs text-subtle-foreground"
                        title={t`Model: ${model}`}
                      >
                        {model}
                      </span>
                    ) : null}
                    {isExpanded ? (
                      <BackgroundActivityTrailing row={row} onStop={onStop} />
                    ) : null}
                  </div>
                  {isExpanded ? <BackgroundScriptDetails row={row} /> : null}
                </div>
              );
            })}
          </div>
        </AnimatedDisclosureBody>
      ) : null}
    </PromptStackCard>
  );
}
