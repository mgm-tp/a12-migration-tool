// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs";
import * as Path from "node:path";
import { fileURLToPath } from "node:url";

import { execa } from "execa";

const __dirname = Path.dirname(fileURLToPath(import.meta.url));

export const FIXTURES_DIR = Path.join(__dirname, "fixtures");
// Inside the package, so fixture copies still resolve packages from utils/node_modules.
export const FIXTURE_COPIES_DIR = Path.join(__dirname, "..", "target", "fixtures");
export const BIN_PATH = Path.join(__dirname, "..", "bin", "migration-tool-utils");
export const TYPESCRIPT_7_HOST = Path.join(__dirname, "typescript-7-host", "register.mjs");

interface ExecuteOptions {
	env?: Record<string, string>;
	/** Prepares the fixture copy before the command runs. */
	setup?: (fixtureDir: string) => void;
}

/** Runs the command in a fresh copy of the fixture, so tests can run concurrently. */
export async function execute(command: string, fixtureName = "basic", options?: ExecuteOptions) {
	const fixtureDir = copyFixture(fixtureName);
	options?.setup?.(fixtureDir);

	const result = await execa({ cwd: fixtureDir, env: options?.env, reject: false })`${command
		.replace("migration-tool-utils", BIN_PATH)
		.trim()
		.split(" ")}`;

	return { exitCode: result.exitCode, stdout: result.stdout, stderr: result.stderr, fixtureDir };
}

function copyFixture(fixtureName: string): string {
	Fs.mkdirSync(FIXTURE_COPIES_DIR, { recursive: true });
	const fixtureDir = Fs.mkdtempSync(Path.join(FIXTURE_COPIES_DIR, `${fixtureName}-`));
	Fs.cpSync(Path.join(FIXTURES_DIR, fixtureName), fixtureDir, {
		recursive: true,
		filter: source => !["lib", "node_modules"].includes(Path.basename(source))
	});
	return fixtureDir;
}
