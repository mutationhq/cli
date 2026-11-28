// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Mutation.sh. See the file LICENSE in this package.
//
// The launcher's tests, on Node's own runner (`node --test npm/cli/bin/`): the name it was invoked by on each
// system's paths, and the launcher run whole on a temporary npm prefix with a fake binary (a copy of Node
// that a preloaded script answers for). Each check is a function that returns what it found wrong, so that
// each one also runs against a planted defect of the launcher and must find it.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { constants, copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sources = { launcher: readFileSync(join(here, "mutation.mjs"), "utf8"), layout: readFileSync(join(here, "layout.mjs"), "utf8") };
const scratch = () => realpathSync(mkdtempSync(join(tmpdir(), "mutation-launcher-")));

// `text` with each pair of `edits` replaced, each found exactly once.
const planted = (text, edits) =>
  edits.reduce((done, [from, to]) => {
    assert.equal(done.split(from).length, 2, `the planted defect's text is in the launcher once: ${from}`);
    return done.replace(from, to);
  }, text);

// A world of npm's global install at a temporary prefix, holding the launcher `text` and a fake binary;
// `run` starts the launcher there and ends with it, `started` lists the names the binary was started by.
const world = (text) => {
  const root = scratch();
  const windows = process.platform === "win32";
  const prefix = join(root, "prefix");
  const modules = windows ? join(prefix, "node_modules") : join(prefix, "lib", "node_modules");
  const launcher = join(modules, "@mutationhq", "cli", "bin", "mutation.mjs");
  mkdirSync(dirname(launcher), { recursive: true });
  writeFileSync(launcher, text);
  // npm's second command: a link named `mut` to the launcher, here a copy beside it under that name.
  writeFileSync(join(dirname(launcher), "mut.mjs"), text);
  writeFileSync(join(dirname(launcher), "layout.mjs"), sources.layout);
  const bin = join(modules, "@mutationhq", `cli-${process.platform}-${process.arch}`, "bin");
  mkdirSync(bin, { recursive: true });
  copyFileSync(process.execPath, join(bin, windows ? "mutation.exe" : "mutation"), constants.COPYFILE_FICLONE);
  const fake = join(root, "fake.cjs");
  writeFileSync(
    fake,
    `const { basename } = require("node:path");
const { appendFileSync } = require("node:fs");
if (basename(process.execPath).replace(/\\.exe$/i, "") === "mutation") {
  appendFileSync(process.env.FAKE_LOG, "run " + process.argv0 + "\\n");
  process.exit(0);
}
`,
  );
  const log = join(root, "log");
  writeFileSync(log, "");
  const run = (name = "mutation.mjs", extra = {}) =>
    new Promise((ended) => {
      const child = spawn(process.execPath, [join(dirname(launcher), name), "query"], {
        env: { ...process.env, FAKE_LOG: log, NODE_OPTIONS: `--require ${JSON.stringify(fake)}`, ...extra },
        stdio: "ignore",
      });
      child.on("exit", ended);
    });
  const started = () =>
    readFileSync(log, "utf8")
      .split("\n")
      .filter((line) => line.startsWith("run "))
      .map((line) => line.slice(4));
  // The platform package moved out of the installation, into a folder of Node's other search paths.
  const strayed = () => {
    const elsewhere = join(root, "elsewhere");
    mkdirSync(join(elsewhere, "@mutationhq"), { recursive: true });
    renameSync(dirname(bin), join(elsewhere, "@mutationhq", `cli-${process.platform}-${process.arch}`));
    return elsewhere;
  };
  return { run, started, strayed, preload: `--require ${JSON.stringify(fake)}` };
};

// The name the launcher was invoked by: `mut` by npm's link of that name on each system's paths, any other
// name `mutation`.
const checkInvoked = (invoked) => {
  const cases = [
    ["/p/bin/mut", "mut"],
    ["/p/bin/mutation", "mutation"],
    ["C:\\p\\mut.cmd", "mut"],
    ["/p/lib/node_modules/@mutationhq/cli/bin/mutation.mjs", "mutation"],
    ["/p/bin/mutt", "mutation"],
    [undefined, "mutation"],
  ];
  return cases.filter(([script, name]) => invoked(script) !== name).map(([script]) => String(script));
};

const loadedInvoked = async (text) => {
  const file = join(scratch(), "layout.mjs");
  writeFileSync(file, text);
  return (await import(pathToFileURL(file).href)).invoked;
};

test("the name it was invoked by", async () => {
  assert.deepEqual(checkInvoked(await loadedInvoked(sources.layout)), []);
});

test("planted: every name that starts with mut taken as mut", async () => {
  const loose = planted(sources.layout, [["/^mut(\\.(c?js|mjs|cmd|ps1|exe))?$/i", "/^mut/i"]]);
  assert.notDeepEqual(checkInvoked(await loadedInvoked(loose)), []);
});

// The binary started under the name the launcher was run by: `mutation`, or `mut`, once a run; and npm
// installs the launcher as both commands.
const checkNamed = async (text, manifest) => {
  const at = world(text);
  await at.run();
  await at.run("mut.mjs");
  const names = at.started();
  const wrong = JSON.stringify(names) === JSON.stringify(["mutation", "mut"]) ? [] : [`started as ${names}`];
  const bin = JSON.parse(manifest).bin ?? {};
  if (bin.mutation !== "bin/mutation.mjs" || bin.mut !== bin.mutation) wrong.push(`bin ${JSON.stringify(bin)}`);
  return wrong;
};

const manifest = readFileSync(join(here, "..", "package.json"), "utf8");

test("the binary runs under the name it was invoked by, and npm installs both", async () => {
  assert.deepEqual(await checkNamed(sources.launcher, manifest), []);
});

test("planted: the name not passed on, and the second command left out", async () => {
  const unnamed = planted(sources.launcher, [[', argv0: name', ""]]);
  assert.notDeepEqual(await checkNamed(unnamed, manifest), []);
  const single = planted(manifest, [[',\n    "mut": "bin/mutation.mjs"', ""]]);
  assert.notDeepEqual(await checkNamed(sources.launcher, single), []);
});

// A platform package outside the installation, which NODE_PATH names, is never run: the launcher fails.
const checkOwnPackage = async (text) => {
  const at = world(text);
  const elsewhere = at.strayed();
  const code = await at.run("mutation.mjs", { NODE_PATH: elsewhere });
  return code === 1 && at.started().length === 0 ? [] : [`exit ${code}, started ${at.started()}`];
};

test("only the installation's own platform package runs", async () => {
  assert.deepEqual(await checkOwnPackage(sources.launcher), []);
});

test("planted: the binary resolved by Node's search paths", async () => {
  const searched = planted(sources.launcher, [
    ["const path = process.versions.pnp", "const path = true"],
  ]);
  assert.notDeepEqual(await checkOwnPackage(searched), []);
});

// Under Yarn's Plug'n'Play (`process.versions.pnp`, set here by a preloaded script), which keeps no
// node_modules, the platform package is Node's own resolution, which PnP answers; planted: PnP ignored.
const checkPnp = async (text) => {
  const at = world(text);
  const elsewhere = at.strayed();
  const pnp = join(elsewhere, "pnp.cjs");
  writeFileSync(pnp, "process.versions.pnp = '3';\n");
  const code = await at.run("mutation.mjs", { NODE_PATH: elsewhere, NODE_OPTIONS: `--require ${JSON.stringify(pnp)} ${at.preload}` });
  return code === 0 && at.started().length === 1 ? [] : [`exit ${code}, started ${at.started()}`];
};

test("under Plug'n'Play the platform package is Node's resolution", async () => {
  assert.deepEqual(await checkPnp(sources.launcher), []);
});

test("planted: Plug'n'Play ignored", async () => {
  const ignored = planted(sources.launcher, [["const path = process.versions.pnp", "const path = false"]]);
  assert.notDeepEqual(await checkPnp(ignored), []);
});
