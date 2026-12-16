// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { MigrationParameters } from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { MIGRATION_STEPS } from "./steps/index.js";

export const MIGRATION_CONFIG: MigrationParameters = {
	modelType: "generic",
	minimumSupportedVersion: "1.0.0",
	migrationSteps: MIGRATION_STEPS,
	extension: "generic",
	modelAttributeAccessor: {
		getId: (model: any) => model.id,
		getVersion: (model: any) => model.version,
		isTargetModel: (model: any) => model.type === "generic",
		setVersion: (model: any, version: string) => ({ ...model, version })
	}
};
