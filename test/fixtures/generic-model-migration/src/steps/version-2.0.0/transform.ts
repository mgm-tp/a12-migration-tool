// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { GenericModel as OldModel } from "../version-1.0.0/generic-model.js";

import type { GenericModel as NewModel } from "./generic-model.js";

export default function transform(model: OldModel): NewModel {
	return { ...model, stringField: "Hello World" };
}
