// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

/** @internal */
export { migrateModel } from "./internal/migrate.js";

/** @internal */
export { ModelUtils } from "./internal/model-utils.js";

/** @internal */
export {
	MigrationResultAccumulator,
	InternalMigrationResult,
	type MessageResolver
} from "./internal/migration-result.js";

/** @internal */
export { createDefaultModelAttributeAccessor } from "./internal/default-model-attribute-accessor.js";

/** @public */
export { generateResourceName, sha256Hex } from "./internal/workspace-utils.js";
