// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs";
import * as Path from "node:path";

import { FIXTURES_DIR, FIXTURE_COPIES_DIR } from "./utils.js";

// Tests work on copies; this clears the copies and files earlier runs generated in the fixtures.
export default function setup() {
	Fs.rmSync(FIXTURE_COPIES_DIR, { recursive: true, force: true });

	[["lib"], ["schema.json"], ["steps", "index.ts"], ["schema.ref.json"]].forEach(patterns => {
		Fs.globSync(["**", ...patterns].join("/"), {
			cwd: FIXTURES_DIR,
			exclude: ["**/*with-persistent-schema-flag/**"]
		}).forEach(path => Fs.rmSync(Path.join(FIXTURES_DIR, path), { recursive: true }));
	});
}
