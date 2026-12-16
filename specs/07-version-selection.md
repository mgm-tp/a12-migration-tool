## 7 Version Selection

### 7.1 Validate

`Validate(m)` decides whether an Input _m_ is migrated, in this order:

1. If `IsTargetModel(m)` is false: Result `error`, "not a(n) `<model type>` model file".
2. If `IsIgnoredModel(m)` is true and `--force` is not set: Result `skip`, because of the
   `do-not-migrate` annotation.
3. Let _v_ be `GetVersion(m)`.
4. If `[[MinimumSupportedVersion]]` is set and _v_ is older: Result `error`, naming both versions,
   followed by `[[DeprecationMessage]]` when set.
5. If _v_ is newer than the Latest Version (§6.1): Result `skip`, "newer than the latest one".
6. If no Step has `[[Version]]` equal to _v_: Result `error`, "non-existent version _v_".
7. If `[[PreValidate]]` is set, _m_ becomes `PreValidate(c, v)`, where _c_ is a deep copy of _m_.
   The Input itself is not changed.
8. If schema validation is on (§12.2 `--validate-schema`; always on in §15) and _m_ does not
   conform to the `[[Schema]]` of the Step of version _v_: Result `error`, with the schema errors.
   A Step without `[[Schema]]` makes this step throw.
9. If the Tool has a `[[PostMigration]]` and its `IsRequired(m)` is true: migrate (§7.3).
10. If _v_ equals the Latest Version: Result `skip`, "up-to-date".
11. Otherwise migrate (§7.3).

NOTE: A Result `skip` keeps the Input as it is, even when step 7 changed _m_.

### 7.2 Capable Steps

The Capable Steps of a Model of version _v_ are the Steps newer than _v_, in ascending order. With
`--next` (§12.2), only the first of them.

### 7.3 Migrate

1. Let _m_ be the Model that §7.1 validated: a deep copy of the Input, after `[[PreValidate]]`
   when set. The Input itself is not changed.
2. If there are no Capable Steps and no `[[PostMigration]]`: Result `error`, "no migration steps
   were found".
3. For each Capable Step _s_, in order:
   1. If `[[IsMigrated]]` of _s_ returns true for _m_, skip to the next Step; the version is not set.
   2. If _s_ has a `[[Transform]]`, _m_ becomes its return value.
   3. _m_ becomes `SetVersion(m, [[Version]] of s)`.
4. If the Tool has a `[[PostMigration]]`, call its `Migrate(m)`. An `error` Result is the Result of
   the Input. A `success` or `skip` Result gives the migrated Model.
5. Result `success` with _m_ and the Side Results and Deletions the Steps made (§8).

Any exception thrown during §7.1 or §7.3 ends the migration of that Input with Result `error` and
the exception as text (`Error: <message>`). This includes a Step, the Pre-Validate, the
Post-Migration or the Accessor raising, a Model Version or `[[MinimumSupportedVersion]]` that is not
a semantic version (§7.1 steps 4 and 5), and a missing `[[Schema]]` (§7.1 step 8). The Side Results
and Deletions of a failed Input are dropped.

NOTE: Step 3.1 does not set the version of the skipped Step. A Step whose `[[IsMigrated]]` is true
relies on a later Step to set a newer version.
