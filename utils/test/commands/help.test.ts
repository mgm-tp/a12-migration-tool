// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { expect, test } from "vitest";

import { execute } from "../utils.js";

test("help", async () => {
	expect((await execute(`migration-tool-utils --help`)).stdout).toMatchSnapshot("stdout");
});
