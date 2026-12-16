// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
	testDir: "./playwright",
	reporter: process.env.CI ? "line" : "list",
	use: { baseURL, ...devices["Desktop Chrome"] },
	webServer: {
		command: `pnpm -F "*-test-page-app" start --port ${PORT} --strictPort`,
		url: baseURL,
		reuseExistingServer: !process.env.CI
	}
});
