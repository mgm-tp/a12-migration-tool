## 1 Scope

The migration tool raises A12 models of one Model Type from an older Model Version to the latest
one, step by step. A product team builds a Migration Tool from Migration Parameters (§5.4) and
ships it in two forms:

- a command line program that migrates Model files in place (§12), built with
  `createMigrationCLI` from `@com.mgmtp.a12.migrationtool/migrationtool-core/cli`;
- a library function that migrates Model values in memory (§15), built with `createMigrationTool`
  from `@com.mgmtp.a12.migrationtool/migrationtool-core/web`.

With the Workspace enabled (§9), a Step may also read the other Models and Resources next to its
Input, create Side Results and delete files (§8, §10).

The migration tool does not:

- define any Migration Step itself; Steps come from the Tool's author;
- migrate a Model downwards, to an older version;
- migrate Models of several Model Types in one Run;
- resolve references between Models beyond lookup by id (§8.1);
- keep any state between Runs.

The package `@com.mgmtp.a12.migrationtool/migrationtool-utils` holds helpers for the authors of
Steps; this specification covers the core package only.
