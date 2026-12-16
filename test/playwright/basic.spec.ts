// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { expect, test } from "@playwright/test";

const EXPECTED_MODEL = {
	status: "success",
	model: {
		header: {
			id: "web-based-test-model",
			modelType: "page",
			modelVersion: "32.0.0",
			locales: [],
			labels: [],
			modelReferences: [],
			annotations: []
		},
		content: {
			numberField: 42,
			stringField: "Hello World"
		}
	}
};

test("should migrate model properly", async ({ page }) => {
	await page.goto("/");

	const text = await page.locator("#migrated-model").innerText();
	expect(JSON.parse(text)).toEqual([EXPECTED_MODEL]);
});
