## 6 Configuration

### 6.1 Migration Steps

1. Every `[[Version]]` of `[[Steps]]` MUST be a valid semantic version; otherwise every Input that
   reaches §7.1 step 3 gets Result `error`, `Error: Invalid version name: <version>`. Inputs that
   end at §7.1 step 1 or 2 are not affected.
2. The _Latest Version_ is the newest `[[Version]]` of `[[Steps]]`.
3. The Steps are applied in ascending version order, whatever their order in `[[Steps]]`.
4. The first Step usually has no `[[Transform]]`: it names the oldest supported version and holds
   its `[[Schema]]`.

### 6.2 Defaults

A missing field of the Migration Parameters takes the default of §5.4. The Accessor defaults to the
default Accessor (§5.5) for `[[ModelType]]`.

### 6.3 User Config

On the command line, the User Config is built as follows:

1. If the Tool has no `[[PostMigration]]`, the configuration file is not read and the file value is
   none; steps 4 and 5 still apply.
2. Otherwise, the configuration file is the one named by `--config`, resolved against the current
   directory; if none is named, the first existing file
   `<model type in lower case>-model-migration.config.<ext>` in the current directory, for `<ext>`
   in the order `ts`, `mts`, `cts`, `js`, `mjs`, `cjs`. A file named by `--config` that does not
   exist fails the Run.
3. The file is loaded as a module; its default export is the file value.
4. If the Tool has `[[CliOptions]]` (even an empty Map), the value of each of those options that the
   parsed command line holds is set on a copy of the file value (an object, or an empty object when
   the file value is not one), under the option's name. The result is the User Config.
5. If `[[CliOptions]]` is none, the file value is the User Config as it is.

In the library form (§15), the User Config is `[[UserConfig]]` of the Migration Parameters.
