// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs";
import * as Path from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "node:util";

import Fse from "fs-extra";
import { expect, onTestFinished, vi } from "vitest";

import { runMigrationCLI } from "@com.mgmtp.a12.migrationtool/migrationtool-core/cli";
import type { MigrationParameters } from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

const __dirname = Path.dirname(fileURLToPath(import.meta.url));

export const FIXTURES_PATH = Path.join(__dirname, "..", "..", "fixtures");
const MODELS_PATH = Path.join(FIXTURES_PATH, "models");
const TEMP_ROOT = Path.join(__dirname, "..", "..", "target", "temp");
const MODELS_PATH_PLACEHOLDER = "<models-dir>";
const TEST_DIR = "<TEST_DIR>";
// Tests change the working directory; output paths stay relative to the test package.
const ROOT_CWD = process.cwd();

// The fixture tools generate their steps index and schemas at compile time, so they load from lib.
const TOOL_FIXTURE_DIRS: Record<string, string> = {
	"page-model-migration": "page-model-migration",
	"generic-model-migration": "generic-model-migration",
	"workspace-asset-migration": "workspace-asset-model-migration",
	"configurable-page-model-migration": "configurable-page-model-migration"
};

interface CliResult {
	exitCode: number;
	stdout: string;
	stderr: string;
}

interface TestCase {
	command: string;
	cwd?: string;
	files: string[];
	tempPath: string;
	result: CliResult;
}

type Step = () => void | Promise<void>;

/** Steps run in order on `start()`, since running the CLI is asynchronous. */
class Scenario {
	readonly steps: Step[] = [];
	readonly tempPath: string;
	files: string[] = [];
	testCase: TestCase | undefined;
	started = false;

	constructor() {
		Fse.mkdirsSync(TEMP_ROOT);
		this.tempPath = Fs.mkdtempSync(Path.join(TEMP_ROOT, "t-"));
	}

	get current(): TestCase {
		if (!this.testCase) {
			throw new Error("Assertion before exec()");
		}
		return this.testCase;
	}

	copyFile(filePath: string) {
		Fse.copySync(
			filePath.replace(MODELS_PATH_PLACEHOLDER, MODELS_PATH),
			filePath.replace(MODELS_PATH_PLACEHOLDER, this.tempPath)
		);
	}
}

export function given() {
	const scenario = new Scenario();
	onTestFinished(() => {
		if (!scenario.started) {
			throw new Error("A given() chain never ran: end it with `await ....start()`");
		}
	});
	return new Setup(scenario);
}

class Setup {
	constructor(private scenario: Scenario) {}

	thatWorkspace() {
		this.scenario.steps.push(() =>
			this.scenario.files.forEach(file => this.scenario.copyFile(file))
		);
		return this;
	}

	file(path: string) {
		this.scenario.steps.push(() => {
			this.scenario.copyFile(path);
			this.scenario.files = [...this.scenario.files, path];
		});
		return this;
	}

	/** Rewrites a file already copied into the temp workspace. */
	transformFile(path: string, transform: (content: string) => string) {
		this.scenario.steps.push(() => {
			const tempFile = path.replace(MODELS_PATH_PLACEHOLDER, this.scenario.tempPath);
			Fs.writeFileSync(tempFile, transform(Fs.readFileSync(tempFile, "utf-8")));
		});
		return this;
	}

	dir(path: string) {
		return this.file(path);
	}

	exec(command: string, options?: { cwd?: string }) {
		const { scenario } = this;
		scenario.steps.push(async () => {
			const [toolName, ...args] = command
				.replaceAll(MODELS_PATH_PLACEHOLDER, scenario.tempPath)
				.replaceAll(TEST_DIR, ROOT_CWD)
				.split(" ");
			const result = await runInProcess(toolName, args, options?.cwd ?? ROOT_CWD);
			scenario.testCase = {
				command,
				cwd: options?.cwd,
				files: scenario.files,
				tempPath: scenario.tempPath,
				result
			};
		});
		return new MainAssertion(scenario);
	}

	get when() {
		return this;
	}
}

async function runInProcess(toolName: string, args: string[], cwd: string): Promise<CliResult> {
	const fixtureDir = TOOL_FIXTURE_DIRS[toolName];
	if (!fixtureDir) {
		throw new Error(`Unknown migration tool in test: ${toolName}`);
	}
	const { MIGRATION_CONFIG } = (await import(
		Path.join(FIXTURES_PATH, fixtureDir, "lib", "config.js")
	)) as { MIGRATION_CONFIG: MigrationParameters };

	const stdout: string[] = [];
	const stderr: string[] = [];
	const capture =
		(target: string[]) =>
		(...data: unknown[]) => {
			target.push(format(...data));
		};
	const spies = [
		vi.spyOn(console, "log").mockImplementation(capture(stdout)),
		vi.spyOn(console, "info").mockImplementation(capture(stdout)),
		vi.spyOn(console, "error").mockImplementation(capture(stderr)),
		vi.spyOn(console, "warn").mockImplementation(capture(stderr))
	];

	// The global process.chdir, not node:process's: only the global one refreshes the cwd cache.
	process.chdir(cwd);
	try {
		const exitCode = await runMigrationCLI(MIGRATION_CONFIG, args, toolName);
		return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
	} finally {
		process.chdir(ROOT_CWD);
		spies.forEach(spy => spy.mockRestore());
	}
}

class BaseAssertion {
	get should() {
		return this;
	}

	get then() {
		return this;
	}

	get and() {
		return this;
	}

	get also() {
		return this;
	}
}

class MainAssertion extends BaseAssertion {
	constructor(readonly scenario: Scenario) {
		super();
	}

	get exitCode() {
		return new ExitCodeAssertion(this);
	}

	get directory() {
		return new DirectoryAssertion(this);
	}

	get stdout() {
		return new OutputAssertion(this, "stdout", "Standard output");
	}

	get stderr() {
		return new OutputAssertion(this, "stderr", "Standard error");
	}

	get given() {
		return new Setup(this.scenario);
	}

	addStep(step: (testCase: TestCase) => void) {
		this.scenario.steps.push(() => step(this.scenario.current));
		return this;
	}

	async start() {
		this.scenario.started = true;
		for (const step of this.scenario.steps) {
			await step();
		}
		return this.scenario.current;
	}
}

class ExitCodeAssertion extends BaseAssertion {
	private negative = false;
	constructor(private parent: MainAssertion) {
		super();
	}

	get not() {
		this.negative = true;
		return this;
	}

	beEqualZero() {
		const negative = this.negative;
		return this.parent.addStep(({ result }) => {
			const output = `stdout:\n${result.stdout}\nstderr:\n${result.stderr}`;
			if (negative) {
				expect(result.exitCode, output).not.toEqual(0);
			} else {
				expect(result.exitCode, output).toEqual(0);
			}
		});
	}
}

class DirectoryAssertion extends BaseAssertion {
	constructor(private parent: MainAssertion) {
		super();
	}

	matchSnapshot() {
		const { tempPath } = this.parent.scenario;
		return this.parent.addStep(testCase => {
			const filePaths = Fs.globSync("**/*.*", { cwd: tempPath })
				.toSorted()
				.map(path => Path.join(tempPath, path));

			expect(filePaths.map(e => toModelsPath(tempPath, e))).toMatchSnapshot(
				getSnapshotName(testCase, "File structure")
			);

			for (const filePath of filePaths) {
				const file = Fs.readFileSync(filePath, "utf8");
				expect(file).toMatchSnapshot(
					getSnapshotName(testCase, `File ${toModelsPath(tempPath, filePath)}`)
				);
			}
		});
	}
}

class OutputAssertion extends BaseAssertion {
	constructor(
		private parent: MainAssertion,
		private stream: "stdout" | "stderr",
		private snapshotName: string
	) {
		super();
	}

	private read(testCase: TestCase) {
		return normalizeOutput(testCase.result[this.stream], this.parent.scenario.tempPath);
	}

	matchSnapshot() {
		return this.parent.addStep(testCase => {
			expect(this.read(testCase)).toMatchSnapshot(getSnapshotName(testCase, this.snapshotName));
		});
	}

	match(matcher: string | RegExp) {
		return this.parent.addStep(testCase => {
			expect(this.read(testCase)).toMatch(matcher);
		});
	}
}

function toModelsPath(tempPath: string, filePath: string) {
	return `${MODELS_PATH_PLACEHOLDER}/${Path.relative(tempPath, filePath).split(Path.sep).join("/")}`;
}

function getSnapshotName(testCase: TestCase, targetSnapshot: string) {
	const header = "-".repeat(10) + "Test case" + "-".repeat(10);
	// Normalize cwd path for cross-platform consistency
	const normalizedCwd = testCase.cwd
		? normalizePath(replaceAll(testCase.cwd, ROOT_CWD, TEST_DIR))
		: undefined;
	return [
		"",
		header,
		"Command:",
		testCase.command,
		normalizedCwd ? `Working dir: ${normalizedCwd}` : undefined,
		"Workspace:",
		...testCase.files,
		header.replace(/[^-]/g, "-"),
		"Snapshot:",
		targetSnapshot,
		""
	]
		.filter(item => item !== undefined)
		.join("\n");
}

const replaceAll = (str: string, search: string, replacement: string) => {
	return str.split(search).join(replacement);
};

/**
 * Normalize a path string for cross-platform consistency.
 * Converts Windows backslashes to forward slashes.
 */
const normalizePath = (str: string) => {
	return str.split("\\").join("/");
};

/**
 * Normalize output for cross-platform snapshot matching:
 * 1. Replace cwd with TEST_DIR placeholder
 * 2. Convert Windows backslashes to forward slashes in paths
 * 3. Drop the per-test temp folder so paths read as `target/temp/...`
 */
const normalizeOutput = (str: string, tempPath: string) => {
	// Replace cwd (with both forward and backslash variants)
	let result = replaceAll(str, ROOT_CWD, TEST_DIR);
	result = replaceAll(result, ROOT_CWD.split(Path.sep).join("/"), TEST_DIR);

	// Normalize all backslashes to forward slashes
	result = normalizePath(result);

	return replaceAll(result, `temp/${Path.basename(tempPath)}`, "temp");
};
