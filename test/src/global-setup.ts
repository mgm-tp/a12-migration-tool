// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Path from "node:path";
import { fileURLToPath } from "node:url";

import Fse from "fs-extra";

// Every CLI test gets its own folder under target/temp; clear them once per run.
export default function setup() {
	Fse.removeSync(Path.join(Path.dirname(fileURLToPath(import.meta.url)), "..", "target", "temp"));
}
