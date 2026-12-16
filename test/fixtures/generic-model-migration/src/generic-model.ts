// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

export interface GenericModel {
	readonly id: string;
	readonly type: "generic";
	readonly version: string;
	readonly numberField: number;
	readonly stringField: string;
}
