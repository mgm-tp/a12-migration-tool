// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { test } from "vitest";

import { given } from "./assertions.js";

test("Un-exist models", async () => {
	await given()
		.when.exec(`page-model-migration <models-dir>/invalid-models/un-exist.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Invalid json file", async () => {
	await given()
		.file("<models-dir>/invalid-models/invalid-json.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-json.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()

		.also.given.thatWorkspace()
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-json.json --debug`)
		.then.stdout.should.matchSnapshot()
		.start();

	await given()
		.file("<models-dir>/invalid-models/invalid-json5.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-json5.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()

		.also.given.thatWorkspace()
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-json5.json --debug`)
		.then.stdout.should.matchSnapshot()
		.start();
});

test("Unknown version", async () => {
	await given()
		.file("<models-dir>/invalid-models/unknown-version.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/unknown-version.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Is not page model", async () => {
	await given()
		.file("<models-dir>/invalid-models/document-model.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/document-model.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();

	await given()
		.file("<models-dir>/invalid-models/valid-json5.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/valid-json5.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Invalid page model", async () => {
	await given()
		.file("<models-dir>/invalid-models/invalid-page-model.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-page-model.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();

	await given()
		.file("<models-dir>/invalid-models/invalid-page-model-2.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/invalid-page-model-2.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();

	await given()
		.file("<models-dir>/invalid-models/invalid-page-model-with-do-not-migrate.json")
		.when.exec(
			`page-model-migration <models-dir>/invalid-models/invalid-page-model-with-do-not-migrate.json`
		)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Up-to-date model", async () => {
	await given()
		.file("<models-dir>/invalid-models/up-to-date-page-model.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/up-to-date-page-model.json`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Legacy model", async () => {
	await given()
		.file("<models-dir>/invalid-models/legacy.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/legacy.json`)
		.then.exitCode.should.not.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Newer model", async () => {
	await given()
		.file("<models-dir>/invalid-models/newer.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/newer.json`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});

test("Has do-not-migrate annotation", async () => {
	await given()
		.file("<models-dir>/invalid-models/do-not-migrate.json")
		.when.exec(`page-model-migration <models-dir>/invalid-models/do-not-migrate.json`)
		.then.exitCode.should.beEqualZero()
		.and.directory.should.matchSnapshot()
		.and.stdout.should.matchSnapshot()
		.start();
});
