## 3 Notational Conventions

### 3.1 Algorithms

Behaviour is specified as algorithms of numbered steps, performed in order. An operation written
`Name(arg1, arg2)` either returns a value or _fails_ with a message.

### 3.2 Data

A _List_ is an ordered sequence, written « a, b ». A _Map_ has unique keys. A _Record_ has named
fields, written `[[Field]]`. _Bytes_ is a sequence of octets. A _Hash_ is the SHA-256 digest of
Bytes as 64 lowercase hexadecimal digits.

### 3.3 Versions

Versions are semantic versions, compared by semantic version precedence (`semver`). "Newer" and
"older" refer to that order.

### 3.4 Clause Identifiers

A clause is identified by its number, written `§n.m`. New code that implements a clause SHOULD
cite it in a comment (`// §10.4`), and a new test that checks a clause SHOULD start its name with
it (`test("§10.4 ignores a deletion of an unknown id")`).

NOTE: No existing code or test cites a clause yet.
