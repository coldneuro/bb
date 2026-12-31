import { homedir } from "node:os";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  resolveCurrentDevInstanceConfig,
  resolveDevInstanceConfigFromEnv,
  toDevProcessEnv,
} from "../src/runtime.js";

const oldRoot = resolve(homedir(), "old", "bb");
const newRoot = resolve(homedir(), "new", "bb");

describe("moved development checkout", () => {
  it("keeps the profile and ports of the checkout it replaces", () => {
    const original = resolveCurrentDevInstanceConfig(oldRoot);
    const moved = resolveDevInstanceConfigFromEnv({
      env: { BB_DEV_INSTANCE_ROOT: oldRoot },
      repoRoot: newRoot,
    });
    expect(moved).toEqual({ ...original, repoRoot: newRoot });
    expect(resolveCurrentDevInstanceConfig(newRoot).dataDir).not.toBe(
      original.dataDir,
    );
  });

  it("uses the checkout's own identity without the setting and rejects relative paths", () => {
    expect(
      resolveDevInstanceConfigFromEnv({
        env: { BB_DEV_INSTANCE_ROOT: " " },
        repoRoot: newRoot,
      }),
    ).toEqual(resolveCurrentDevInstanceConfig(newRoot));
    expect(() =>
      resolveDevInstanceConfigFromEnv({
        env: { BB_DEV_INSTANCE_ROOT: "old/bb" },
        repoRoot: newRoot,
      }),
    ).toThrow(/absolute path/u);
  });

  it("does not hand the borrowed identity to child processes", () => {
    const env = toDevProcessEnv({
      baseEnv: { BB_DEV_INSTANCE_ROOT: oldRoot },
      config: resolveCurrentDevInstanceConfig(newRoot),
    });
    expect(env.BB_DEV_INSTANCE_ROOT).toBeUndefined();
  });
});
