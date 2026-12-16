## 15 Web API

### 15.1 createMigrationTool

`createMigrationTool(parameters)` returns a Migration Tool with one operation,
`migrate(models, workspace?)`, which returns one Result (§5.10) per element of `models`, in order.

1. Each Model is migrated as in §7, with schema validation always on, `--next` and `--force` off.
2. The `workspace` argument is passed to the Steps only when `[[EnabledWorkspace]]` is true;
   otherwise the Steps get no Workspace.
3. The input Models are not changed.
4. No file is read or written: Side Results and Deletions are returned in the Result, and the caller
   applies them.

`migrate` calls `GetId` on each element outside the guard of §7.3. With the default Accessor, an
element that is not an A12 model makes `migrate` throw instead of returning a Result.

### 15.2 Results

- `success`: `model` is the migrated Model. `sideResources`, `sideModels`, `isDeleted`,
  `deletedModels` (ids) and `deletedResources` (paths) are present only when not empty or false.
- `skip`: `model` is the input Model, `skipMessage` the message with `$0` replaced by
  `Model <id>`.
- `error`: `model` is the input Model, `errorMessage` likewise, followed by the first schema error
  when the cause is schema validation.

### 15.3 Workspace

The caller builds the Workspace (§5.6). `resolveModel` and `resolveResource` are optional; without
them the matching Step Context operations return none (§8.2).

NOTE: Each element of `models` sees the same Workspace; the library form has no Commit, so a Side
Result or Deletion of one Model is not visible to the next (§8.4).
