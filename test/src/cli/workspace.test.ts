// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { describe, test } from "vitest";

import { given } from "./assertions.js";

describe("workspace", () => {
	test("side result extraction with --workspace flag", async () => {
		await given()
			.file("<models-dir>/workspace/with-embedded-data.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-embedded-data.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("model deletion with --workspace flag", async () => {
		await given()
			.file("<models-dir>/workspace/to-be-deleted.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/to-be-deleted.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("side result extraction without --workspace flag", async () => {
		await given()
			.file("<models-dir>/workspace/with-embedded-data.json")
			.when.exec(`workspace-asset-migration <models-dir>/workspace/with-embedded-data.json`)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("dedup when resource already exists in workspace", async () => {
		await given()
			.file("<models-dir>/workspace/with-embedded-data.json")
			.file("<models-dir>/workspace/existing-data.bin")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-embedded-data.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("migration of model without embedded data", async () => {
		await given()
			.file("<models-dir>/workspace/no-embedded-data.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/no-embedded-data.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("side result extraction with --resources flag", async () => {
		await given()
			.file("<models-dir>/workspace/with-embedded-data.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-embedded-data.json --workspace <models-dir>/workspace --resources <models-dir>/output`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("dedup side results across two models with same embedded data", async () => {
		await given()
			.file("<models-dir>/workspace/with-embedded-data.json")
			.file("<models-dir>/workspace/with-embedded-data-duplicate.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-embedded-data.json <models-dir>/workspace/with-embedded-data-duplicate.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("dedup side results within a single model with duplicate embedded data", async () => {
		await given()
			.file("<models-dir>/workspace/with-duplicate-embedded-data.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-duplicate-embedded-data.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("dedup nested resource when already exists in workspace", async () => {
		await given()
			.file("<models-dir>/workspace/with-nested-embedded-data.json")
			.file("<models-dir>/workspace/data/nested/other-existing-data.bin")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-nested-embedded-data.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("resolveModel reads content from another model in workspace", async () => {
		await given()
			.file("<models-dir>/workspace/with-data-to-replace.json")
			.file("<models-dir>/workspace/models/nested/other-model-type.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-data-to-replace.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("resolveModel reads content and deletes source model when flagged", async () => {
		await given()
			.file("<models-dir>/workspace/with-data-to-replace.json")
			.file("<models-dir>/workspace/models/nested/other-model-type-delete.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-data-to-replace.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("addModel creates a side model in workspace", async () => {
		await given()
			.file("<models-dir>/workspace/with-extract-to-model.json")
			.when.exec(
				`workspace-asset-migration <models-dir>/workspace/with-extract-to-model.json --workspace <models-dir>/workspace`
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("auto-detect workspace from directory input", async () => {
		await given()
			.dir("<models-dir>/workspace")
			.when.exec(`workspace-asset-migration <models-dir>/workspace`)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});
});
