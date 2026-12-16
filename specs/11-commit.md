## 11 Commit

The command line writes in two places:

1. While the Run goes on, for each Input that is read and parses (§12.3):
   1. With `--backup`, the file is copied to `<file>_bak` before it is migrated, whatever its
      Result. A file that does not parse, or a file of a directory that is not a target Model, is
      not copied.
   2. With Result `success`, the migrated Model is written back to the file at once, as JSON with
      2-space indentation, followed by the trailing white space of the original file. If that write
      fails, the Input gets Result `error`, "not a valid `<extension>` file", with the cause; its
      Side Results and Deletions are still committed.
2. After the last Input, the Commit, in this order:
   1. Side Resources are written under the Resources Root;
   2. Side Models are written under the Workspace Root, as JSON indented with tabs;
   3. Workspace Models marked by `DeleteModel` are deleted;
   4. Resources marked by `DeleteResource` are deleted;
   5. Inputs marked by `DeleteCurrentModel` are deleted.

Inputs are parsed as JSON5 but written as JSON, so comments and trailing commas are lost.

Without a Workspace Root (§9.1) steps 2.2 and 2.3 are skipped.

Missing parent directories are created. A file of the Commit that cannot be written or deleted is
logged as an error (§14) and the Run goes on; the exit code does not change (§13).
