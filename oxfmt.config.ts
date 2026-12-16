// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import config from "@com.mgmtp.a12.devtools/oxfmt-config";

export default {
	...config,
	ignorePatterns: [
		"SECURITY.md",
		"SUPPORT.md",
		"licenses/**",
		"pnpm-lock.yaml",
		"package.json",
		"schema.json",
		"invalid-json5.json",
		"invalid-json.json",
		"*.yaml",
		"**/steps/index.ts",
		"**/node_modules/**",
		"**/target/**",
		"**/lib/**",
		"**/bin/**",
		"**/dist/**",
		"**/build/**",
		"**/*.tsbuildinfo"
	]
};
