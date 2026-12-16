// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs/promises";
import * as Path from "node:path";
import * as Process from "node:process";

/** @internal */
export function toRelativePath(absolutePath: string): string {
	return Path.relative(Process.cwd(), absolutePath);
}

/**
 * Absolute paths of the files under a directory matching `pattern`, sorted, outside `node_modules`.
 * @internal
 */
export async function listFiles(directoryPath: string, pattern = "**/*"): Promise<string[]> {
	const filePaths: string[] = [];
	const entries = Fs.glob(pattern, {
		cwd: directoryPath,
		exclude: ["**/node_modules/**"],
		withFileTypes: true
	});
	for await (const entry of entries) {
		if (entry.isFile()) {
			filePaths.push(Path.join(entry.parentPath, entry.name));
		}
	}
	return filePaths.sort();
}
