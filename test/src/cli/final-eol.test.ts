// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs";
import * as Path from "node:path";

import { describe, expect, test } from "vitest";

import { given } from "./assertions.js";

const MODEL_PATH = "<models-dir>/basic/v30.0.0-1.json";

async function migrateWithInputEnding(inputEnding: string) {
	const { tempPath } = await given()
		.file(MODEL_PATH)
		.transformFile(MODEL_PATH, content => content.replace(/\s+$/, "") + inputEnding)
		.when.exec(`page-model-migration ${MODEL_PATH}`)
		.then.exitCode.should.beEqualZero()
		.start();

	return Fs.readFileSync(Path.join(tempPath, "basic", "v30.0.0-1.json"), "utf-8");
}

describe("file ending", () => {
	test.each([
		["LF", "\n"],
		["CRLF", "\r\n"],
		["none", ""],
		["several newlines", "\n\n"]
	])("is kept as in the input: %s", async (_name, inputEnding) => {
		const output = await migrateWithInputEnding(inputEnding);

		expect(output.endsWith(`}${inputEnding}`)).toBe(true);
	});
});
