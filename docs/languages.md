# Languages

What `mutation` gives of each language, and how right its links are where they were measured. An answer that needs something its language lacks says so (`unsupported`, or `partial: unlinked`), and `mutation query schema` lists the lacks for a program.

## How right the links are

A link leads from a use (a call, a read, a type, an import) to the definition it means. The share below is of all uses of a repository whose definition is in it, uses of local variables left aside: those that lead to the definition the language's own compiler or indexer names. The rest are missing or lead elsewhere.

| Language | Repository | Uses with the right definition |
| --- | --- | --- |
| Rust | Mutation itself | 94.6% |
| Go | Kubernetes | 96.7% |
| Python | Django | 98.2% |
| Shell | nvm | 97.0% |
| Java | Guava | 96.3% |
| Java | Apache Commons Lang | 91.9% |
| TypeScript | NestJS | 96.3% |
| TypeScript | Mutation itself | 93.0% |
| TypeScript | Excalidraw | 91.5% |
| R | dplyr | 92.4% |
| Vue | Element Plus | 83.8% |
| C# | MediatR | 80.2% |
| Svelte | Svelte itself | 78.3% |
| Kotlin | detekt | 75.2% |
| Kotlin | Ktor | 59.9% |
| JavaScript | ESLint | 69.1% |
| Ruby | Rails | 68.3% |
| Dart | dart_style | 63.9% |
| C | curl | 79.5% |
| C | libuv | 65.2% |
| C++ | LevelDB | 63.2% |
| C++ | {fmt} | 48.8% |
| Swift | SwiftNIO | 51.0% |
| Lua | Neovim | 48.9% |
| PowerShell | PowerShell itself | 1.1% |

- **C and C++ are weak.** Macros, overloads and what a build includes decide many of their links, and `mutation` reads the code without building it. Take their callers and their impact as leads: a caller may be missing, also where the answer doesn't say so.
- **Kotlin misses many uses** whose type only a library or a lambda's receiver gives.
- **Swift, Lua and PowerShell are weak too.** In PowerShell hardly any use has its definition; search for the name there.
- **A language not named here has no figure**, PHP and Scala among them. The table below says what is built for each, never how right it is.
- **What a build, a package or a run decides may be missing** in every language: a type that only an installed package holds, code a macro makes, a call by reflection.

## What is built for each language

The facts counted are the kinds of definitions (functions, types, fields, variables, constants of enums, aliases), of uses (calls by name and on a value, inherited members, constructions, types, values, fields, imports, bases), and what stands on them (overrides, entry points, the tests that reach a definition, variables of the environment, copied code). "8 of 9" is of the facts the language has a construct for. A language in one row with others gives the same as they do. A fact counts only where it holds in every case of a small program written for it.

### Languages of classes and modules

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| Rust | 22 of 25 (2 more in part) | 6 of 6 | 7 of 9 (2 more in part) | 5 of 5 |
| Go | 22 of 22 | 5 of 5 | 8 of 8 | 5 of 5 |
| Vue, Svelte | 22 of 24 (2 more in part) | 6 of 6 | 9 of 9 | 4 of 4 |
| Python | 25 of 26 (1 more in part) | 5 of 6 (1 more in part) | 9 of 9 | 5 of 5 |
| TypeScript, TSX, JavaScript | 23 of 27 (2 more in part) | 6 of 6 | 9 of 9 | 5 of 5 |
| Java | 24 of 24 | 5 of 5 | 9 of 9 | 5 of 5 |
| Groovy, Gradle | 23 of 24 (1 more in part) | 5 of 5 | 9 of 9 | 5 of 5 |
| Kotlin | 23 of 25 (2 more in part) | 6 of 6 | 9 of 9 | 5 of 5 |
| Scala | 23 of 24 (1 more in part) | 6 of 6 | 8 of 9 (1 more in part) | 5 of 5 |
| C# | 24 of 25 | 5 of 5 | 8 of 9 | 5 of 5 |
| D | 23 of 25 (1 more in part) | 6 of 6 | 7 of 9 (1 more in part) | 5 of 5 |
| Dart | 19 of 26 (4 more in part) | 6 of 6 | 5 of 9 (3 more in part) | 4 of 5 (1 more in part) |
| Swift | 17 of 26 (4 more in part) | 6 of 6 | 2 of 9 (4 more in part) | 3 of 5 |
| Zig | 17 of 19 (2 more in part) | 5 of 5 | 4 of 6 (2 more in part) | 4 of 4 |
| Solidity | 21 of 23 (2 more in part) | 6 of 6 | 7 of 9 (2 more in part) | 4 of 4 |
| Nextflow | 8 of 12 (2 more in part) | 3 of 4 | 1 of 4 (2 more in part) | 3 of 3 |

### C's family

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| C | 13 of 19 (6 more in part) | 5 of 6 (1 more in part) | 2 of 5 (3 more in part) | 4 of 4 |
| C++, Cuda | 9 of 25 (16 more in part) | 4 of 6 (2 more in part) | 1 of 9 (8 more in part) | 3 of 5 (2 more in part) |
| OpenCL | 11 of 15 (4 more in part) | 5 of 6 (1 more in part) | 2 of 5 (3 more in part) | 2 of 2 |
| Objective-C | 8 of 25 (7 more in part) | 3 of 6 (2 more in part) | 1 of 9 (5 more in part) | 2 of 5 |
| Objective-C++ | 7 of 25 (18 more in part) | 3 of 6 (3 more in part) | 1 of 9 (8 more in part) | 3 of 5 (2 more in part) |

### Shaders

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| GLSL | 9 of 12 (3 more in part) | 3 of 4 (1 more in part) | 4 of 6 (2 more in part) | 2 of 2 |
| HLSL | 12 of 18 (6 more in part) | 4 of 6 (2 more in part) | 5 of 8 (3 more in part) | 2 of 3 (1 more in part) |
| ShaderLab | 0 of 18 (17 more in part) | 0 of 6 (6 more in part) | 0 of 8 (8 more in part) | 0 of 3 (2 more in part) |
| Metal | 7 of 20 (13 more in part) | 4 of 6 (2 more in part) | 1 of 9 (8 more in part) | 1 of 2 (1 more in part) |
| Slang | 11 of 21 (9 more in part) | 3 of 6 (3 more in part) | 5 of 9 (4 more in part) | 2 of 3 (1 more in part) |
| WGSL | 10 of 12 (2 more in part) | 5 of 5 | 3 of 5 (2 more in part) | 2 of 2 |

### Assembly and hardware

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| Assembly, Unix Assembly | 8 of 9 (1 more in part) | 2 of 2 | 2 of 3 (1 more in part) | 2 of 2 |
| SystemVerilog, Verilog | 18 of 22 (4 more in part) | 5 of 6 (1 more in part) | 6 of 9 (3 more in part) | 4 of 4 |
| VHDL | 14 of 19 (4 more in part) | 5 of 6 (1 more in part) | 5 of 8 (2 more in part) | 3 of 3 |
| Yul | 5 of 6 (1 more in part) | 2 of 2 | 1 of 2 (1 more in part) | 2 of 2 |
| OpenQASM | 7 of 7 | 2 of 2 | 3 of 3 | 2 of 2 |
| WebAssembly | 12 of 16 (3 more in part) | 5 of 5 | 3 of 6 (2 more in part) | 2 of 3 (1 more in part) |

### Shells and scripts

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| Shell | 8 of 11 (1 more in part) | 2 of 2 | 2 of 3 (1 more in part) | 3 of 4 |
| PHP | 21 of 24 (3 more in part) | 5 of 5 | 6 of 9 (3 more in part) | 5 of 5 |
| Ruby | 10 of 22 (11 more in part) | 3 of 4 (1 more in part) | 0 of 8 (7 more in part) | 5 of 5 |
| Perl | 14 of 19 (5 more in part) | 3 of 4 (1 more in part) | 3 of 7 (4 more in part) | 5 of 5 |
| PowerShell | 13 of 24 (3 more in part) | 5 of 5 | 3 of 9 (3 more in part) | 4 of 5 |
| Tcl | 10 of 19 (3 more in part) | 3 of 4 (1 more in part) | 2 of 7 (1 more in part) | 5 of 5 |
| Batchfile | 4 of 8 (3 more in part) | 1 of 2 (1 more in part) | 0 of 3 (2 more in part) | 3 of 3 |
| Lua, Luau | 8 of 18 (8 more in part) | 2 of 4 (2 more in part) | 1 of 6 (4 more in part) | 3 of 4 (1 more in part) |
| Awk | 7 of 8 (1 more in part) | 1 of 2 (1 more in part) | 3 of 3 | 3 of 3 |
| fish | 6 of 11 (3 more in part) | 1 of 2 (1 more in part) | 1 of 3 (2 more in part) | 4 of 4 |
| Nushell | 8 of 13 (5 more in part) | 2 of 2 | 0 of 3 (3 more in part) | 4 of 4 |
| Tcsh | 3 of 4 (1 more in part) | 1 of 1 | 1 of 2 (1 more in part) | 1 of 1 |

### Functional languages

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| OCaml | 17 of 24 | 6 of 6 | 7 of 9 | 4 of 5 |
| Haskell | 20 of 23 (2 more in part) | 6 of 6 | 7 of 8 | 5 of 5 |
| Elm | 17 of 18 | 6 of 6 | 4 of 5 | 3 of 3 |
| PureScript | 18 of 22 | 6 of 6 | 5 of 7 | 5 of 5 |
| F# | 21 of 25 (3 more in part) | 6 of 6 | 5 of 9 (3 more in part) | 5 of 5 |
| Erlang | 12 of 21 | 4 of 5 | 3 of 7 | 3 of 5 |
| Elixir | 12 of 21 (1 more in part) | 4 of 5 | 3 of 7 (1 more in part) | 3 of 5 |
| Gleam | 17 of 19 (1 more in part) | 6 of 6 | 3 of 5 (1 more in part) | 4 of 4 |
| Standard ML | 12 of 22 (5 more in part) | 5 of 6 (1 more in part) | 3 of 7 (2 more in part) | 4 of 5 |
| ReScript | 15 of 23 (3 more in part) | 6 of 6 | 4 of 7 (3 more in part) | 4 of 5 |

### Lisps

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| Common Lisp | 13 of 21 (2 more in part) | 5 of 5 | 3 of 7 (2 more in part) | 3 of 5 |
| Scheme | 9 of 17 (1 more in part) | 4 of 4 | 2 of 5 (1 more in part) | 3 of 4 |
| Dune | 0 of 1 | none in the language | 0 of 1 | none in the language |
| Clojure | 13 of 20 (4 more in part) | 4 of 4 | 2 of 7 (4 more in part) | 3 of 5 |
| Racket | 13 of 18 (1 more in part) | 4 of 4 | 4 of 6 (1 more in part) | 3 of 4 |
| Emacs Lisp | 15 of 18 (1 more in part) | 4 of 4 | 5 of 7 (1 more in part) | 4 of 5 |
| Fennel | 5 of 11 (1 more in part) | 2 of 2 | 1 of 4 (1 more in part) | 2 of 3 |
| Hy | 12 of 24 (2 more in part) | 3 of 4 | 3 of 9 (2 more in part) | 2 of 5 |
| Janet | 11 of 14 (1 more in part) | 2 of 2 | 2 of 4 (1 more in part) | 3 of 4 |
| Clarity | 8 of 11 (1 more in part) | 3 of 3 | 1 of 4 (1 more in part) | 2 of 2 |

### Science and legacy

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| ABAP | 20 of 23 (1 more in part) | 5 of 5 | 8 of 9 | 2 of 4 (1 more in part) |
| COBOL | 5 of 19 (1 more in part) | 4 of 5 (1 more in part) | 0 of 9 | 1 of 4 |
| Ada | 14 of 21 (3 more in part) | 6 of 6 | 4 of 8 (2 more in part) | 3 of 5 (1 more in part) |
| Fortran, Fortran Free Form | 17 of 21 (1 more in part) | 5 of 5 | 8 of 9 (1 more in part) | 4 of 5 |
| Pascal | 15 of 25 (5 more in part) | 6 of 6 | 5 of 9 (3 more in part) | 3 of 5 |
| R | 9 of 21 (6 more in part) | 2 of 4 (2 more in part) | 4 of 8 (3 more in part) | 3 of 5 (1 more in part) |
| Julia | 10 of 20 (4 more in part) | 3 of 6 (2 more in part) | 4 of 7 (2 more in part) | 3 of 5 |
| MATLAB | 18 of 23 (1 more in part) | 4 of 4 | 7 of 9 (1 more in part) | 4 of 5 |
| Visual Basic .NET | 19 of 25 (5 more in part) | 5 of 5 | 4 of 9 (4 more in part) | 4 of 5 (1 more in part) |
| Visual Basic 6.0 | 10 of 18 (3 more in part) | 5 of 5 | 1 of 7 (2 more in part) | 2 of 4 (1 more in part) |

### Build, data and queries

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| SQL, TSQL, PLpgSQL, PLSQL, HiveQL, SQLPL, CQL | 4 of 10 (4 more in part) | 3 of 5 (2 more in part) | 1 of 4 (2 more in part) | 0 of 1 |
| HCL | 4 of 5 (1 more in part) | 1 of 1 | 2 of 3 (1 more in part) | 1 of 1 |
| Nix | 4 of 7 (2 more in part) | 2 of 2 | 1 of 3 (2 more in part) | 1 of 2 |
| GraphQL | 6 of 7 | 3 of 3 | 3 of 3 | 0 of 1 |
| Protocol Buffer | 6 of 8 (1 more in part) | 4 of 4 | 2 of 2 | none in the language |
| Kusto | 5 of 7 | 3 of 3 | 2 of 3 | 0 of 1 |
| PromQL | 0 of 2 | 0 of 1 | 0 of 1 | none in the language |
| SPARQL | none in the language | none in the language | none in the language | none in the language |
| Makefile | 3 of 8 (3 more in part) | 2 of 2 | 0 of 3 (3 more in part) | 1 of 3 |
| CMake | 5 of 9 (4 more in part) | 1 of 2 (1 more in part) | 0 of 3 (3 more in part) | 4 of 4 |
| Starlark | 5 of 12 (2 more in part) | 2 of 3 | 0 of 4 (2 more in part) | 1 of 3 |
| Cypher | 0 of 3 | 0 of 1 | 0 of 1 | 0 of 1 |
| Ninja | 3 of 7 (2 more in part) | 2 of 2 | 1 of 3 (2 more in part) | 0 of 2 |

### Templates, styles and markup

| Language | Of all facts | Definitions | Uses and calls | Tests, dispatch, copies |
| --- | --- | --- | --- | --- |
| Go Template | 2 of 3 (1 more in part) | 1 of 1 | 0 of 1 (1 more in part) | 1 of 1 |
| CSS | 1 of 3 | 1 of 1 | 0 of 2 | none in the language |
| SCSS | 4 of 9 (4 more in part) | 2 of 2 | 0 of 4 (4 more in part) | 0 of 1 |
| Less | 3 of 8 (4 more in part) | 2 of 2 | 0 of 4 (4 more in part) | 0 of 1 |
| HTML | 0 of 2 | none in the language | 0 of 1 | 0 of 1 |
| Sass | 5 of 9 (4 more in part) | 2 of 2 | 0 of 4 (4 more in part) | 1 of 1 |
| Stylus | 2 of 8 (6 more in part) | 1 of 2 (1 more in part) | 0 of 4 (4 more in part) | 0 of 1 (1 more in part) |
| Liquid | 0 of 3 (2 more in part) | 0 of 1 (1 more in part) | 0 of 2 (1 more in part) | none in the language |

## All other languages

Over 200 languages are recognized by their name or content. One not listed above has its files, their lines and words for `query search` and `files`, and some have definitions and complexity; it has no links between definitions. A file of no known language is read as plain text, and a binary one is counted and not read.
