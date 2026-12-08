import type { CommandReceipt } from "./types.js";

export function toMarkdown(receipt: CommandReceipt): string {
  const outcome = receipt.exitCode ?? receipt.signal ?? "not started";
  const fence = fenceFor(receipt.stdoutTail, receipt.stderrTail);
  const lines = [
    "# Command Receipt",
    "",
    "| Command | Exit code | Timed out | Duration | Started | Finished |",
    "| --- | ---: | --- | ---: | --- | --- |",
    `| \`${escapePipes(receipt.command.join(" "))}\` | ${outcome} | ${receipt.timedOut ? "yes" : "no"} | ${receipt.durationMs} ms | ${receipt.startedAt} | ${receipt.finishedAt} |`,
    "",
    "## Context",
    "",
    `- CWD: \`${receipt.cwd}\``
  ];

  if (receipt.timeoutMs) {
    lines.push(`- Timeout: ${receipt.timeoutMs} ms`);
  }

  lines.push(`- Node: \`${receipt.environment.node}\``);
  lines.push(`- Platform: \`${receipt.environment.platform}/${receipt.environment.arch}\``);
  if (receipt.environment.shell) {
    lines.push(`- Shell: \`${receipt.environment.shell}\``);
  }

  if (receipt.git) {
    lines.push(`- Git SHA: \`${receipt.git.sha || "unknown"}\``);
    lines.push(`- Git branch: \`${receipt.git.branch || "unknown"}\``);
    lines.push(`- Git dirty: ${receipt.git.dirty ? "yes" : "no"}`);
  }

  lines.push("");
  lines.push("## Stdout Tail");
  lines.push("");
  lines.push(`${fence}text`);
  lines.push(receipt.stdoutTail.trimEnd());
  lines.push(fence);
  lines.push("");
  lines.push("## Stderr Tail");
  lines.push("");
  lines.push(`${fence}text`);
  lines.push(receipt.stderrTail.trimEnd());
  lines.push(fence);
  lines.push("");

  return lines.join("\n");
}

function escapePipes(value: string): string {
  return value.replaceAll("|", "\\|");
}

function fenceFor(...values: string[]): string {
  const runs = values.join("\n").match(/`+/g) ?? [];
  const longest = runs.reduce((length, run) => Math.max(length, run.length), 2);
  return "`".repeat(longest + 1);
}
