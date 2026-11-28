#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Mutation.sh. See the file LICENSE in this package.
//
// Runs the `mutation` binary of the platform package that npm installed beside this one (an optional
// dependency), under the name it was invoked by (`mutation` or `mut`), with this process's arguments and
// stdio, and ends as the binary ended: its exit code, or
// the same signal raised again on this process, so a shell sees 130 for an interrupt, never 0.
//
// It installs nothing: the binary updates itself into the user's own folder of versions and runs the
// newest of them, so npm keeps sole charge of this package.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { constants } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { invoked } from "./layout.mjs";

const supported = ["darwin-arm64", "linux-x64", "linux-arm64", "win32-x64"];
const platform = `${process.platform}-${process.arch}`;
const windows = process.platform === "win32";
const binary = `@mutationhq/cli-${platform}/bin/mutation${windows ? ".exe" : ""}`;

const name = invoked(process.argv[1]);

// The platform package of this installation alone, nested in this package or beside it, never one that
// Node's other search paths (NODE_PATH, the home folder's) would find.
// Under Yarn's Plug'n'Play, which keeps no node_modules, its own resolution of this package's dependency.
const own = dirname(dirname(fileURLToPath(import.meta.url)));
const resolved = () => {
  try {
    return createRequire(import.meta.url).resolve(binary);
  } catch {
    return undefined;
  }
};
const path = process.versions.pnp
  ? resolved()
  : [join(own, "node_modules", binary), join(dirname(dirname(own)), binary)].find((candidate) => existsSync(candidate));
if (!path) {
  const known = supported.includes(platform);
  process.stderr.write(
    known
      ? `${name}: the package @mutationhq/cli-${platform} is not installed.\n` +
          "  fix: install @mutationhq/cli again with optional dependencies included (npm install --include=optional)\n"
      : `${name}: no build for ${platform}.\n` +
          `  supported: ${supported.join(", ")}\n`,
  );
  process.exit(1);
}

const child = spawn(path, process.argv.slice(2), { stdio: "inherit", argv0: name });

// On Windows the console gives Ctrl+C to the binary too, and Node's kill would end it at once, losing its
// exit; there the launcher only waits for it.
const forward = (signal) => () => {
  if (!windows) child.kill(signal);
};
const handlers = { SIGINT: forward("SIGINT"), SIGTERM: forward("SIGTERM") };
for (const [signal, handler] of Object.entries(handlers)) process.on(signal, handler);

child.on("error", (error) => {
  process.stderr.write(`${name}: could not run ${path}: ${error.message}\n`);
  process.exit(1);
});

child.on("exit", (code, signal) => {
  for (const [name, handler] of Object.entries(handlers)) process.off(name, handler);
  if (signal) {
    process.kill(process.pid, signal);
    // Where raising it did not end this process (Windows), the shell's convention for a signal.
    process.exit(128 + (constants.signals[signal] ?? 0));
  }
  process.exit(code ?? 1);
});
