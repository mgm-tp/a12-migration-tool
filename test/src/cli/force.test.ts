// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("force", async () => {
	await given()
		.dir("<models-dir>/invalid-models/do-not-migrate.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/do-not-migrate.json`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()

		.also.given.thatWorkspace()
		.when.exec(`page-model-migration <models-dir>/invalid-models/do-not-migrate.json --force`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});
