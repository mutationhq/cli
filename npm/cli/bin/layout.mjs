// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Mutation.sh. See the file LICENSE in this package.
//
// The name the launcher was invoked by: a pure function, so that each system's paths are a test on every
// system.

import path from "node:path";

// The name the launcher was invoked by, from the path Node was given (`process.argv[1]`): `mut` where its
// stem is `mut` (npm links `<prefix>/bin/mut` to this file), else `mutation`. The binary is started under
// that name, so its help and errors show it. npm's Windows shims pass this file's own path, so there the
// name is `mutation`.
export const invoked = (script) => {
  const name = path.win32.basename(path.posix.basename(script ?? ""));
  return /^mut(\.(c?js|mjs|cmd|ps1|exe))?$/i.test(name) ? "mut" : "mutation";
};
