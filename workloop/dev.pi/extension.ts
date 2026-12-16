import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { type ExtensionAPI, isToolCallEventType } from "@earendil-works/pi-coding-agent";

const EXT_DIR = dirname(fileURLToPath(import.meta.url));
const WORKLOOP_ROOT = resolve(EXT_DIR, "..");
const STATE_SH = join(WORKLOOP_ROOT, "skills", "state", "scripts", "state.sh");
const GUARD_SH = join(WORKLOOP_ROOT, "skills", "guard", "scripts", "guard.sh");

function runScript(script: string, args: string[], cwd: string, stdin?: string) {
  return spawnSync(script, args, {
    cwd,
    input: stdin,
    encoding: "utf8",
    timeout: 10_000,
  });
}

function hasStore(cwd: string): boolean {
  const dir = process.env.WORKLOOP_DIR || join(cwd, ".workloop");
  return existsSync(join(dir, "store.json"));
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    if (!hasStore(ctx.cwd)) return;
    const res = runScript(STATE_SH, ["boot"], ctx.cwd);
    if (res.status === 0 && res.stdout.trim()) {
      ctx.ui.notify(res.stdout.trim(), "info");
    }
  });

  pi.on("session_before_compact", async (_event, ctx) => {
    if (!hasStore(ctx.cwd)) return;
    const res = runScript(STATE_SH, ["boot"], ctx.cwd);
    if (res.status === 0 && res.stdout.trim()) {
      ctx.ui.notify(`workloop preCompact:\n${res.stdout.trim()}`, "info");
    }
  });

  pi.on("tool_call", async (event, ctx) => {
    if (!isToolCallEventType("bash", event)) return;
    const cmd = event.input.command ?? "";
    const res = runScript(GUARD_SH, ["pre"], ctx.cwd, cmd);
    if (res.status !== 0) {
      const reason = (res.stderr || res.stdout || "Blocked by workloop guard").trim();
      return { block: true, reason };
    }
  });

  pi.on("tool_result", async (event, ctx) => {
    if (!event.isError || !hasStore(ctx.cwd)) return;
    const text = event.content
      .map((c) => ("text" in c && typeof c.text === "string" ? c.text : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .slice(0, 80) || "error";
    const res = runScript(GUARD_SH, ["fail", event.toolName, text], ctx.cwd);
    if (res.status === 3) {
      const msg = (res.stderr || "GUARD HARD STOP: stagnation detected — diagnose and pivot").trim();
      ctx.ui.notify(msg, "warning");
      return {
        content: [...event.content, { type: "text" as const, text: `\n${msg}` }],
      };
    }
  });
}
