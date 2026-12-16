# Migration Tool Specification

This folder is the single source of truth for what the migration tool does. Code and tests follow
it; a change of behaviour changes the specification first, in the same pull request.

| File                                                         | Clause                    |
| ------------------------------------------------------------ | ------------------------- |
| [01-scope.md](01-scope.md)                                   | §1 Scope                  |
| [02-conformance.md](02-conformance.md)                       | §2 Conformance            |
| [03-notational-conventions.md](03-notational-conventions.md) | §3 Notational Conventions |
| [04-terms.md](04-terms.md)                                   | §4 Terms                  |
| [05-entities.md](05-entities.md)                             | §5 Entities               |
| [06-configuration.md](06-configuration.md)                   | §6 Configuration          |
| [07-version-selection.md](07-version-selection.md)           | §7 Version Selection      |
| [08-step-context.md](08-step-context.md)                     | §8 Step Context           |
| [09-workspace-detection.md](09-workspace-detection.md)       | §9 Workspace Detection    |
| [10-workspace-changes.md](10-workspace-changes.md)           | §10 Workspace Changes     |
| [11-commit.md](11-commit.md)                                 | §11 Commit                |
| [12-command-line.md](12-command-line.md)                     | §12 Command Line          |
| [13-exit-codes.md](13-exit-codes.md)                         | §13 Exit Codes            |
| [14-output.md](14-output.md)                                 | §14 Output                |
| [15-web-api.md](15-web-api.md)                               | §15 Web API               |
| [16-compatibility.md](16-compatibility.md)                   | §16 Compatibility         |

The specification describes what the code does today. Intended changes go into tickets and change
the specification in the pull request that implements them.

`docstamp` (configured in the root `docstamp.yaml`) reports a file of this folder as stale when the
code it describes changes. Review the file, then run `pnpm docs:update <file>`.
