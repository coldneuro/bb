import { join } from "node:path";
import { stripThreadContextEnv } from "@bb/config/runtime";

const RUSSIAN_DATA_DIR_NAME = ".bb-ru";
const RUSSIAN_SERVER_PORT = "19272";
const RUSSIAN_HOST_DAEMON_PORT = "19273";
const FOREIGN_PROFILE_ENV_KEYS: readonly string[] = [
  "BB_CLI",
  "BB_CLI_DIR",
  "BB_DATA_DIR",
  "BB_HOST_DAEMON_PORT",
  "BB_PROJECT_ID",
  "BB_SERVER_PORT",
  "BB_SERVER_URL",
];

export function resolveRussianBuildEnv(args: {
  env: NodeJS.ProcessEnv;
  homeDir: string;
}): NodeJS.ProcessEnv {
  const env = stripThreadContextEnv(args.env);
  if (args.env.BB_THREAD_ID !== undefined) {
    for (const key of FOREIGN_PROFILE_ENV_KEYS) {
      delete env[key];
    }
  }
  env.BB_DATA_DIR =
    env.BB_DATA_DIR?.trim() || join(args.homeDir, RUSSIAN_DATA_DIR_NAME);
  env.BB_SERVER_PORT ??= RUSSIAN_SERVER_PORT;
  env.BB_HOST_DAEMON_PORT ??= RUSSIAN_HOST_DAEMON_PORT;
  env.BB_DEFAULT_LANGUAGE ??= "ru";
  return env;
}

export function applyRussianBuildEnv(args: {
  env: NodeJS.ProcessEnv;
  homeDir: string;
}): void {
  const resolved = resolveRussianBuildEnv(args);
  for (const key of Object.keys(args.env)) {
    if (!(key in resolved)) {
      delete args.env[key];
    }
  }
  Object.assign(args.env, resolved);
}
