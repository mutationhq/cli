// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Mutation.sh. See the file LICENSE in this package.
//
// The launcher's tests, on Node's own runner (`node --test npm/cli/bin/`): the name it was invoked by on each
// system's paths, and the launcher run whole on a temporary npm prefix with a fake binary (a copy of Node
// that a preloaded script answers for). Each check is a function that returns what it found wrong, so that
// each one also runs against a planted defect of the launcher and must find it.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { constants, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test as nodeTest } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sources = { launcher: readFileSync(join(here, "mutation.mjs"), "utf8"), layout: readFileSync(join(here, "layout.mjs"), "utf8") };
// Each world's folder, removed when the tests end, passed or failed, and when the run is interrupted: each
// holds a copy of Node, and folders left behind once filled the disk. `leftover` is the check that none
// stays, planted below.
const made = [];
const scratch = () => {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "mutation-launcher-")));
  made.push(folder);
  return folder;
};
const removeAll = () => {
  for (const folder of made) rmSync(folder, { recursive: true, force: true });
};
// The folders of `folders` still there once `remove` ran: the check that no test leaves its folder.
const leftover = (remove, folders) => {
  remove();
  return folders.filter((folder) => existsSync(folder));
};
process.on("exit", removeAll);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    removeAll();
    process.kill(process.pid, signal);
  });
}
after(() => assert.deepEqual(leftover(removeAll, made), [], "a test's folder left behind"));
// Each test removes the folders it made when it ends, passed or failed, and fails where one stays; the tests
// of a file run one at a time, so the folders made since its start are its own.
const test = (name, ...rest) => {
  const body = rest.pop();
  return nodeTest(name, ...rest, async (context) => {
    const start = made.length;
    try {
      await body(context);
    } finally {
      const own = made.slice(start);
      const remove = () => {
        for (const folder of own) rmSync(folder, { recursive: true, force: true });
      };
      assert.deepEqual(leftover(remove, own), [], "the test's folder left behind");
    }
  });
};

test("planted: a world's folder that the removal skips is found", () => {
  const folder = scratch();
  assert.deepEqual(leftover(() => {}, [folder]), [folder]);
});

// `text` with each pair of `edits` replaced, each found exactly once.
const planted = (text, edits) =>
  edits.reduce((done, [from, to]) => {
    assert.equal(done.split(from).length, 2, `the planted defect's text is in the launcher once: ${from}`);
    return done.replace(from, to);
  }, text);

// The platform package of this system, and the version a launcher's manifest declares for it.
const platformPackage = `@mutationhq/cli-${process.platform}-${process.arch}`;
const declaredIn = (manifestText) => JSON.parse(manifestText).optionalDependencies?.[platformPackage];

// A world of npm's global install at a temporary prefix, holding the launcher `text` with its manifest and
// a fake binary in its platform package (beside the launcher's, or `nested` in it), whose manifest names
// `version`; `run` starts the launcher there (or the command `script`, npm's link in the prefix's `bin` on
// Linux and macOS) with the arguments `query --format text` and gives its exit code and signal, `runs` lists
// each start of the binary (the name it was started by, its arguments, the program that ran).
const world = (text, manifestText = manifest, version = declaredIn(manifestText), { nested = false } = {}) => {
  const root = scratch();
  const windows = process.platform === "win32";
  const prefix = join(root, "prefix");
  const modules = windows ? join(prefix, "node_modules") : join(prefix, "lib", "node_modules");
  const launcher = join(modules, "@mutationhq", "cli", "bin", "mutation.mjs");
  mkdirSync(dirname(launcher), { recursive: true });
  writeFileSync(launcher, text);
  writeFileSync(join(dirname(dirname(launcher)), "package.json"), manifestText);
  writeFileSync(join(dirname(launcher), "layout.mjs"), sources.layout);
  // npm's two commands, links in the prefix's `bin` to the launcher (Windows' shims pass the launcher's own
  // path, so there both are the launcher itself).
  const commands = { mutation: launcher, mut: launcher };
  if (!windows) {
    mkdirSync(join(prefix, "bin"));
    for (const command of Object.keys(commands)) {
      commands[command] = join(prefix, "bin", command);
      symlinkSync(launcher, commands[command]);
    }
  }
  const holder = nested ? join(dirname(dirname(launcher)), "node_modules") : modules;
  const platformFolder = join(holder, "@mutationhq", `cli-${process.platform}-${process.arch}`);
  const bin = join(platformFolder, "bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(platformFolder, "package.json"), JSON.stringify({ name: platformPackage, version }));
  copyFileSync(process.execPath, join(bin, windows ? "mutation.exe" : "mutation"), constants.COPYFILE_FICLONE);
  const fake = join(root, "fake.cjs");
  writeFileSync(
    fake,
    `const { basename } = require("node:path");
const { appendFileSync } = require("node:fs");
if (basename(process.execPath).replace(/\\.exe$/i, "") === "mutation") {
  const args = [basename(process.argv[1] ?? ""), ...process.argv.slice(2)];
  appendFileSync(process.env.FAKE_LOG, JSON.stringify({ name: process.argv0, args, binary: process.execPath }) + "\\n");
  if (process.env.FAKE_SIGNAL) process.kill(process.pid, process.env.FAKE_SIGNAL);
  else if (process.env.FAKE_WAIT) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
    process.exit(0);
  }
  else process.exit(Number(process.env.FAKE_EXIT ?? 0));
}
`,
  );
  const log = join(root, "log");
  writeFileSync(log, "");
  const preload = `--require ${JSON.stringify(fake)}`;
  const run = (script = launcher, extra = {}) =>
    new Promise((ended) => {
      const child = spawn(process.execPath, [script, "query", "--format", "text"], {
        env: { ...process.env, FAKE_LOG: log, NODE_OPTIONS: preload, ...extra },
        stdio: "ignore",
      });
      child.on("exit", (code, signal) => ended({ code, signal }));
    });
  const runs = () =>
    readFileSync(log, "utf8")
      .split("\n")
      .filter((line) => line !== "")
      .map((line) => JSON.parse(line));
  // The platform package moved out of the installation (or copied, where the installation `keeps` its own),
  // into a folder of Node's other search paths.
  const strayed = (keeps = false) => {
    const elsewhere = join(root, "elsewhere");
    const moved = join(elsewhere, "@mutationhq", `cli-${process.platform}-${process.arch}`);
    mkdirSync(dirname(moved), { recursive: true });
    if (keeps) cpSync(platformFolder, moved, { recursive: true, mode: constants.COPYFILE_FICLONE });
    else renameSync(platformFolder, moved);
    return elsewhere;
  };
  return { root, launcher, commands, platformFolder, modules, log, run, runs, strayed, preload };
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

// The binary started once a run, under the name the launcher was run by (`mutation`, or `mut`), with the
// launcher's arguments, and the launcher ending with its exit code; npm installs the launcher as both
// commands.
const checkNamed = async (text, manifestText) => {
  const at = world(text, manifestText);
  const wrong = [];
  const first = await at.run(at.commands.mutation, { FAKE_EXIT: "3" });
  const second = await at.run(at.commands.mut);
  if (first.code !== 3 || second.code !== 0) wrong.push(`exits ${first.code} and ${second.code}`);
  const runs = at.runs();
  const expected = [
    { name: "mutation", args: ["query", "--format", "text"] },
    { name: process.platform === "win32" ? "mutation" : "mut", args: ["query", "--format", "text"] },
  ];
  const seen = runs.map(({ name, args }) => ({ name, args }));
  if (JSON.stringify(seen) !== JSON.stringify(expected)) wrong.push(`started ${JSON.stringify(seen)}`);
  const bin = JSON.parse(manifestText).bin ?? {};
  if (bin.mutation !== "bin/mutation.mjs" || bin.mut !== bin.mutation) wrong.push(`bin ${JSON.stringify(bin)}`);
  return wrong;
};

const manifest = readFileSync(join(here, "..", "package.json"), "utf8");

test("the binary runs once under the name it was invoked by, with its arguments, and its exit is the launcher's", async () => {
  assert.deepEqual(await checkNamed(sources.launcher, manifest), []);
});

test("planted: the name not passed on, the arguments dropped, the exit code lost, the second command left out", async () => {
  const unnamed = planted(sources.launcher, [[", argv0: name", ""]]);
  assert.notDeepEqual(await checkNamed(unnamed, manifest), []);
  const dropped = planted(sources.launcher, [["process.argv.slice(2), { stdio", "[], { stdio"]]);
  assert.notDeepEqual(await checkNamed(dropped, manifest), []);
  const lost = planted(sources.launcher, [["process.exit(code ?? 1);", "process.exit(0);"]]);
  assert.notDeepEqual(await checkNamed(lost, manifest), []);
  const single = planted(manifest, [[',\n    "mut": "bin/mutation.mjs"', ""]]);
  assert.notDeepEqual(await checkNamed(sources.launcher, single), []);
});

// A binary ended by a signal ends the launcher by the same signal (Unix; Windows has no such end).
const checkSignal = async (text) => {
  if (process.platform === "win32") return [];
  const at = world(text);
  const ended = await at.run(at.launcher, { FAKE_SIGNAL: "SIGTERM" });
  return ended.signal === "SIGTERM" && at.runs().length === 1 ? [] : [`ended ${JSON.stringify(ended)}`];
};

test("a binary ended by a signal ends the launcher by it", async () => {
  assert.deepEqual(await checkSignal(sources.launcher), []);
});

// A signal sent to the launcher once the binary started reaches the binary, which it ends, and so ends the
// launcher by it (Unix; Windows' console gives Ctrl+C to both, a native case not run here).
const checkForwarded = async (text) => {
  if (process.platform === "win32") return [];
  const at = world(text);
  const ended = new Promise((done) => {
    const child = spawn(process.execPath, [at.launcher, "query"], { env: { ...process.env, FAKE_LOG: at.log, NODE_OPTIONS: at.preload, FAKE_WAIT: "1" }, stdio: "ignore" });
    const started = Date.now();
    const look = setInterval(() => {
      if (at.runs().length === 1) {
        clearInterval(look);
        child.kill("SIGTERM");
      } else if (Date.now() - started > 3000) {
        clearInterval(look);
        child.kill("SIGKILL");
      }
    }, 20);
    const deadline = setTimeout(() => child.kill("SIGKILL"), 4000);
    child.on("exit", (code, signal) => {
      clearTimeout(deadline);
      done({ code, signal });
    });
  });
  const { code, signal } = await ended;
  return signal === "SIGTERM" && at.runs().length === 1 ? [] : [`ended ${code} ${signal}, ${at.runs().length} starts`];
};

test("a signal to the launcher reaches the binary", async () => {
  assert.deepEqual(await checkForwarded(sources.launcher), []);
});

test("planted: the signal not forwarded", { skip: process.platform === "win32" }, async () => {
  const kept = planted(sources.launcher, [["  if (child) child.kill(signal);\n", "  if (child) return;\n"]]);
  assert.notDeepEqual(await checkForwarded(kept), []);
});

test("planted: the signal not raised again", { skip: process.platform === "win32" }, async () => {
  const swallowed = planted(sources.launcher, [["    process.kill(process.pid, signal);\n", ""]]);
  assert.notDeepEqual(await checkSignal(swallowed), []);
});

// A platform package outside the installation, which NODE_PATH names, is never run: the launcher fails.
const checkOwnPackage = async (text) => {
  const at = world(text);
  const elsewhere = at.strayed();
  const ended = await at.run(at.launcher, { NODE_PATH: elsewhere });
  return ended.code === 1 && at.runs().length === 0 ? [] : [`exit ${ended.code}, started ${JSON.stringify(at.runs())}`];
};

test("only the installation's own platform package runs", async () => {
  assert.deepEqual(await checkOwnPackage(sources.launcher), []);
});

test("planted: the binary resolved by Node's search paths", async () => {
  const searched = planted(sources.launcher, [
    ["const folders = managed === undefined", "const folders = process.env.NODE_PATH ? [join(process.env.NODE_PATH, pkg)] : managed === undefined"],
  ]);
  assert.notDeepEqual(await checkOwnPackage(searched), []);
});

// A platform package beside the launcher at another version than the launcher declares (a project that
// installed one of its own) is never run.
const checkVersion = async (text) => {
  const at = world(text, manifest, "9.9.9");
  const ended = await at.run();
  return ended.code === 1 && at.runs().length === 0 ? [] : [`exit ${ended.code}, started ${JSON.stringify(at.runs())}`];
};

test("a platform package of another version is never run", async () => {
  assert.deepEqual(await checkVersion(sources.launcher), []);
});

test("planted: the version not compared", async () => {
  const any = planted(sources.launcher, [["found?.version === declared", "true"]]);
  assert.notDeepEqual(await checkVersion(any), []);
});

// Yarn's Plug'n'Play, faked by a preloaded runtime: `process.versions.pnp` set, and `module.findPnpApi`
// answering for the files under the launcher's package alone (where `managed`), whose dependency on the
// platform package (where `declared`) names the locator whose package PnP places at `target`. A decoy of the
// platform package, a full copy of it, is on NODE_PATH, and PnP knows a second locator of the same name,
// at another reference, placed at the decoy.
const pnpWorld = (text, { managed, declared, keeps = false }) => {
  const at = world(text);
  const elsewhere = at.strayed(keeps);
  const decoy = join(elsewhere, "@mutationhq", `cli-${process.platform}-${process.arch}`);
  const target = join(at.root, "pnp-store", "platform");
  mkdirSync(dirname(target), { recursive: true });
  cpSync(decoy, target, { recursive: true, mode: constants.COPYFILE_FICLONE });
  const runtime = join(at.root, "pnp.cjs");
  writeFileSync(
    runtime,
    `const Module = require("node:module");
process.versions.pnp = "3";
const issuer = ${JSON.stringify(managed ? dirname(dirname(at.launcher)) : "")};
const pkg = ${JSON.stringify(platformPackage)};
const dependencies = new Map(${declared ? `[[pkg, "npm:declared"]]` : "[]"});
const places = { "npm:declared": ${JSON.stringify(target)}, "npm:other": ${JSON.stringify(decoy)} };
Module.findPnpApi = (source) => issuer && source.startsWith(issuer) ? {
  findPackageLocator: () => ({ name: "@mutationhq/cli", reference: "npm:launcher" }),
  getPackageInformation: (locator) =>
    locator.name === pkg ? (places[locator.reference] ? { packageLocation: places[locator.reference] } : undefined)
    : locator.name === "@mutationhq/cli" && locator.reference === "npm:launcher" ? { packageDependencies: dependencies } : undefined,
} : null;
`,
  );
  const options = `--require ${JSON.stringify(runtime)} ${at.preload}`;
  return { ...at, target, start: () => at.run(at.launcher, { NODE_PATH: elsewhere, NODE_OPTIONS: options }) };
};

// Under Plug'n'Play the platform package is the one PnP's API gives this launcher's own package; a
// dependency PnP does not declare is never found by NODE_PATH; a launcher no PnP API manages, in a process
// where `process.versions.pnp` is set, keeps to its own folders: it runs its own platform package where it
// holds one, and nothing where it holds none.
const checkPnp = async (text) => {
  const wrong = [];
  const given = pnpWorld(text, { managed: true, declared: true });
  const ran = await given.start();
  const binary = given.runs()[0]?.binary ?? "";
  if (ran.code !== 0 || given.runs().length !== 1 || !binary.startsWith(given.target)) wrong.push(`PnP's: exit ${ran.code}, ${JSON.stringify(given.runs())}`);
  const undeclared = pnpWorld(text, { managed: true, declared: false, keeps: true });
  const refused = await undeclared.start();
  if (refused.code !== 1 || undeclared.runs().length !== 0) wrong.push(`undeclared: exit ${refused.code}, ${JSON.stringify(undeclared.runs())}`);
  const unmanaged = pnpWorld(text, { managed: false, declared: true });
  const none = await unmanaged.start();
  if (none.code !== 1 || unmanaged.runs().length !== 0) wrong.push(`unmanaged: exit ${none.code}, ${JSON.stringify(unmanaged.runs())}`);
  const holding = pnpWorld(text, { managed: false, declared: true, keeps: true });
  const own = await holding.start();
  const started = holding.runs()[0]?.binary ?? "";
  if (own.code !== 0 || holding.runs().length !== 1 || !started.startsWith(holding.platformFolder)) wrong.push(`unmanaged, its own: exit ${own.code}, ${JSON.stringify(holding.runs())}`);
  return wrong;
};

test("under Plug'n'Play the platform package is the launcher's own dependency", async () => {
  assert.deepEqual(await checkPnp(sources.launcher), []);
});

test("planted: Plug'n'Play's API ignored, its locator's reference ignored, or Node's resolution taken where the flag is set", async () => {
  const ignored = planted(sources.launcher, [["const managed = pnp();", "const managed = undefined;"]]);
  assert.notDeepEqual(await checkPnp(ignored), []);
  const resolved = planted(sources.launcher, [
    ["const managed = pnp();", "const managed = process.versions.pnp ? (() => { try { return dirname(dirname(Module.createRequire(script).resolve(`${pkg}/package.json`))); } catch { return null; } })() : pnp();"],
  ]);
  assert.notDeepEqual(await checkPnp(resolved), []);
  const referenceless = planted(sources.launcher, [["{ name: pkg, reference }", "{ name: pkg, reference: \"npm:other\" }"]]);
  assert.notDeepEqual(await checkPnp(referenceless), []);
  const flagged = planted(sources.launcher, [["const managed = pnp();", "const managed = process.versions.pnp ? (pnp() ?? null) : pnp();"]]);
  assert.notDeepEqual(await checkPnp(flagged), []);
  const fallback = planted(sources.launcher, [["managed ? [managed] : []", "managed ? [managed] : [join(own, \"node_modules\", pkg), join(dirname(dirname(own)), pkg)]"]]);
  assert.notDeepEqual(await checkPnp(fallback), []);
});

// The platform package nested in the launcher's own package runs; and of the two places, the first that holds
// a whole package: a nested manifest whose binary is missing never hides a whole one beside the launcher.
const checkPlaces = async (text) => {
  const wrong = [];
  const nested = world(text, manifest, declaredIn(manifest), { nested: true });
  const ran = await nested.run();
  const binary = nested.runs()[0]?.binary ?? "";
  if (ran.code !== 0 || !binary.startsWith(join(dirname(dirname(nested.launcher)), "node_modules"))) wrong.push(`nested: exit ${ran.code}, ${JSON.stringify(nested.runs())}`);
  const beside = world(text);
  const partial = join(dirname(dirname(beside.launcher)), "node_modules", platformPackage);
  // Its binary's name a folder: no file to run.
  mkdirSync(join(partial, "bin", process.platform === "win32" ? "mutation.exe" : "mutation"), { recursive: true });
  writeFileSync(join(partial, "package.json"), JSON.stringify({ name: platformPackage, version: declaredIn(manifest) }));
  const whole = await beside.run();
  const used = beside.runs()[0]?.binary ?? "";
  if (whole.code !== 0 || !used.startsWith(beside.platformFolder)) wrong.push(`beside a partial one: exit ${whole.code}, ${JSON.stringify(beside.runs())}`);
  return wrong;
};

test("the nested platform package runs, and an incomplete one hides no whole one", async () => {
  assert.deepEqual(await checkPlaces(sources.launcher), []);
});

test("planted: the nested place left out, a manifest taken without its binary", async () => {
  const unnested = planted(sources.launcher, [["[join(own, \"node_modules\", pkg), join(dirname(dirname(own)), pkg)]", "[join(dirname(dirname(own)), pkg)]"]]);
  assert.notDeepEqual(await checkPlaces(unnested), []);
  const unchecked = planted(sources.launcher, [[" && isFile(binaryOf(at))", ""]]);
  assert.notDeepEqual(await checkPlaces(unchecked), []);
  const anyEntry = planted(sources.launcher, [["?.isFile() === true", " !== undefined"]]);
  assert.notDeepEqual(await checkPlaces(anyEntry), []);
});
