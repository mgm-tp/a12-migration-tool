## 2 Conformance

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be interpreted as described in
RFC 2119.

### 2.1 Determinism

For the same Migration Parameters, the same files and the same command line, a Run MUST produce the
same files, the same exit code and the same Results. The only permitted variations are:

- the text of a message (§14), which is informative;
- the order of the lines of debug output (§14.2);
- the content written by a Step that is itself not deterministic;
- the order in which the files of a directory (§12.3) and of the Workspace scan (§9.4) are found,
  which is not sorted, and what depends on it: the order of the Inputs of a directory, the
  Workspace Model `FindModel` returns when several have the same id (§8.1), the Resource a Hash
  match returns (§8.3) and the Workspace Model a Deletion by id targets (§10.4).

NOTE: Model ids are not checked for uniqueness within the Workspace.

### 2.2 Order Dependence

The Inputs of a Run are migrated one after the other, in order. On the command line each migrated
Input is written at once (§11), so a Step that resolves another Input (§8.2) reads it migrated when
that Input came earlier, and not migrated otherwise.

### 2.3 Isolation

A Run writes and deletes only the Inputs, their Backups, and the paths of Side Results and Deletions
joined to the Workspace Root or the Resources Root (§9.3). It performs no network access.

NOTE: Those paths are not checked (§10.2): a path with `..` segments reaches outside the roots.
