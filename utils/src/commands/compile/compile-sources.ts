// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as Path from "node:path";

import type { ResolvedConfiguration } from "../../types.js";

/**
 * Absolute path of the `tsc` the package being compiled brings along. Resolved
 * through `typescript/package.json`, the one subpath TypeScript 7 exports —
 * `typescript/bin/tsc` is not in its `exports` map and throws
 * `ERR_PACKAGE_PATH_NOT_EXPORTED` there, while resolving fine under 6.
 */
function resolveTsc(cwd: string): string {
	const require = createRequire(Path.join(cwd, "package.json"));
	const packagePath = require.resolve("typescript/package.json");
	const { bin } = JSON.parse(readFileSync(packagePath, "utf8")) as {
		bin: Record<string, string>;
	};
	// `@typescript/typescript6` names its binary `tsc6`
	const [onlyBin] = Object.values(bin);

	return Path.join(Path.dirname(packagePath), bin.tsc ?? onlyBin);
}

export function compileSources({ tsConfigPath }: ResolvedConfiguration): void {
	console.log(`\nCompiling source files...`);

	try {
		// tsc reports diagnostics on stdout; this command has always put them on
		// stderr, so both of the child's streams go there.
		execFileSync(process.execPath, [resolveTsc(process.cwd()), "--project", tsConfigPath], {
			stdio: ["inherit", process.stderr, process.stderr]
		});
	} catch {
		throw new Error("TypeScript compilation failed");
	}

	console.log(`Compiled source files successfully!`);
}
