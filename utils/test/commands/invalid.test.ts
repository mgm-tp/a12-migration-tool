// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { expect, test } from "vitest";

import { execute } from "../utils.js";

test("Unknown command", async () => {
	const result = await execute(`migration-tool-utils unknown-command`);

	expect(result.exitCode).not.toEqual(0);
	expect(result.stderr).toMatch("Error: Unknown command. Got: unknown-command");
});
