#!/usr/bin/env node
/* eslint-disable no-console */
"use strict";

const path = require("path");
const { startServer } = require("next/dist/server/lib/start-server");

const DEFAULT_PORT = 3000;

function parseArgValue(longName) {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === `--${longName}` && args[i + 1]) {
      return args[i + 1];
    }
    const prefix = `--${longName}=`;
    if (arg.startsWith(prefix)) {
      return arg.slice(prefix.length);
    }
  }
  return undefined;
}

async function main() {
  const dir = path.resolve(process.env.NEXT_PRIVATE_DEV_DIR || ".");
  const hostArg = parseArgValue("hostname") || process.env.HOST;
  const portEnv = parseArgValue("port") ?? process.env.PORT;
  const portNumber = portEnv !== undefined ? Number(portEnv) : undefined;
  const port = Number.isFinite(portNumber) && portNumber > 0 ? portNumber : undefined;

  const startOptions = {
    dir,
    isDev: true,
    allowRetry: port === undefined,
    hostname: hostArg,
    port: port ?? DEFAULT_PORT
  };

  if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = "development";
  }

  console.log(
    `Starting Next.js dev server in ${dir} (port ${startOptions.port}, hostname ${
      hostArg ?? "localhost"
    })`
  );

  await startServer(startOptions);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
