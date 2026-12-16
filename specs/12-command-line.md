## 12 Command Line

### 12.1 Synopsis

```text
<command> <path>... [--backup] [--debug] [--next] [--force] [--validate-schema=false]
          [--config <file>] [--workspace <dir>] [--resources <dir>] [<custom options>]
<command> --help
```

`<command>` is `[[CommandName]]`, or the name of the running script when not set.

### 12.2 Options

| Option              | Alias | Default  | Meaning                                                                    |
| ------------------- | ----- | -------- | -------------------------------------------------------------------------- |
| `--backup`          | `-b`  | false    | copy each Input to `<file>_bak` before it is migrated (§11)                |
| `--debug`           | `-d`  | false    | print debug output (§14.2)                                                 |
| `--next`            | `-n`  | false    | apply only the next Step (§7.2)                                            |
| `--force`           | `-f`  | false    | migrate Ignored Models too (§7.1)                                          |
| `--validate-schema` |       | true     | validate each Input against its version's schema (§7.1)                    |
| `--config`          | `-c`  | see §6.3 | the configuration file; shown only when the Tool has a `[[PostMigration]]` |
| `--workspace`       | `-w`  | none     | the Workspace Root (§9.1); only with `[[EnabledWorkspace]]`                |
| `--resources`       |       | none     | the Resources Root (§9.1); only with `[[EnabledWorkspace]]`                |
| `--help`            | `-h`  | false    | print usage and exit 0                                                     |
| `--version`         |       | false    | print the version and exit 0 (added by yargs, not by the Tool)             |

Each entry of `[[CliOptions]]` adds an option with its name, type, default and alias. Options that
are not defined are accepted and ignored.

### 12.3 Inputs

At least one path is required. For each path, in order:

1. A file is one Input.
2. A directory gives every file under it, except under `node_modules` and hidden files or
   directories, whose name ends in `.<[[Extension]]>`. A file of it that is not a target Model
   (§5.5) is left out without a Result; with `--debug` a line says it is ignored.
3. A path that does not exist gives a Result `error`, "may not exist".
4. A path that is neither a file nor a directory gives a Result `error`, "is not a file nor a
   directory".

A file that does not parse as JSON5 gives a Result `error`, "not a valid `<extension>` file".

### 12.4 Run

1. Load the User Config (§6.3).
2. Detect and scan the Workspace (§9).
3. Migrate each Input in order (§7).
4. Commit (§11).
5. Print the summary (§14.3) and exit (§13).
