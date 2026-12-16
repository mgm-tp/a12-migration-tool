// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { PageModel as OldModel } from "../version-30.0.0/page-model.js";

import type { PageModel as NewModel } from "./page-model.js";

export default function transform(model: OldModel): NewModel {
	return {
		...model,
		content: {
			...model.content,
			stringField: "Hello World"
		}
	};
}
