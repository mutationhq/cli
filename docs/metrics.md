# Metrics

`mutation` measures your code from its index: every function, class, file, folder, module and the repository, at any commit and in your worktree. Nothing is run and nothing is sent. This page says what the main figures mean and what to do with them, then lists all of them as the program's own catalog gives them (`mutation query schema --metric NAME` for one).

## Slop: how much of the code is hard to work in

`mutation` prints two shares, the measures of [SlopCodeBench](https://arxiv.org/abs/2603.24755):

- **Eroded** (`complexity.erosion`): the share of the complexity that sits in functions of cyclomatic complexity over 10. A function weighs its complexity times the root of its lines (`complexity.mass`), so one huge branching function counts for many small ones. It falls when you split such functions or take branches out of them.
- **Copied** (`duplication.lines` over the code lines): the share of code in definitions alike to another at 0.9 or more, renamed copies too. It falls when copies become one function.

To see where they are:

```sh
mutation query sql "SELECT id, value FROM metrics WHERE metric = 'complexity.mass' AND level = 'definition' AND value IS NOT NULL ORDER BY value DESC LIMIT 20"
mutation query duplicates
```

## Quality: five scores

`structure.quality` is one figure from 0 to 10,000: the geometric mean of five scores, so one weak score pulls it down and strong ones can't hide it. `mutation` marks the weakest with `!`.

| Score | What it asks | What lowers it |
| --- | --- | --- |
| Modularity, `structure.modularity` | Do files depend within their folders? | Links that run across folders |
| Acyclicity, `structure.acyclicity` | How many modules are on no dependency cycle? | Modules that depend on each other in a circle |
| Depth, `structure.depth` | How short are the chains of dependencies? | A module on a module on a module, many times over |
| Equality, `structure.equality` | Is complexity spread evenly over the functions? | A few functions that hold most of it |
| Redundancy, `structure.redundancy` | How little code is dead or copied? | Functions nothing reaches, and copies |

Equality and redundancy name the files that cost them the most (`structure.equality.cost`, `structure.redundancy.cost`). The other three name none yet:

```sh
mutation query metrics --level file --metric structure.equality.cost
```

A score compares a repository with itself over time. It isn't a mark to compare two projects by: a small tool and a large service have other shapes.

## The figures to look at first

| Figure | Reads as |
| --- | --- |
| `complexity.cyclomatic` | The branches of a function plus one. Over 10 it is hard to test, over 20 hard to trust |
| `complexity.cognitive` | How hard the flow is to follow: nesting costs more than a flat list of cases |
| `complexity.npath` | The ways through a function. It multiplies, so a few `if`s in a row make thousands, and no test covers them |
| `maintainability.index` | From 0 to 100, higher is better: size, complexity and vocabulary in one figure |
| `coupling.fan_in`, `coupling.fan_out` | Who calls this, and what it calls. A high fan-in is code to change with care |
| `graph.reached` | The blast radius: how many files or folders depend on this one, directly or through others |
| `complexity.friction` | *Friction* in the studio: like the eroded share, but over every limit from 8 to 20 in place of 10 alone, and only the part above a limit counts. Lower is better |
| `graph.untested` | *Beyond test reach* in the studio: the files that no test file reaches through the links. It isn't coverage: nothing is run |
| `graph.risk` | *Risk by file* in the studio: the complexity of a file that no test reaches, times one more than the files that depend on it |
| `coupling.unreached` | Functions that nothing in the repository reaches. Read `mutation query callers` before you delete: a library or a runtime may call them |
| `history.changes`, `history.hotspot` | How often a file changes, and that times its complexity: where change meets complexity is where to begin |

The numbers of a limit (10, 20) are common practice, not a rule of the program: choose your own.

## See the worst

```sh
mutation query sql "SELECT path, value FROM metrics WHERE metric = 'history.hotspot' AND level = 'file' AND value > 0 ORDER BY value DESC LIMIT 20"
mutation query history --of churn --at HEAD~50..HEAD  # how often each file changed, by path
mutation query metrics FOLDER --level file --metric complexity.cognitive  # one metric of a folder's files; without --metric every one
mutation query history --of ownership
mutation query sql "SELECT id, value FROM metrics WHERE metric = 'complexity.cognitive' AND level = 'definition' AND value > 15 ORDER BY value DESC LIMIT 20"
```

## Hold a limit

Write it into `mutation.yml`:

```yaml
invariants:
  - id: simple-functions
    metric: complexity.cyclomatic
    level: callable
    max: 15
  - id: quality-holds
    metric: structure.quality
    level: repository
    worsen: 0.01
```

In `mutation.yml` a score is a share from 0 to 1: `worsen: 0.01` lets it fall by 100 of its 10,000 points, `worsen: 0` refuses a fall of a single point, and `min: 0.35` asks for 3,500. `--tolerance` on the command line counts in points.

`mutation query metrics --judge` decides it and exits 3 where it is broken. Over a change (`--at main..HEAD`) only what the change broke counts, so an old repository can start with the limit it wants. Without `--at` every place past the limit counts. The rules are read at the base, so a new rule judges from the change after it; `--settings head` tries it at once. `mutation install hooks` judges each push the same way. A first push to an empty remote is judged whole. More in [configuration](configuration.md#invariants) and [commands](commands.md#rules).

## Compare a change

```sh
mutation query review --at main..HEAD                        # the change in six rows: how many measures got worse among them, and the command that lists each
mutation query metrics --delta --at main..HEAD               # each metric of the files changed, before and after: better, worse, same, new, gone or incomparable
mutation query metrics --level repository --at main..HEAD    # the repository's figures, commit by commit
```

## What a figure says of itself

Each value carries a status. `exact` is counted whole; `lower_bound` and `upper_bound` are the least and the most it can be; `unsupported` says that the language isn't measured for it, and `unavailable` that this place has no value. A limit is broken only where the value is surely past it.

## All metrics

By family, in the program's words. "Better" is empty where neither direction is; "all" levels are the definition, the file, the folder, the module and the repository. A rule in `mutation.yml` has one more, `callable`: the functions, methods and closures. In SQL and in `--level` they are at `definition`.

`query metrics --format json` gives a value as a whole number with its scale beside it (55595 and 1000 are 55.595). Text and `query sql` give it in its unit, a score as a share from 0 to 1.

### Complexity

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `complexity.cognitive` | Campbell's cognitive complexity, without the recursion increment: how hard the flow is to follow. | Σ (1 + nesting) per break in linear flow + 1 per short-circuit sequence | lower | all |
| `complexity.cyclomatic` | McCabe's cyclomatic complexity: the independent paths through a callable's control flow. | 1 + decision points | lower | all |
| `complexity.erosion` | The share of a scope's complexity mass in callables of cyclomatic complexity above 10. | Σ mass(cyclomatic &gt; 10) / Σ mass | lower | file, folder, module, repository |
| `complexity.friction` | The share of complexity mass above a range of thresholds. C is each callable's cyclomatic complexity. | mean over T = 8..20 of Σ (mass × max(0, C − T) / C) / Σ mass | lower | file, folder, module, repository |
| `complexity.mass` | A callable's complexity weighted by its size, in thousandths; above it, its callables' summed. | cyclomatic × √code_lines | lower | all |
| `complexity.nesting` | The deepest nesting of control in a definition. | max(depth of open control) | lower | all |
| `complexity.npath` | Nejmeh's NPATH: the acyclic paths through a callable, each exit a path of its own. | Π over sequences, Σ over branches of the paths | lower | all |
| `complexity.parameters` | A callable's parameters; above it, the most of its callables'. | count(parameters) | lower | all |
| `complexity.wmc` | Weighted methods per class: the cyclomatic complexity of a class's methods summed. | Σ cyclomatic(methods) | lower | definition |

### Size

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `size.blank_lines` | The blank lines, those within a string or a comment among them. | lines of white space alone |  | file, folder, module, repository |
| `size.callables` | The functions, methods and closures a file declares. | count(callables) |  | file, folder, module, repository |
| `size.classes` | The structs, enums, unions, traits and classes a file declares. | count(classes) |  | file, folder, module, repository |
| `size.code_lines` | The lines that hold code, a comment beside it or not. | lines holding code |  | file, folder, module, repository |
| `size.comment_lines` | The lines that hold a comment and no code. | lines of comments alone |  | file, folder, module, repository |
| `size.definition_lines` | A definition's lines; above it, the longest of its callables'. | end_line - start_line + 1 | lower | all |
| `size.definitions` | The definitions a file declares, its members and generic parameters left out. | count(declarations) |  | file, folder, module, repository |
| `size.lines` | Every line of a file: code, comments and blank lines. | lines |  | file, folder, module, repository |
| `size.parse_errors` | The places where the parser met code it could not read. | count(places of damage) | lower | file, folder, module, repository |

### Maintainability

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `maintainability.index` | The maintainability index from 0 to 100, in thousandths; above a callable, weighted by code lines. | max(0, (171 - 5.2 ln V - 0.23 CC - 16.2 ln LOC) × 100 / 171) | higher | all |

### Coupling

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `coupling.afferent` | Afferent coupling: the files of other modules that depend on a file's module. | count(distinct files of other modules reaching its module) |  | file |
| `coupling.efferent` | Efferent coupling: the other modules of the build a file depends on. | count(distinct other modules its links reach) | lower | file |
| `coupling.fan_in` | Fan-in: the functions, constants and classes that call this definition, itself left out; a lower bound beside a call that may mean another. A call through an interface or a base counts for that method alone. It counts the calls that are linked: where a reference is unresolved it may be too low though `exact`, and `callers` tells what is open. | count(distinct definitions calling it) |  | all |
| `coupling.fan_out` | Fan-out: the definitions this one's calls link to; always a lower bound, since a call of no link adds none, and `callees` tells whether there is one. | count(distinct definitions it calls) | lower | all |
| `coupling.unreached` | The callables nothing in the repository reaches: dead code by its links. At most 1 (`upper_bound`) where its language gives the calls but in a few forms, or where its file exports it, so code we do not see may call it, and so is a sum; 0, `lower_bound`, where it does not give them or a use that no link answers may mean the callable. | 1 where no use, unknown receiver or entry reaches it; 0 a lower bound where a use of no known target may mean it or its language does not give the calls | lower | all |

### Classes

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `classes.children` | Number of children: the classes that name it as a base. | count(direct subclasses) |  | all |
| `classes.coupling` | Coupling between objects: the other classes whose methods a class's methods call. | count(distinct other classes called) | lower | all |
| `classes.inheritance_depth` | Depth of inheritance: the longest chain of bases, a base outside the repository counting one. | length(longest chain of bases) | lower | all |
| `classes.lcom4` | Lack of cohesion: the groups of a class's methods that share no member and call none of another. | count(connected components of methods) | lower | all |
| `classes.response` | Response for a class: its methods and the definitions their calls may run. | methods + count(distinct definitions their calls link) | lower | all |

### Copied code

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `duplication.blocks` | The definitions alike to another at a similarity of 0.9 or more. | count(copies) | lower | all |
| `duplication.lines` | The code lines of definitions alike to another at a similarity of 0.9 or more. | Σ code_lines(copies) | lower | all |

### History

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `history.added_lines` | The lines of text the commits added to a file, as git's numstat counts them. | Σ lines added |  | file, folder, module, repository |
| `history.age` | The days since a file's first commit; above it, its oldest file's, over the history held. | days(now - first commit) |  | file, folder, module, repository |
| `history.age.mean` | The mean days since each file's last change, in thousandths. | Σ days(now - last change) / files |  | file, folder, module, repository |
| `history.age.newest` | The days since a file's last change; above it, its most recently changed file's. | days(now - last change) |  | file, folder, module, repository |
| `history.changes` | The commits that changed a file. | count(commits changing it) |  | file, folder, module, repository |
| `history.hotspot` | A file's changes times its complexity: where change meets complexity, the risk to look at first. | changes × cyclomatic | lower | file, folder, module, repository |
| `history.removed_lines` | The lines of text the commits removed from a file, as git's numstat counts them. | Σ lines removed |  | file, folder, module, repository |

### Structure

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `structure.acyclicity` | How free the modules are of dependency tangles. | modules on no cycle / modules | higher | folder, repository |
| `structure.acyclicity.cost` | The points of acyclicity a file costs: given for the files that cost it most. | points of acyclicity the file takes | lower | file |
| `structure.bottleneck` | The least of the five structural scores. | min(scores) | higher | folder, repository |
| `structure.depth` | How short the chains of dependencies are, over the condensation. | 8 / (8 + depth) | higher | folder, repository |
| `structure.depth.cost` | The points of depth a file costs: given for the files that cost it most. | points of depth the file takes | lower | file |
| `structure.equality` | How evenly complexity is spread over the callables. | 1 - Gini(mass of callables) | higher | folder, repository |
| `structure.equality.cost` | The points of equality a file costs by its share of the Gini: given for the files that cost it most. | its share of the Gini | lower | file |
| `structure.modularity` | Whether files depend within their folders: Newman's modularity over the links between files. | Newman's Q, folders as communities | higher | folder, repository |
| `structure.modularity.communities` | Modularity over the communities Leiden's method finds among the modules: the repository's alone, since the index holds no module's community, so a folder has none. | Newman's Q, Leiden's communities | higher | folder, repository |
| `structure.modularity.cost` | The points of modularity a file costs: given for the files that cost it most. | points of modularity the file takes | lower | file |
| `structure.modularity.packages` | Modularity over the packages, each module in the deepest manifest above its first file: the repository's alone, since the index holds no module's package, so a folder has none. | Newman's Q, packages as communities | higher | folder, repository |
| `structure.quality` | The floored geometric mean of the five structural scores. | (Π max(score, 0.01))^(1/5) | higher | folder, repository |
| `structure.redundancy` | How little code is dead or copied. | 1 - (unreached + copied code lines) / code lines | higher | folder, repository |
| `structure.redundancy.cost` | The points of redundancy a file costs by its unreached lines: given for the files that cost it most. | its unreached lines / code lines | lower | file |

### Dependency graph

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `graph.abstractness` | Martin's abstractness, in millionths: the share of a unit's classes that are abstract. | abstract classes / classes |  | definition, file, folder, module |
| `graph.afferent` | The other units that depend on a unit directly, by the uses that are linked: where a reference is unresolved it may be too low though `exact`, and so may what is reckoned from it. `references` tells what is open. | Ca = count(units depending on it) |  | definition, file, folder, module |
| `graph.bridges` | The dependencies whose removal parts the units that reach each other both ways. | count(pairs whose removal parts the graph) |  | all |
| `graph.core` | A unit's core number: the largest k of a part it lies in where each unit has k neighbours or more. | core number over the dependencies both ways |  | definition, file, folder, module |
| `graph.cycle` | The units of the dependency cycle a unit is on. | units of its cycle, else 0 | lower | definition, file, folder, module |
| `graph.cycles` | The dependency cycles of the graph. | count(components of more than one unit) | lower | folder, repository |
| `graph.cyclic` | The units that lie on a dependency cycle. | count(units on a cycle) | lower | folder, repository |
| `graph.definitions` | The definitions of the definition graph, a file's top-level code counting none. | 1 for a definition, 0 for a file's own code |  | all |
| `graph.degeneracy` | The graph's degeneracy: the highest core number of a unit. | max(core) |  | folder, repository |
| `graph.depth` | The highest level of the graph: its longest chain of dependencies. | max(level) |  | folder, repository |
| `graph.distance` | Martin's distance from the main sequence, in millionths. | \|abstractness + instability - 1\| | lower | definition, file, folder, module |
| `graph.edges` | The dependencies between the graph's units. | count(dependencies between units) |  | folder, repository |
| `graph.efferent` | The other units a unit depends on directly. | Ce = count(units it depends on) | lower | definition, file, folder, module |
| `graph.external` | The references to definitions of another repository, in no edge. | count(references to another repository) |  | folder, repository |
| `graph.files` | The programming files of a unit or of the graph. | count(files) |  | all |
| `graph.instability` | Martin's instability, in millionths: 0 a unit others lean on, 1 a unit that leans on others. | Ce / (Ca + Ce) |  | definition, file, folder, module |
| `graph.internal` | The links between files of one unit, in no dependency. | count(links within one unit) |  | folder, repository |
| `graph.left_out` | The files under the prefix the graph leaves out: vendored, generated, documentation or not code. | count(files outside the graph) |  | folder, repository |
| `graph.level` | A unit's level in the file graph: how far its dependencies go down, a cycle's units sharing one. | 0, else 1 + max(level of its dependencies) |  | definition, file, folder, module |
| `graph.links` | The join's links that make the graph's dependencies. | Σ links of the dependencies |  | folder, repository |
| `graph.local` | The definition graph's edges between definitions of one file. | count(edges within one file) |  | folder, repository |
| `graph.local_names` | The references to a local binding, in no edge. | count(references to a local binding) |  | folder, repository |
| `graph.outside` | The links that reach a file outside the graph. | count(links to files outside the graph) |  | folder, repository |
| `graph.propagation_cost` | The density of what each unit reaches, in millionths: how far a change spreads on average. | Σ reach matrix / units² | lower | folder, repository |
| `graph.reached` | The blast radius: the other units that depend on a unit, directly or through others. | count(units reaching it transitively) | lower | definition, file, folder, module |
| `graph.reaches` | The other units a unit depends on, directly or through others. | count(units reached transitively) |  | definition, file, folder, module |
| `graph.risk` | The untested complexity weighted by how much of the graph a change of it can reach. | Σ cyclomatic(untested files) × (reached + 1) | lower | all |
| `graph.saturated` | The edges and definitions whose counts passed their width, each held at its most. | count(counts held at their most) |  | folder, repository |
| `graph.shared` | The definition graph's uses of a link its other callers share. | count(uses of a link another caller counted) |  | folder, repository |
| `graph.tests` | The test files of a unit or of the graph. | count(test files) | higher | all |
| `graph.unbound` | The members whose receiver's type no rule resolves yet. | count(members no type resolves) | lower | folder, repository |
| `graph.undetermined` | The references of no other outcome that reach nowhere. | count(references of no outcome) | lower | folder, repository |
| `graph.units` | The units of the graph under a prefix. | count(units) |  | folder, repository |
| `graph.unlinked` | The requests the join answered with no link. | count(requests answered with no link) | lower | folder, repository |
| `graph.unresolved` | A definition's references that give no edge, of every outcome. | count(references giving no edge) | lower | definition, file, folder, module |
| `graph.unstable_dependencies` | The dependencies on a less stable unit, against the stable dependencies principle. | count(dependencies where I(target) &gt; I(source)) | lower | all |
| `graph.untested` | The files that are no test and that no test file reaches over the dependencies. | count(files no test reaches) | lower | all |
| `graph.within` | The files that hold tests beside their code. | count(files holding their own tests) | higher | all |

### Cycles between modules

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `dependencies.cycles` | The cycles among the build's modules, each counted at its least module. | count(components of two modules or more) | lower | file, folder, module, repository |
| `dependencies.modules` | The modules of the build, each counted at its first file. | count(modules) |  | file, folder, module, repository |

### Error handling

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `handlers.catches` | The exception handlers, such as Python's except. | count(handlers) |  | all |
| `handlers.empty` | The handlers that swallow what failed. | count(handlers with no statement) | lower | all |
| `handlers.error_defaults` | The handlers that replace what failed by a constant value. | count(handlers returning a constant) | lower | all |
| `handlers.guards` | The conditions whose one outcome only fails, on every path to the normal exit. | count(conditions of one failing outcome) |  | all |
| `handlers.undetermined` | The callables whose control flow the lowering could not determine. | count(callables of a flow not modelled) | lower | all |
| `handlers.unreachable` | The statements that no path of the control flow reaches. | count(statements no path reaches) | lower | all |

### Checks

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `checks.assertions` | The checks the language's table names as assertions, such as assert! and its kin. | count(assertion calls) | higher | all |
| `checks.unwraps` | The calls that turn a failure into a panic or a crash, such as .unwrap( and .expect(. | count(unwrap calls) | lower | all |

### Halstead

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `halstead.difficulty` | Halstead's difficulty, in thousandths; above a definition, its definitions' weighted by volume. | (η1 / 2) × (N2 / η2) | lower | all |
| `halstead.effort` | Halstead's effort to write or understand a definition, in thousandths. | difficulty × volume | lower | all |
| `halstead.length` | Halstead's length: the operators and operands a definition uses. | N1 + N2 | lower | all |
| `halstead.vocabulary` | Halstead's vocabulary: the distinct operators and operands of a definition. | η1 + η2 | lower | definition |
| `halstead.volume` | Halstead's volume: the bits a definition's program takes, in thousandths. | N × log2(η) | lower | all |

### Imports, exports and literals

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `imports.count` | The places where a file imports a name or a module. | count(import sites) |  | file, folder, module, repository |
| `imports.distinct` | The different paths a file imports. | count(distinct paths imported) |  | file |
| `imports.external` | The imports of a file that reach a package outside the repository's build. | count(distinct imports linked outside the build) | lower | file |
| `interface.exported` | The definitions the language's rule of exports makes visible outside their file or module. | count(exported definitions) |  | file, folder, module, repository |
| `literals.count` | The literals a file holds: numbers, strings, characters. | count(literals) |  | file, folder, module, repository |

### One language or format

| Metric | What it is | Formula | Better | Levels |
| --- | --- | --- | --- | --- |
| `css.at_rules` | A style sheet's rules that begin with @, such as @media. | count(at-rules) |  | file, folder, repository |
| `css.declarations` | A style sheet's property and value pairs. | count(declarations) |  | file, folder, repository |
| `css.qualified_rules` | A style sheet's rules of a selector and a block. | count(qualified rules) |  | file, folder, repository |
| `cuda.kernel_launches` | The places a CUDA file launches a kernel. | count(&lt;&lt;&lt;...&gt;&gt;&gt; sites) |  | file, folder, repository |
| `dockerfile.run_pipe_operators` | The pipes of a Dockerfile's RUN instructions, each a place a failure may pass unseen. | count(\| in RUN instructions) |  | file, folder, repository |
| `dockerfile.stages` | The build stages of a Dockerfile. | count(FROM instructions) |  | file, folder, repository |
| `html.script_regions` | The scripts an HTML file holds inline. | count(&lt;script&gt; regions) |  | file, folder, repository |
| `html.style_regions` | The style sheets an HTML file holds inline. | count(&lt;style&gt; regions) |  | file, folder, repository |
| `python.triton_jit_definitions` | The Python functions compiled by Triton's just-in-time decorator. | count(@triton.jit definitions) |  | file, folder, repository |
| `python.triton_lexical_launches` | The places a Python file launches a Triton kernel over a grid, as written. | count(kernel\[grid\](...) sites) |  | file, folder, repository |
| `shader.workgroup_size_attributes` | The compute shaders' declared workgroup sizes. | count(@workgroup_size attributes) |  | file, folder, repository |
| `shell.pipe_operators` | The pipes of a shell script. | count(\| operators) |  | file, folder, repository |
| `sql.case_arms` | The arms of an SQL file's CASE expressions. | count(WHEN arms) |  | file, folder, repository |
| `sql.ctes` | The common table expressions of an SQL file. | count(WITH queries) |  | file, folder, repository |
| `sql.embedded_ctes` | The common table expressions found inside another language's string literals. | count(WITH clauses in string literals) |  | file, folder, module, repository |
| `sql.embedded_joins` | The joins found inside another language's string literals. | count(JOIN clauses in string literals) |  | file, folder, module, repository |
| `sql.embedded_selects` | The SELECT statements found inside another language's string literals. | count(SELECT statements in string literals) |  | file, folder, module, repository |
| `sql.joins` | The joins an SQL file's statements hold. | count(JOIN sites) |  | file, folder, repository |
| `sql.select_sites` | The SELECT statements and subqueries of an SQL file. | count(SELECT sites) |  | file, folder, repository |
| `terraform.local_module_sources` | The Terraform modules a file takes from a path of the repository. | count(module sources of a local path) |  | file, folder, repository |
| `terraform.provider_lock_entries` | The providers a Terraform lock file pins. | count(provider blocks of the lock file) |  | file, folder, repository |
