// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs";
import { createRequire } from "node:module";
import * as Path from "node:path";

import { type ExpectStatic, describe, it } from "vitest";

import { TYPESCRIPT_7_HOST, execute } from "../utils.js";

describe.concurrent("Compile", () => {
	it("should work with basic case", async ({ expect }) => {
		await testCommand(expect, "basic", "lib");
	});

	it("should emit files in regard of tsconfig", async ({ expect }) => {
		await testCommand(expect, "with-advanced-ts-config", "lib");
	});

	it("should work with model interface mapping", async ({ expect }) => {
		await testCommand(expect, "with-model-interface-name-config", "lib");
	});

	it("should throw error when tsconfig file does not exist", async ({ expect }) => {
		const { stderr, exitCode } = await execute(
			`migration-tool-utils compile`,
			"missing-tsconfig-field"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Cannot read config file");
	});

	it("should throw error when migration-tool.config.json misses a required field", async ({
		expect
	}) => {
		const { stderr, exitCode } = await execute(
			`migration-tool-utils compile`,
			"missing-required-field"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("must have required property 'modelInterfaceName'");
	});

	it("should throw error when model interface mapping in migration-tool.config.json does not cover all versions", async ({
		expect
	}) => {
		const { stderr, exitCode } = await execute(
			`migration-tool-utils compile`,
			"unresolved-version"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Can not resolve model interface name for version 30.1.0-pre.4");
	});

	it("should throw error when missing model file inside a step directory", async ({ expect }) => {
		const { stderr, exitCode } = await execute(`migration-tool-utils compile`, "missing-model");

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch(/Error: Model file \S+[/\\]model.ts does not exist/);
	});

	it("should throw error when having compilation errors", async ({ expect }) => {
		const { stderr, exitCode } = await execute(
			`migration-tool-utils compile`,
			"has-compile-errors"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Error: TypeScript compilation failed");
		expect(stderr).toMatch("Type 'string' is not assignable to type 'number'");
	});

	it("should persist schema and index files when enabling persistentSchema", async ({ expect }) => {
		await testCommand(expect, "with-persistent-schema-flag", "src");
	});

	it("should generate new schema, index file and persist them when enabling persistentSchema", async ({
		expect
	}) => {
		const schemaFile = "src/steps/version-31.0.0/schema.json";
		const indexFile = "src/steps/index.ts";

		const { fixtureDir } = await testCommand(
			expect,
			"missing-schema-with-persistent-schema-flag",
			"src",
			{
				setup: dir => {
					expect(Fs.existsSync(Path.join(dir, schemaFile))).toEqual(false);
					expect(Fs.existsSync(Path.join(dir, indexFile))).toEqual(false);
				}
			}
		);

		expect(Fs.existsSync(Path.join(fixtureDir, schemaFile))).toEqual(true);
		expect(Fs.existsSync(Path.join(fixtureDir, indexFile))).toEqual(true);
	});

	it("should not create new schema when passing no-schema", async ({ expect }) => {
		await testCommand(expect, "with-no-schema", "src", { options: ["--no-schema"] });
	});

	it("should regenerate a schema left over by a crashed run", async ({ expect }) => {
		const { exitCode, fixtureDir } = await execute("migration-tool-utils compile", "basic", {
			setup: dir =>
				Fs.writeFileSync(
					Path.join(dir, "src/steps/version-31.0.0/schema.json"),
					'{ "leftover": "from a crashed run" }'
				)
		});

		expect(exitCode).toEqual(0);
		expect(
			Fs.readFileSync(Path.join(fixtureDir, "lib/steps/version-31.0.0/schema.json"), "utf8")
		).not.toContain("leftover");
	});

	it("should generate schemas when the consumer's TypeScript is 7", async ({ expect }) => {
		const { stderr, exitCode, fixtureDir } = await execute(
			"migration-tool-utils compile",
			"basic",
			{ env: { NODE_OPTIONS: `--import=${TYPESCRIPT_7_HOST}` } }
		);

		expect(stderr).toEqual("");
		expect(exitCode).toEqual(0);
		expect(Fs.existsSync(Path.join(fixtureDir, "lib/steps/version-31.0.0/schema.json"))).toEqual(
			true
		);
	});

	it("should compile with the tsc of a TypeScript 7 install in the consumer", async ({
		expect
	}) => {
		const { stderr, exitCode, fixtureDir } = await execute(
			"migration-tool-utils compile",
			"basic",
			{ setup: dir => installTypescript7(expect, dir) }
		);

		expect(stderr).toEqual("");
		expect(exitCode).toEqual(0);
		expect(Fs.existsSync(Path.join(fixtureDir, "lib/steps/version-31.0.0/model.js"))).toBe(true);
	});

	it("should report compilation errors of the tsc of a TypeScript 7 install", async ({
		expect
	}) => {
		const { stderr, exitCode } = await execute(
			"migration-tool-utils compile",
			"has-compile-errors",
			{ setup: dir => installTypescript7(expect, dir) }
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Error: TypeScript compilation failed");
		expect(stderr).toMatch("Type 'string' is not assignable to type 'number'");
	});

	it("should leave no generated files behind when compilation fails", async ({ expect }) => {
		const { exitCode, fixtureDir } = await execute(
			"migration-tool-utils compile",
			"has-compile-errors"
		);

		expect(exitCode).not.toEqual(0);
		expect(Fs.existsSync(Path.join(fixtureDir, "src/steps/index.ts"))).toEqual(false);
		expect(Fs.existsSync(Path.join(fixtureDir, "src/steps/version-30.0.0/schema.json"))).toEqual(
			false
		);
	});

	it("should name the version whose schema generation fails", async ({ expect }) => {
		const { stderr, exitCode } = await execute(
			"migration-tool-utils compile",
			"has-schema-generation-error"
		);

		expect(exitCode).not.toEqual(0);
		expect(stderr).toMatch("Failed to generate JSON schema for version-31.0.0");
		expect(stderr).toMatch("Cannot find name 'UndeclaredContent'");
	});
});

function installTypescript7(expect: ExpectStatic, fixtureDir: string) {
	const typescriptPackagePath = createRequire(import.meta.url).resolve(
		"@typescript/native/package.json"
	);
	expect(JSON.parse(Fs.readFileSync(typescriptPackagePath, "utf8")).version).toMatch(/^7\./);

	const nodeModulesDir = Path.join(fixtureDir, "node_modules");
	Fs.mkdirSync(nodeModulesDir, { recursive: true });
	Fs.symlinkSync(
		Path.dirname(typescriptPackagePath),
		Path.join(nodeModulesDir, "typescript"),
		"dir"
	);
}

async function testCommand(
	expect: ExpectStatic,
	fixtureName: string,
	outDir = "lib",
	{ options = [], setup }: { options?: string[]; setup?: (fixtureDir: string) => void } = {}
) {
	const result = await execute(`migration-tool-utils compile ${options.join(" ")}`, fixtureName, {
		setup
	});
	const { stdout, stderr, exitCode, fixtureDir } = result;

	for (const path of readFilePaths(Path.join(fixtureDir, outDir))) {
		expect(Fs.readFileSync(path, "utf8")).toMatchSnapshot(
			Path.relative(fixtureDir, path).split(Path.sep).join("/")
		);
	}

	expect(readFilePaths(fixtureDir, { relative: true })).toMatchSnapshot("workspaces");
	expect(stdout).toMatchSnapshot("stdout");
	expect(stderr).toMatchSnapshot("stderr");
	expect(exitCode).toEqual(0);

	return result;
}

function readFilePaths(dirPath: string, options?: { relative: boolean }): string[] {
	return Fs.globSync("**/*.*", { cwd: dirPath })
		.toSorted()
		.flatMap(relativePath => {
			const filePath = Path.join(dirPath, relativePath);
			if (Fs.lstatSync(filePath).isDirectory()) {
				return [];
			}

			return options?.relative
				? Path.relative(dirPath, filePath).split(Path.sep).join("/")
				: filePath;
		});
}
