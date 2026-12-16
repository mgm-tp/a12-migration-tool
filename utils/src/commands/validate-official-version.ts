// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { ResolvedConfiguration } from "../types.js";
import { getLatestVersion, isOfficialVersion } from "../utils.js";

export async function validateOfficialVersion(config: ResolvedConfiguration): Promise<void> {
	const latestVersion = await getLatestVersion(config);

	if (!isOfficialVersion(latestVersion)) {
		throw new Error(`The latest model step is not an official version. Got: ${latestVersion}`);
	}
}
