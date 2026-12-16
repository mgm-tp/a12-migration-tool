// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
	esbuild: {
		target: "esnext",
		tsconfigRaw: "{}"
	},
	test: {
		testTimeout: 60000,
		pool: "threads",
		globalSetup: "./test/global-setup.ts",
		resolveSnapshotPath(testPath, snapshotExtension) {
			const testDir = path.join(import.meta.dirname, "test");
			const relativePath = path.relative(testDir, testPath);

			return path.resolve(testDir, "__snapshots__", `${relativePath}${snapshotExtension}`);
		}
	}
});
