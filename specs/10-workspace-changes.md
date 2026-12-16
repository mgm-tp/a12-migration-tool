## 10 Workspace Changes

### 10.1 Collecting

After each Input with Result `success`, its Side Results and Deletions are collected for the
Commit (§11). Those of an Input with Result `skip` or `error` are dropped.

Side Resources are keyed by Hash, Side Models by path: a later one with the same key replaces the
earlier one. Two Side Resources with the same content but different paths are therefore written
once, at the path of the later one.

NOTE: Without a Workspace (§9) the Side Results and the Deletions of models and resources are
dropped, and the Input still has Result `success`. `DeleteCurrentModel` works without a Workspace.

### 10.2 Paths

The path of a Side Result or a Deletion is joined to the Workspace Root (Side Models, Deletions of
Workspace Models) or the Resources Root (Side Resources, Deletions of Resources) as given. It is
not checked: `DeleteResource("../x")` deletes a file outside the Resources Root.

### 10.3 Side Model at the Path of an Input

A Side Model whose path is the path of an Input of the same Run replaces the migrated Input, since
Side Models are written after the Inputs (§11). If that Input is marked by `DeleteCurrentModel`,
the file is deleted at the end of the Commit instead.

### 10.4 Deletion of Models by Id

A Deletion of a Workspace Model by id targets the path of the first Workspace Model of the scan
(§9.4) with that id. An id that no Workspace Model has is ignored.
