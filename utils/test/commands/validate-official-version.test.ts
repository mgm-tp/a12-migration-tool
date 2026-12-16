// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { describe, it } from "vitest";

import { execute } from "../utils.js";

describe.concurrent("validate-official-version", () => {
	describe("when the latest version is official", () => {
		it("should not throw error", async ({ expect }) => {
			expect((await execute(`migration-tool-utils validate-official-version`)).exitCode).toEqual(0);
		});
	});

	describe("when the latest version is not official", () => {
		it("should throw error", async ({ expect }) => {
			const { exitCode, stderr } = await execute(
				`migration-tool-utils validate-official-version`,
				"latest-pre-minor"
			);

			expect(exitCode).not.toEqual(0);
			expect(stderr).toMatch("The latest model step is not an official version. Got: 30.1.0-pre.2");
		});
	});
});
