// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { execaSync } from "execa";
import { describe, expect, test } from "vitest";

// The other CLI tests run in-process; these start the built binaries to cover the bin wiring.
describe("bin", () => {
	test("prints help and exits with 0", () => {
		const result = execaSync({ reject: false })`page-model-migration --help`;

		expect(result.exitCode).toBe(0);
		expect(result.stdout).toMatch("Usage: page-model-migration <paths> [options]");
	});

	test("exits with 1 when a migration fails", () => {
		const result = execaSync({ reject: false })`page-model-migration does-not-exist.json`;

		expect(result.exitCode).toBe(1);
		expect(result.stdout).toMatch("does-not-exist.json may not exist");
	});

	test("exits with 1 on an unknown config file", () => {
		const result = execaSync({
			reject: false
		})`configurable-page-model-migration --config missing.config.ts does-not-exist.json`;

		expect(result.exitCode).toBe(1);
		expect(result.stderr).toMatch("missing.config.ts is not exist");
	});
});
