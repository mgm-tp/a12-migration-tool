// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { ResolvedMigrationParameters } from "../../types.js";

/** @internal */
export interface CLIMigrationOptions {
	readonly paths: string[];
	readonly backup: boolean;
	readonly nextOnly: boolean;
	readonly debug: boolean;
	readonly force: boolean;
	readonly validateSchema?: boolean;
	readonly workspace?: string;
	readonly resources?: string;
}

/** @internal */
export interface CLIMigrationParameters extends CLIMigrationOptions, ResolvedMigrationParameters {}
