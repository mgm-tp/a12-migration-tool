// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { ResolvedConfiguration } from "../../types.js";

import { clean } from "./clean.js";
import { compileSchemas } from "./compile-schemas.js";
import { compileSources } from "./compile-sources.js";
import { generateIndexFile } from "./generate-index-file.js";

export async function main(config: ResolvedConfiguration): Promise<void> {
	if (config.persistentSchema) {
		if (config.schema) {
			await compileSchemas(config);
		}
		await generateIndexFile(config);
		return;
	}
	for (const event of ["SIGINT", "SIGTERM"]) {
		process.on(event, () => {
			clean(config)
				.catch(() => undefined)
				.finally(() => process.exit());
		});
	}
	await clean(config, { force: true });

	try {
		if (config.schema) {
			await compileSchemas(config);
		}
		await generateIndexFile(config);
		compileSources(config);
	} finally {
		await clean(config, { force: true });
	}
}
