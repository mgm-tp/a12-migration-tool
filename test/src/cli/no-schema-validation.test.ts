// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("no-validate-schema", async () => {
	await given()
		.file("<models-dir>/invalid-models/invalid-page-model.json")
		.when.exec(
			`page-model-migration <models-dir>/invalid-models/invalid-page-model.json --no-validate-schema`
		)
		.then.exitCode.should.beEqualZero()
		.and.stdout.should.matchSnapshot()
		.start();
});
