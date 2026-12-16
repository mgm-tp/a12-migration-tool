## 13 Exit Codes

| Code | When                                                                                                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | every Input has Result `success` or `skip`, or `--help` or `--version` was given                                                         |
| 1    | any Input has Result `error`; or no path is given; or the configuration file cannot be loaded; or the running Node.js is too old (§16.1) |

Unknown options do not change the exit code (§12.2). A configuration file that cannot be loaded
prints its error to standard error and ends the process with code 1, before any Input is read.

A file of the Commit that cannot be written or deleted is logged and does not change the exit code
(§11).
