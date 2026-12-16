// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Fs from "node:fs/promises";
import * as Path from "node:path";

import { INDEX_FILE_NAME, SCHEMA_FILE_NAME } from "../../constants.js";
import type { ResolvedConfiguration } from "../../types.js";

export async function clean(
	config: ResolvedConfiguration,
	options?: { force: boolean }
): Promise<void> {
	const { stepsDirPath } = config;
	const schemaFilePaths = config.schema
		? (await Fs.readdir(stepsDirPath, { withFileTypes: true }))
				.filter(version => version.isDirectory())
				.map(version => Path.join(stepsDirPath, version.name, SCHEMA_FILE_NAME))
		: [];

	for (const filePath of [...schemaFilePaths, Path.join(stepsDirPath, INDEX_FILE_NAME)]) {
		try {
			await Fs.unlink(filePath);
		} catch (error: any) {
			if (!options?.force || error.code !== "ENOENT") {
				throw error;
			}
		}
	}
}
