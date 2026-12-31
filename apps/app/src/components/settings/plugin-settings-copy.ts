import { useCallback } from "react";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";

const bundledPluginNames = new Map([
  ["provider-acp", msg`ACP providers`],
  ["bb-account", msg`bb account`],
  ["bb-guide", msg`BB guide`],
  ["provider-claude-code", msg`Claude Code provider`],
  ["provider-codex", msg`Codex provider`],
  ["concurrency-limit", msg`Concurrency limit`],
  ["custom-instructions", msg`Custom instructions`],
  ["bb--github-pr-status", msg`GitHub PR Status`],
  ["keep-awake", msg`Keep Awake`],
  ["bb--mcp-gateway", msg`MCP connections`],
  ["provider-retry", msg`Provider retry`],
  ["bb--provider-usage", msg`Provider usage`],
  ["push-notifications", msg`Push notifications`],
  ["environment-git-worktree", msg`Worktree`],
]);

const bundledPluginDescriptions = new Map([
  [
    "bb--harness",
    msg`A harness tuned for bb, based on pi-durable: an agent that runs inside the bb server, with no machine of its own.`,
  ],
  ["provider-claude-code", msg`Run bb threads with Claude Code.`],
  ["provider-codex", msg`Run bb threads with Codex.`],
]);

const bundledPluginFields = new Map([
  [
    "provider-claude-code/memoryEnabled",
    {
      label: msg`Claude Code memory`,
      description: msg`Allow Claude Code to read and write its native auto-memory for bb threads.`,
    },
  ],
  [
    "provider-claude-code/subagentsDisabled",
    {
      label: msg`Disable provider subagents`,
      description: msg`Hide Claude Code's native subagent tools so agents use bb for delegation. Changes restart Claude before the next turn, preserving the conversation.`,
    },
  ],
  [
    "provider-claude-code/workflowsDisabled",
    {
      label: msg`Disable Workflow tool`,
      description: msg`Hide Claude Code's native Workflow tool for bb threads.`,
    },
  ],
  [
    "provider-claude-code/disable1MContext",
    {
      label: msg`Disable 1M context`,
      description: msg`Disable the 1M-token context window for Claude Code threads. Applies on the next turn.`,
    },
  ],
  [
    "provider-claude-code/chromeEnabled",
    {
      label: msg`Claude in Chrome`,
      description: msg`Start Claude Code with the Claude in Chrome browser tools. Needs the Chrome extension and a claude.ai login on the host.`,
    },
  ],
  [
    "provider-claude-code/artifactsEnabled",
    {
      label: msg`Claude Artifacts`,
      description: msg`Give Claude Code its Artifact tools to read, publish, and edit claude.ai artifacts. Claude may publish private pages to claude.ai without asking. Needs a claude.ai login on the host. Applies on the next turn.`,
    },
  ],
  [
    "provider-claude-code/sandboxEnabled",
    {
      label: msg`Claude Code sandbox`,
      description: msg`Run Bash commands in Claude Code's sandbox in Accept Edits and Approve for me modes. Turn off to use Claude Code's own command approvals and sandbox settings instead.`,
    },
  ],
  [
    "provider-claude-code/fullAccessApprovalsEnabled",
    {
      label: msg`Approvals in Full Access`,
      description: msg`Show Claude Code's own approval prompts in Full Access: permissions.ask rules, PreToolUse hooks that answer ask, and Claude Code's built-in safety checks. Off approves every request, so unattended threads never wait. Applies on the next turn.`,
    },
  ],
  [
    "provider-claude-code/commandDescriptionsEnabled",
    {
      label: msg`Command descriptions`,
      description: msg`Title Bash command rows with Claude's short description of the command instead of the command itself. Approval prompts still show the command. Takes effect from each thread's next message; existing rows keep their titles.`,
    },
  ],
  [
    "provider-codex/memoryEnabled",
    {
      label: msg`Codex memory`,
      description: msg`Allow Codex to recall existing memories and generate new memories from bb threads.`,
    },
  ],
  [
    "provider-codex/subagentsDisabled",
    {
      label: msg`Disable provider subagents`,
      description: msg`Prevent Codex from starting native subagents so agents use bb for delegation.`,
    },
  ],
]);

type Translate = (message: MessageDescriptor) => string;

export function localizePluginSettingsDescription(
  pluginId: string,
  description: string | null,
  translate: Translate,
): string | null {
  const copy = bundledPluginDescriptions.get(pluginId);
  return description && copy ? translate(copy) : description;
}

export function localizePluginSetting<
  T extends { label: string; description?: string | null },
>(pluginId: string, key: string, field: T, translate: Translate): T {
  const copy = bundledPluginFields.get(`${pluginId}/${key}`);
  if (!copy) return field;
  return {
    ...field,
    label: translate(copy.label),
    ...(field.description ? { description: translate(copy.description) } : {}),
  };
}

export function usePluginSettingsName() {
  const { i18n, t } = useLingui();
  const locale = i18n.locale;
  return useCallback(
    (pluginId: string, name: string) => {
      const translation = bundledPluginNames.get(pluginId);
      return locale === "en" || translation === undefined
        ? name
        : t(translation);
    },
    [locale, t],
  );
}
