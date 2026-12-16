## 9 Workspace Detection

The Workspace exists only when `[[EnabledWorkspace]]` is true. This clause is about the command
line; in the library form the caller passes the Workspace (§15).

### 9.1 Explicit Roots

- `--workspace <dir>`: the Workspace Root, resolved against the current directory.
- `--resources <dir>`: the _Resources Root_, where Resources are scanned and Side Resources
  written. Defaults to the Workspace Root.

With `--resources` and no `--workspace`, the Workspace has Resources but no Models and no
Workspace Root: Side Models and Deletions of Workspace Models are dropped at Commit (§11).

### 9.2 Auto-Detection

When neither option is given:

1. For each path argument that exists, take the directory itself, or the parent directory of a
   file.
2. If exactly one distinct directory results, it is the Workspace Root.
3. Otherwise there is no Workspace.

### 9.3 Roots

The Workspace Root and the Resources Root are the only directories a Run may write to besides its
Inputs (§2.3).

### 9.4 Scan

At the start of the Run, before any Input is migrated:

1. Every file under the Workspace Root, except under a `node_modules` directory, whose name ends in
   `.json` and whose content parses as an A12 model, is a Workspace Model, with the header and its
   Workspace Path.
2. Every other file under the Resources Root, except under `node_modules`, is a Resource, with its
   Workspace Path relative to the Resources Root and the Hash of its content. A `.json` file that
   parses as an A12 model is never a Resource, even when it lies outside the Workspace Root.
3. A file that cannot be read is left out.
4. Hidden files, and files under hidden directories (name starting with `.`), are not scanned.

The Workspace Models include the Inputs that lie under the Workspace Root and are `.json` files.
An Input with another `[[Extension]]` under the Resources Root is scanned as a Resource; an Input
outside both roots is not scanned.
