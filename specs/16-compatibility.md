## 16 Compatibility

### 16.1 Node.js

The repository root states the Node.js range it is built with in `engines.node` (`^24`). Each
published package states the lowest Node.js it supports in its own `engines.node`. At start-up, before
any Input is read, both command lines check the running Node.js against that range; when it does not
satisfy it, they write the required and the running version to standard error and exit with code 1
(§13).

### 16.2 Breaking Changes

A change is breaking, and needs a new major version of the packages, when it:

- removes or renames a public export, type or field (`@public` in `types.ts`);
- changes a default of §5.4 or §12.2;
- turns a Result `success` or `skip` into `error` for an Input that conformed before;
- raises the lowest supported Node.js version.
