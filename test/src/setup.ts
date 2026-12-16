// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

/* eslint-disable no-control-regex */

import { expect } from "vitest";

expect.addSnapshotSerializer({
	test: val => typeof val === "string" && val.includes("MIGRATION TOOL"),
	serialize: val =>
		`"${val
			.replace(/\x1b\[31m/g, "<color.red>")
			.replace(/\x1b\[34m/g, "<color.blue>")
			.replace(/\x1b\[39m/g, "</color>")}"`
});
