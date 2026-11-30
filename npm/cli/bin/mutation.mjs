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
import { readFileSync, statSync } from "node:fs";
import Module from "node:module";
import { constants } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { invoked } from "./layout.mjs";

const supported = ["darwin-arm64", "linux-x64", "linux-arm64", "win32-x64"];
const platform = `${process.platform}-${process.arch}`;
const windows = process.platform === "win32";
const pkg = `@mutationhq/cli-${platform}`;

const name = invoked(process.argv[1]);

// This package's own folder and manifest, and the version of the platform package it declares.
const script = fileURLToPath(import.meta.url);
const own = dirname(dirname(script));
const manifest = (folder) => {
  try {
    return JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
  } catch {
    return undefined;
  }
};
const declared = manifest(own)?.optionalDependencies?.[pkg];

// Under Yarn's Plug'n'Play, the folder that the PnP API managing this very file gives its dependency
// (undefined where no PnP API manages it, whatever `process.versions.pnp` says; null where PnP declares no
// such dependency, so a fallback or `NODE_PATH` never stands in for it).
const pnp = () => {
  const api = Module.findPnpApi?.(script);
  if (!api) return undefined;
  const issuer = api.findPackageLocator(script);
  const reference = issuer && api.getPackageInformation(issuer)?.packageDependencies?.get(pkg);
  if (reference == null) return null;
  const locator = Array.isArray(reference) ? { name: reference[0], reference: reference[1] } : { name: pkg, reference };
  return api.getPackageInformation(locator)?.packageLocation ?? null;
};

// The platform package of this installation alone: PnP's answer, or else nested in this package or beside
// it, in that order, never one that Node's other search paths (NODE_PATH, the home folder's) would find; the
// first whose manifest names it at the exact version this package declares, so another version a project
// installed beside it never runs, and that holds its binary, so an incomplete copy hides no whole one.
const managed = pnp();
const folders = managed === undefined ? [join(own, "node_modules", pkg), join(dirname(dirname(own)), pkg)] : managed ? [managed] : [];
const binaryOf = (folder) => join(folder, "bin", windows ? "mutation.exe" : "mutation");
const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() === true;
const folder = folders.find((at) => {
  const found = manifest(at);
  return declared !== undefined && found?.name === pkg && found?.version === declared && isFile(binaryOf(at));
});
if (!folder) {
  const known = supported.includes(platform);
  process.stderr.write(
    known
      ? `${name}: the package ${pkg}@${declared} is not installed.\n` +
          "  fix: install @mutationhq/cli again the way you installed it, optional dependencies included (npm's global install: npm install --global --include=optional @mutationhq/cli)\n"
      : `${name}: no build for ${platform}.\n` +
          `  supported: ${supported.join(", ")}\n`,
  );
  process.exit(1);
}
const path = binaryOf(folder);

// On Windows the console gives Ctrl+C and Ctrl+Break to the binary too, and Node's kill would end it at
// once, losing its exit; there the launcher only waits for it, Ctrl+Break included, which would otherwise
// end Node first. The handlers are in place before the binary starts, so no signal comes between.
let child;
const forward = (signal) => () => {
  if (windows) return;
  if (child) child.kill(signal);
  else process.exit(128 + (constants.signals[signal] ?? 0));
};
const handlers = { SIGINT: forward("SIGINT"), SIGTERM: forward("SIGTERM"), ...(windows ? { SIGBREAK: forward("SIGBREAK") } : {}) };
for (const [signal, handler] of Object.entries(handlers)) process.on(signal, handler);

child = spawn(path, process.argv.slice(2), { stdio: "inherit", argv0: name });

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
