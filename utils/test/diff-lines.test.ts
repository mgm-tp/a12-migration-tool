// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { expect, test } from "vitest";

import { diffLines } from "../src/utils.js";

test("diffLines returns undefined for equal texts", () => {
	expect(diffLines("a\nb\n", "a\nb\n")).toBeUndefined();
});

test("diffLines marks lines only in expected with - and only in actual with +", () => {
	expect(diffLines("a\nb\nc", "a\nB\nc")).toBe(" a\n-b\n+B\n c");
});

test("diffLines keeps only 3 lines of context around changes", () => {
	const lines = Array.from({ length: 20 }, (_, index) => `line ${index}`);
	const changed = lines.map(line => (line === "line 2" || line === "line 17" ? `${line}!` : line));

	expect(diffLines(lines.join("\n"), changed.join("\n"))).toBe(
		[
			" line 0",
			" line 1",
			"-line 2",
			"+line 2!",
			" line 3",
			" line 4",
			" line 5",
			"...",
			" line 14",
			" line 15",
			" line 16",
			"-line 17",
			"+line 17!",
			" line 18",
			" line 19"
		].join("\n")
	);
});
