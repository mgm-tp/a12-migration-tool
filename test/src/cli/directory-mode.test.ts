// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("Directory mode", async () => {
	await given()
		.dir("<models-dir>/directory-mode")
		.when.exec(`page-model-migration <models-dir>/directory-mode`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()

		.also.given.thatWorkspace()
		.when.exec(`page-model-migration <models-dir>/directory-mode --debug`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});
