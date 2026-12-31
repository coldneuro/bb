import type { ExperimentKey } from "@bb/domain";
import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

export const EARLY_ADOPTER_LABEL = msg`Early adopter`;

export const EXPERIMENT_DEFINITIONS = {
  compactExpiredCache: {
    label: msg`Compact before resuming expired sessions`,
    description: msg`When an idle thread holds at least 100k tokens and its prompt cache has expired, the composer offers to compact before your next send. Works with supported providers (e.g. Claude Code, Pi).`,
  },
  performanceDiagnostics: {
    label: msg`Server performance diagnostics`,
    description: msg`Collect CPU profiles and detailed performance logs while the server was launched with --perf-diagnostics. Turning this off stops collection; saved profiles remain.`,
  },
  pluginUpdates: {
    label: msg`Plugin updates`,
    description: msg`List plugins with updates on the Updates page, update them one by one or all at once, and count them in the sidebar updates badge.`,
  },
  serverRoutes: {
    label: msg`Multiple server routes and device sign-in`,
    description: msg`Machines learn every route in Settings → Machines (such as bb connect, Tailscale, the local network or your own address) and connect over the highest one in your order that answers. Adds Settings → Devices, where you sign in other browsers, phones and computers and can require sign-in, which the Local network route needs. Turning this off also turns off Require sign-in.`,
  },
  inlineVisEmbedAssets: {
    label: msg`Show images in remote inline visualizations`,
    description: msg`Inline visualizations of HTML files carry the images, stylesheets, scripts and media they reference, so those load when you use bb through bb connect. A page with many or large files takes longer to appear.`,
  },
  replyToThreads: {
    label: msg`Reply to several threads`,
    description: msg`Select threads in the sidebar and choose Reply to N threads to send one follow-up to all of them from a single composer. Threads that are working queue it or take it now, following your follow-up setting.`,
  },
  bbHarness: {
    label: msg`bb harness`,
    description: msg`An agent that runs inside the bb server and reaches your machines through its tools, so a thread needs no project and no machine to start. Adds bb harness to the model picker; sign in to a model provider under Settings → Plugins → bb harness. While this is off, bb harness threads can be read but not continued.`,
  },
  mcpGateway: {
    label: msg`MCP connections`,
    description: msg`Connect an MCP server to bb once and its tools are there for agents. Manage connections with bb mcp-gateway; header values such as API keys are stored encrypted on this server and are never shown again.`,
  },
  sidebarPagination: {
    label: msg`Sidebar pagination`,
    description: msg`Load the Custom thread list in pages on desktop and mobile when using default sorting and grouping. Pinned threads are always shown.`,
  },
  storedTimeline: {
    label: msg`Faster timelines`,
    description: msg`Keep each thread's timeline ready to show instead of rebuilding it from the thread's history, so long threads open and update faster. bb checks each kept timeline against a rebuilt one and goes back to rebuilding if they differ.`,
  },
  serverMove: {
    label: msg`Server move`,
    description: msg`Move the bb server to another machine from Settings → Machines, and export or import server data with bb server.`,
  },
} satisfies Record<
  ExperimentKey,
  { label: MessageDescriptor; description: MessageDescriptor }
>;
