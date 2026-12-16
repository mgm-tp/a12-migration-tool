## 5 Entities

Each entity is a Record (§3.2). The TypeScript name of the public type is given in brackets; the
TSDoc in `core/src/types.ts` stays the reference for the exact type, this clause for the meaning.

### 5.1 Model Header (`ModelHeader`)

| Field              | Type                     | Meaning                     |
| ------------------ | ------------------------ | --------------------------- |
| `[[Id]]`           | String                   | unique within the Workspace |
| `[[ModelType]]`    | String                   | the Model Type (§4)         |
| `[[ModelVersion]]` | String, semantic version | the Model Version (§4)      |

NOTE: The header may hold other fields; the Tool keeps them unchanged.

### 5.2 Model

| Field         | Type           | Meaning                                   |
| ------------- | -------------- | ----------------------------------------- |
| `[[Header]]`  | Model Header   |                                           |
| `[[Content]]` | any JSON value | the rest of the Model; only Steps read it |

### 5.3 Migration Step (`MigrationStep`)

| Field            | Type                                                     | Meaning                                                          |
| ---------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| `[[Version]]`    | String, semantic version                                 | the Model Version after this Step                                |
| `[[IsMigrated]]` | function (Model, Step Context) to Boolean, or none       | true: the Step is skipped for this Model, its version is not set |
| `[[Transform]]`  | function (Model, Logger, Step Context) to Model, or none | none: only the version changes                                   |
| `[[Schema]]`     | JSON Schema, or none                                     | the schema a Model at `[[Version]]` conforms to (§7)             |

### 5.4 Migration Parameters (`MigrationParameters`)

| Field                         | Type                                               | Default                                    |
| ----------------------------- | -------------------------------------------------- | ------------------------------------------ |
| `[[ModelType]]`               | String                                             | (required)                                 |
| `[[Steps]]`                   | List of Migration Step, ascending by `[[Version]]` | (required)                                 |
| `[[CommandName]]`             | String, or none                                    | none: the name of the running script (§12) |
| `[[MinimumSupportedVersion]]` | String, or none                                    | none: every version is supported           |
| `[[DeprecationMessage]]`      | String, or none                                    | none                                       |
| `[[Extension]]`               | String, without the dot                            | `json`                                     |
| `[[Accessor]]`                | Accessor (§5.5)                                    | the default Accessor for `[[ModelType]]`   |
| `[[PostMigration]]`           | Post-Migration (§5.11), or none                    | none                                       |
| `[[PreValidate]]`             | Function (Model, version) to Model, or none        | none: the Model is validated as read       |
| `[[UserConfig]]`              | any, or none                                       | none                                       |
| `[[EnabledWorkspace]]`        | Boolean                                            | false                                      |
| `[[CliOptions]]`              | Map from option name to option definition, or none | none (§6.3)                                |

### 5.5 Accessor (`ModelAttributeAccessor`)

| Operation           | Returns                 | Default Accessor                                                                                     |
| ------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `IsTargetModel(m)`  | Boolean                 | _m_ is an A12 model and `header.modelType` equals `[[ModelType]]`                                    |
| `IsIgnoredModel(m)` | Boolean, or not defined | `header.annotations` holds one named `do-not-migrate`; a custom Accessor without it ignores no Model |
| `GetId(m)`          | String                  | `header.id`                                                                                          |
| `GetVersion(m)`     | String                  | `header.modelVersion`                                                                                |
| `SetVersion(m, v)`  | Model                   | a copy of _m_ with `header.modelVersion` set to _v_                                                  |

NOTE: The default Accessor raises on a value that is not an A12 model, except in `IsTargetModel`,
which returns false.

### 5.6 Workspace (`Workspace`)

| Field                 | Type                                         | Meaning              |
| --------------------- | -------------------------------------------- | -------------------- |
| `[[Models]]`          | List of Workspace Model                      |                      |
| `[[Resources]]`       | List of Resource                             |                      |
| `[[ResolveModel]]`    | function (Workspace Model) to Model, or none | reads the full Model |
| `[[ResolveResource]]` | function (Resource) to Bytes, or none        | reads the content    |

A _Workspace Model_ (`WorkspaceModel`) is `[[Header]]` (Model Header) and `[[Path]]` (Workspace
Path). A _Resource_ (`WorkspaceResource`) is `[[Path]]` (Workspace Path) and `[[Hash]]` (SHA-256
of the content, lowercase hex).

NOTE: The Workspace Root and the Resources Root (§9) are not part of the public type; the command
line holds them internally.

### 5.7 Step Context (`MigrationStepContext`)

| Field            | Type               | Meaning                                                   |
| ---------------- | ------------------ | --------------------------------------------------------- |
| `[[Workspace]]`  | Workspace, or none | none when the Tool does not enable it or the Run has none |
| `[[UserConfig]]` | any, or none       | the User Config                                           |

Its operations (find, resolve, add, delete) are specified in §8.

### 5.8 Side Result

A _Side Model_ (`SideResultModel`):

| Field       | Type                              | Default            |
| ----------- | --------------------------------- | ------------------ |
| `[[Model]]` | Model; its version is not checked | (required)         |
| `[[Path]]`  | Workspace Path                    | `<header.id>.json` |

A _Side Resource_ (`SideResultResource`):

| Field              | Type           | Default                                                                                                                                                       |
| ------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[[OriginalName]]` | String         | (required)                                                                                                                                                    |
| `[[Content]]`      | Bytes          | (required)                                                                                                                                                    |
| `[[Hash]]`         | String         | SHA-256 of `[[Content]]`, lowercase hex                                                                                                                       |
| `[[Path]]`         | Workspace Path | `<base>_<first 8 of [[Hash]]><ext>`, where `<base>` and `<ext>` split `[[OriginalName]]` at its last `.`; with no `.`, `<OriginalName>_<first 8 of [[Hash]]>` |

### 5.9 Deletion

| Field        | Type                             | Meaning                                                                         |
| ------------ | -------------------------------- | ------------------------------------------------------------------------------- |
| `[[Target]]` | `current`, `model` or `resource` |                                                                                 |
| `[[Key]]`    | String, or none                  | the Model id for `model`, the Workspace Path for `resource`, none for `current` |
| `[[Reason]]` | String, or none                  | logged, not otherwise used                                                      |

### 5.10 Result (`MigrationResult`)

| `[[Status]]` | Further fields                                                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `success`    | `[[Model]]`; `[[SideModels]]`, `[[SideResources]]`, `[[IsDeleted]]`, `[[DeletedModels]]` (List of Model id), `[[DeletedResources]]` (List of Workspace Path), each present only when not empty or false |
| `skip`       | `[[Model]]` unchanged, `[[Message]]`                                                                                                                                                                    |
| `error`      | `[[Model]]` unchanged, `[[Message]]`                                                                                                                                                                    |

### 5.11 Post-Migration (`PostMigrationConfiguration`)

| Operation                | Meaning                                                               |
| ------------------------ | --------------------------------------------------------------------- |
| `IsRequired(m, context)` | whether the Post-Migration applies to _m_                             |
| `Migrate(m, context)`    | returns a Result (§5.10); a `skip` counts as `success` with its Model |

Its context holds the fields of the Migration Parameters (§5.4) and of the Step Context (§5.7),
and `[[Logger]]`.
