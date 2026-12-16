// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "fs";
import * as Path from "path";

import { describe, test } from "vitest";

import { execute } from "../utils.js";

describe.concurrent("validate-consistency", () => {
	test("should exit 0 when the latest version is official and matches the reference model", async ({
		expect
	}) => {
		const { exitCode, stdout } = await execute(`migration-tool-utils validate-consistency`);

		expect(exitCode).toEqual(0);
		expect(stdout).toMatchSnapshot("stdout");
	});

	test("should exit 0 when the latest version is an pre and matches the reference model", async ({
		expect
	}) => {
		const { exitCode } = await execute(
			`migration-tool-utils validate-consistency`,
			"latest-pre-minor"
		);

		expect(exitCode).toEqual(0);
	});

	test("should exit non zero when inconsistent without adjusted model function", async ({
		expect
	}) => {
		const { exitCode, stderr } = await execute(
			`migration-tool-utils validate-consistency`,
			"inconsistent-without-model-adjustment"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Inconsistency between models");
		expect(stderr).toMatch(
			`
export interface Model {
 	readonly numberField: number;
 	readonly stringField?: string;
-	readonly booleanField: boolean;
 }
 `.trim()
		);
	});

	test("should exit non zero when the latest version is re-exported and not match with the reference model", async ({
		expect
	}) => {
		const { exitCode, stderr } = await execute(
			`migration-tool-utils validate-consistency`,
			"inconsistent-with-latest-official-step"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Inconsistency between models");
		expect(stderr).toMatch(
			`
export interface Model {
 	readonly numberField: number;
 	readonly booleanField: BooleanType;
-	readonly stringField: string;
 }
 `.trim()
		);
	});

	test("should exit non zero when inconsistent with adjusted model function", async ({
		expect
	}) => {
		const { exitCode, stderr } = await execute(
			`migration-tool-utils validate-consistency`,
			"inconsistent-with-model-adjustment"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Inconsistency between models");
		expect(stderr).toMatch(
			`
export interface Model {
 	readonly numberField: number;
 	readonly booleanField: BooleanType;
-	readonly stringField: string;
 }
 `.trim()
		);
	});

	test("should exit 0 when schema files exist, index file is synchronized and model files are consistent", async ({
		expect
	}) => {
		const { stdout, stderr, exitCode } = await execute(
			`migration-tool-utils validate-consistency`,
			"with-persistent-schema-flag"
		);

		expect(exitCode).toEqual(0);
		expect(stdout).toMatchSnapshot("stdout");
		expect(stderr).toMatchSnapshot("stderr");
	});

	test("should exit non zero when missing schema file and enabling persistentSchema", async ({
		expect
	}) => {
		const { exitCode, stderr } = await execute(
			`migration-tool-utils validate-consistency`,
			"missing-schema-with-persistent-schema-flag"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Schema file for version-31.0.0 does not exist");
	});

	test("should exit non zero when index file asynchronous and enabling persistentSchema", async ({
		expect
	}) => {
		const { exitCode, stderr } = await execute(
			`migration-tool-utils validate-consistency`,
			"asynchronous-index-file-with-persistent-schema-flag"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch(/Error: Inconsistency in .*src[/\\]steps[/\\]index\.ts/);
	});

	test("should exit non zero when the latest schema file inconsistent and enabling persistentSchema", async ({
		expect
	}) => {
		const schemaReferenceFile = "src/steps/version-32.0.0/schema.ref.json";

		const { exitCode, stderr, fixtureDir } = await execute(
			`migration-tool-utils validate-consistency`,
			"inconsistent-latest-schema-with-persistent-schema-flag",
			{ setup: dir => expect(Fs.existsSync(Path.join(dir, schemaReferenceFile))).toEqual(false) }
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch(
			/Error: Schema at .*[/\\]schema\.json does not match against the generated one/
		);
		expect(Fs.existsSync(Path.join(fixtureDir, schemaReferenceFile))).toEqual(true);
	});
});
