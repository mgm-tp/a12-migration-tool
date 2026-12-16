// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
	esbuild: {
		target: "esnext",
		tsconfigRaw: "{}"
	},
	resolve: {
		// In-process CLI tests run core from source, so they never see a stale build.
		alias: {
			"@com.mgmtp.a12.migrationtool/migrationtool-core/cli": fileURLToPath(
				new URL("../core/src/cli/index.ts", import.meta.url)
			)
		}
	},
	test: {
		include: ["src/**/*.test.ts"],
		setupFiles: "./src/setup.ts",
		globalSetup: "./src/global-setup.ts",
		testTimeout: 60000,
		// CLI tests change the working directory, which worker threads cannot do.
		pool: "forks",
		// Each run loads the user config afresh, as a separate CLI process would.
		env: { FORCE_COLOR: "true", JITI_MODULE_CACHE: "false" }
	}
});
