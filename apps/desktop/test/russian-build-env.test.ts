import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyRussianBuildEnv,
  resolveRussianBuildEnv,
} from "../src/russian-build-env.js";

const homeDir = "/home/tester";
const ownProfile = {
  BB_DATA_DIR: join(homeDir, ".bb-ru"),
  BB_DEFAULT_LANGUAGE: "ru",
  BB_HOST_DAEMON_PORT: "19273",
  BB_SERVER_PORT: "19272",
};

describe("Russian desktop build environment", () => {
  it("uses its own profile, ports and language by default", () => {
    expect(resolveRussianBuildEnv({ env: { PATH: "/bin" }, homeDir })).toEqual({
      ...ownProfile,
      PATH: "/bin",
    });
  });

  it("ignores the profile of the bb thread it was started from", () => {
    const env: NodeJS.ProcessEnv = {
      BB_DATA_DIR: "/home/tester/.bb",
      BB_HOST_DAEMON_PORT: "38887",
      BB_SERVER_URL: "http://127.0.0.1:38886",
      BB_THREAD_ID: "thr_other",
      BB_THREAD_TOKEN: "token",
      PATH: "/bin",
    };
    applyRussianBuildEnv({ env, homeDir });
    expect(env).toEqual({ ...ownProfile, PATH: "/bin" });
  });

  it("keeps a profile the user configured", () => {
    expect(
      resolveRussianBuildEnv({
        env: {
          BB_DATA_DIR: "/data/bb",
          BB_DEFAULT_LANGUAGE: "en",
          BB_SERVER_PORT: "20000",
        },
        homeDir,
      }),
    ).toEqual({
      BB_DATA_DIR: "/data/bb",
      BB_DEFAULT_LANGUAGE: "en",
      BB_HOST_DAEMON_PORT: "19273",
      BB_SERVER_PORT: "20000",
    });
  });
});
