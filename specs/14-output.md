## 14 Output

Every message is informative (§2.1); tests SHOULD match its meaning, not its exact text.

### 14.1 Levels

The Logger has three levels:

| Level   | Command line                         | Library (§15)                                                                                           |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `log`   | standard output                      | `console.log`, prefixed `[<Model type> Migration Tool]`, the first letter of the Model Type in capitals |
| `info`  | standard output, only with `--debug` | `console.info`, prefixed likewise                                                                       |
| `error` | standard output, in red              | `console.error`, prefixed likewise                                                                      |

NOTE: On the command line errors go to standard output, not standard error.

### 14.2 Messages

On the command line:

- A banner with the Model Type in capitals, at the start of the Run.
- With a Workspace: `Workspace: <dir>` after the scan.
- Per directory: a line naming it.
- Per Input: `Reading <path>`, then one line with its Result (`error` lines start `ERROR:`).
- With `--debug`: the versions of each Input, each Step applied or skipped, each Side Result and
  Deletion recorded, the Workspace scan counts, each file written or deleted, and each file of a
  directory that is not a target Model.
- After the Commit, for each kind that had any: `<n>/<m> resource(s) saved to <dir>`,
  `<n>/<m> model(s) saved to <dir>`, `<n>/<m> model(s) deleted from workspace`,
  `<n>/<m> resource(s) deleted from workspace` and `<n>/<m> model(s) deleted` (Inputs).

In the library form, each call logs `Migrating model with id '<id>'` at level `log`.

### 14.3 Summary

The last lines of a command line Run are:

```text
Migration Summary
=================
Migrated:       <n>
Skipped :       <n>
Errors  :       <n>
```

Each count is right-aligned in 8 characters. Files of a directory that are not target Models are
not counted.
