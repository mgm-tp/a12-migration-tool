## 8 Step Context

Each Input gets its own Step Context. Its operations are available whether or not a Workspace
exists; without one, lookups find nothing and resolves return none.

### 8.1 Find

- `FindModel(id)`: the first Workspace Model whose header id equals _id_, or none.
- `FindResource(path)`: the Resource whose `[[Path]]` equals _path_, or none. Paths are compared as
  Strings, without normalization.

### 8.2 Resolve

- `ResolveModel(wm)`: the full Model of the Workspace Model _wm_, or none when it cannot be read or
  the Workspace has no `[[ResolveModel]]`.
- `ResolveResource(r)`: the Bytes of the Resource _r_, or none likewise.

On the command line both read the file when called, so `ResolveModel` returns an Input migrated
earlier in the Run in its migrated form (§2.2).

### 8.3 Add

`AddResource(input)`:

1. Let _h_ be the Hash of `input.content`.
2. If `input.path` is not set:
   1. If this Input already added a Resource with Hash _h_, return it.
   2. If the Workspace has a Resource with Hash _h_, return a Side Resource with that Resource's
      path. Nothing is recorded; no file is written.
   3. The path is the default path of §5.8.
3. Record a Side Resource with _h_ and the path, and return it.

`AddModel(input)`:

1. The path is `input.path`; if not set and `input.model` is an A12 model, `<header.id>.json`;
   otherwise fail: "The Side Result is not a Model. Use 'addModel' instead."
2. If this Input already added a Side Model at the path, return it.
3. Record a Side Model at the path, and return it. A Workspace Model at the same path is
   overwritten at Commit.

### 8.4 Visibility of Side Results and Deletions

`FindModel` and `FindResource` see only the Workspace as scanned at the start of the Run (§9.4):
not the Side Results recorded by earlier Inputs, and still the files that earlier Inputs deleted.

### 8.5 Delete

- `DeleteCurrentModel(reason)`: marks the current Input for deletion (§11).
- `DeleteModel(id, reason)`: records a Deletion of the Workspace Model with that id.
- `DeleteResource(path, reason)`: records a Deletion of the Resource at that path.

Each logs the reason (§14.2). A Deletion whose target does not exist at Commit does nothing.
