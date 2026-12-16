// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Path from "node:path";

import { describe, it, test } from "vitest";

import { FIXTURES_PATH, given } from "./assertions.js";

describe("configurable", () => {
	test("basic", async () => {
		await given()
			.file("<models-dir>/basic/v30.0.0-1.json")
			.when.exec(
				`configurable-page-model-migration --config ./page-model-migration.config.ts <models-dir>/basic/v30.0.0-1.json`,
				{
					cwd: Path.join(FIXTURES_PATH, "user-configs/ts")
				}
			)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("upgrade version with skip post migration", async () => {
		await given()
			.file("<models-dir>/basic/v30.0.0-2.json")
			.when.exec(`configurable-page-model-migration <models-dir>/basic/v30.0.0-2.json`)
			.then.exitCode.should.beEqualZero()
			.and.directory.should.matchSnapshot()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	test("help", async () => {
		await given()
			.file("<models-dir>/basic/v30.0.0-1.json")
			.when.exec(`configurable-page-model-migration --help`, {
				cwd: Path.join(FIXTURES_PATH, "user-configs/ts")
			})
			.then.exitCode.should.beEqualZero()
			.and.stdout.should.matchSnapshot()
			.start();
	});

	describe("config", () => {
		describe("when the config argument is not given", () => {
			describe("when having a TS config file in the working dir", () => {
				it("should load that file", async () => {
					await given()
						.when.exec(`configurable-page-model-migration <models-dir>/basic/v30.0.0-1.json`, {
							cwd: Path.join(FIXTURES_PATH, "user-configs/ts")
						})
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/ts/page-model-migration.config.ts`
						)
						.start();
				});
			});

			describe("when having a JS config file in the working dir", () => {
				it("should load that file", async () => {
					await given()
						.when.exec(`configurable-page-model-migration <models-dir>/basic/v30.0.0-1.json`, {
							cwd: Path.join(FIXTURES_PATH, "user-configs/js")
						})
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/js/page-model-migration.config.js`
						)
						.start();
				});
			});

			describe("when having both TS and JS config files in the working dir", () => {
				it("should load the TS file", async () => {
					await given()
						.when.exec(`configurable-page-model-migration <models-dir>/basic/v30.0.0-1.json`, {
							cwd: Path.join(FIXTURES_PATH, "user-configs/both")
						})
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/both/page-model-migration.config.ts`
						)
						.start();
				});
			});

			describe("when having a TS file with `.mts` extension in the working dir", () => {
				it("should load that file", async () => {
					await given()
						.when.exec(
							`configurable-page-model-migration --config page-model-migration.config.mts <models-dir>/basic/v30.0.0-1.json`,
							{
								cwd: Path.join(FIXTURES_PATH, "user-configs/ts/ESM")
							}
						)
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/ts/ESM/page-model-migration.config.mts`
						)
						.start();
				});
			});

			describe("when having a TS file with `.cts` extension in the working dir", () => {
				it("should load that file", async () => {
					await given()
						.when.exec(
							`configurable-page-model-migration --config page-model-migration.config.cts <models-dir>/basic/v30.0.0-1.json`,
							{
								cwd: Path.join(FIXTURES_PATH, "user-configs/ts/CJS")
							}
						)
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/ts/CJS/page-model-migration.config.cts`
						)
						.start();
				});
			});

			describe("when having no config file in the working dir", () => {
				it("should not throw error", async () => {
					await given()
						.file("<models-dir>/basic/v30.0.0-1.json")
						.when.exec(`configurable-page-model-migration <models-dir>/basic/v30.0.0-1.json`, {
							cwd: Path.join(FIXTURES_PATH, "user-configs/empty")
						})
						.exitCode.should.beEqualZero()
						.and.directory.should.matchSnapshot()
						.and.stdout.should.matchSnapshot()
						.start();
				});
			});
		});

		describe("when the config argument is given", () => {
			describe("when the path is relative", () => {
				it("should resolve regarding to the working dir", async () => {
					await given()
						.when.exec(
							`configurable-page-model-migration --config ./ts/page-model-migration.config.ts <models-dir>/basic/v30.0.0-1.json`,
							{
								cwd: Path.join(FIXTURES_PATH, "user-configs")
							}
						)
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/ts/page-model-migration.config.ts`
						)
						.start();
				});
			});

			describe("when the path is absolute", () => {
				it("should resolve correctly", async () => {
					await given()
						.when.exec(
							`configurable-page-model-migration --config <TEST_DIR>/fixtures/user-configs/ts/page-model-migration.config.ts <models-dir>/basic/v30.0.0-1.json`
						)
						.and.stdout.should.match(
							`Reading config file: <TEST_DIR>/fixtures/user-configs/ts/page-model-migration.config.ts`
						)
						.start();
				});
			});

			describe("when the path is not exist", () => {
				it("should throw error", async () => {
					await given()
						.file("<models-dir>/basic/v30.0.0-1.json")
						.when.exec(
							`configurable-page-model-migration --config ./fixtures/migration-unknown.config.ts <models-dir>/basic/v30.0.0-1.json`
						)
						.then.exitCode.should.not.beEqualZero()
						.and.stderr.should.match(
							`The configuration file <TEST_DIR>/fixtures/migration-unknown.config.ts is not exist`
						)
						.start();
				});
			});
		});
	});
});
