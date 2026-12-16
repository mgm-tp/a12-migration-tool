// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("next-only 1", async () => {
	await given()
		.file("<models-dir>/basic/v30.0.0-1.json")
		.when.exec(`page-model-migration <models-dir>/basic/v30.0.0-1.json --next`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("next-only 2", async () => {
	await given()
		.file("<models-dir>/directory-mode/v31.0.0-alpha-1.json")
		.when.exec(
			`page-model-migration <models-dir>/directory-mode/v31.0.0-alpha-1.json --next --debug`
		)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});
