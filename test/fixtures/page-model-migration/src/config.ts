// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { MigrationParameters } from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { MIGRATION_STEPS } from "./steps/index.js";

export const MIGRATION_CONFIG: MigrationParameters = {
	modelType: "page",
	minimumSupportedVersion: "30.0.0",
	migrationSteps: MIGRATION_STEPS,
	deprecationMessage: "Please migrate the model to version 30.0.0 by the Java-based tool first",
	preValidate(model) {
		if (!("content" in model) || typeof model.content !== "object" || model.content === null) {
			return model;
		}

		const { legacyOption: _, ...content } = model.content as Record<string, unknown>;
		return { ...model, content };
	}
};
