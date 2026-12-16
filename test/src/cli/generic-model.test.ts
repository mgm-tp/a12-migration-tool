// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("generic-model basic", async () => {
	await given()
		.file("<models-dir>/generic-models/generic-model-1.generic")
		.when.exec(`generic-model-migration <models-dir>/generic-models/generic-model-1.generic`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("generic-model invalid", async () => {
	await given()
		.file("<models-dir>/generic-models/generic-model-2.generic")
		.when.exec(`generic-model-migration <models-dir>/generic-models/generic-model-2.generic`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("generic-model directory", async () => {
	await given()
		.dir("<models-dir>/generic-models")
		.when.exec(`generic-model-migration <models-dir>/generic-models`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});
