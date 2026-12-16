// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Path from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { execute } from "./utils.js";

const OLD_NODE = Path.join(Path.dirname(fileURLToPath(import.meta.url)), "old-node.mjs");

test("exits with a clear message on a Node.js older than engines.node", async () => {
	const { stderr, exitCode } = await execute("migration-tool-utils --help", "basic", {
		env: { NODE_OPTIONS: `--import=${OLD_NODE}` }
	});

	expect(exitCode).toEqual(1);
	expect(stderr).toMatch(
		/requires Node\.js >=22\.17, but the current version is v22\.0\.0\. Please upgrade Node\.js\./
	);
});
