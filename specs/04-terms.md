## 4 Terms

**Model**: a JSON value that a Migration Tool reads and migrates. An _A12 model_ has a `header`
holding at least `id`, `modelType` and `modelVersion` (the Model Header, §5.1).

**Model Type**: the String a Tool migrates, for example `"asset"`. A Model is a _target_ of the
Tool when its Model Type equals the Tool's (§5.5 `IsTargetModel`).

**Model Version**: the semantic version of a Model, in its header. Migration raises it step by step.

**Ignored Model**: a target Model that the Tool leaves unchanged on purpose. With the default
Accessor, it has the header annotation `do-not-migrate`.

**Migration Step**: one version a Model can be migrated to, with an optional transform from the
previous version (§5.3). A Tool has a List of them, ascending by version.

**Latest Version**: the newest version of the Steps of a Tool (§6.1).

**Capable Steps**: the Steps a given Model passes through: those above its Model Version, all of
them or only the next one with `--next` (§7).

**Migration Tool** (Tool): a set of Migration Parameters (§5.4) together with the code that runs
them, from the command line (§12) or as a library (§15).

**Accessor** (Model Attribute Accessor): how the Tool reads and writes a Model's id and version and
decides whether it is a target or ignored (§5.5). A Tool without its own uses the default one,
which reads the A12 header.

**Run**: one call of the Tool: one command line, or one call of `migrate` (§15). It migrates its
Inputs in order and ends with a Result per Input.

**Input**: a Model given to the Run: a file named on the command line, a file found in a named
directory, or an element of the List passed to `migrate`.

**Pre-Validate**: an optional repair of a Model that runs before its schema validation (§5.4,
§7.1).

**Post-Migration**: an optional last phase that runs after the Capable Steps of a Model (§5.4).

**Step Context**: the object a Step and the Post-Migration receive, through which they read the
Workspace and record Side Results and Deletions (§5.7, §8).

**Workspace**: the set of Models and Resources that the Inputs belong to, which a Step may read and
change (§5.6). It exists only when the Tool enables it (`enabledWorkspace`).

**Workspace Root**: the directory whose files form the Workspace on the command line (§9).

**Resources Root**: the directory where Resources are scanned and Side Resources written; the
Workspace Root unless `--resources` names another (§9.1).

**Workspace Path**: a String naming a file relative to the Workspace Root (for a Resource, the
Resources Root), with `/` as separator.

**Workspace Model**: a Model of the Workspace: its header and its Workspace Path (§5.6).

**Resource**: a file of the Workspace that is not a Model, for example an image. It is known by its
Workspace Path and the SHA-256 Hash of its content (§5.6).

**Side Result**: a file a Step creates while migrating an Input: a _Side Model_ or a _Side
Resource_ (§5.8).

**Deletion**: a request of a Step to remove a file: the current Input (`deleteCurrentModel`), a
Workspace Model by id, or a Resource by Workspace Path (§5.9).

**Commit**: writing the Side Results and applying the Deletions of a Run to the file system, after
its last Input (§11).

**Backup**: a copy of an Input file, `<file>_bak`, taken with `--backup` before the Input is
migrated (§11). Other files have no Backup.

**Result**: the outcome of one Input: `success`, `skip` or `error` (§5.10).

**Logger**: the object with the levels `log`, `info` and `error` that the Tool, the Steps and the
Post-Migration write messages to (§14.1).

**User Config**: a value the user gives the Tool (a config file or options), passed to every Step
unchanged.
