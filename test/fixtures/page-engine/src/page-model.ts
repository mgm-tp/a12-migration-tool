// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { Header } from "@com.mgmtp.a12.base/base-model-api";

export interface PageModel {
	readonly header: Header;
	readonly content: Content;
}
export interface Content {
	readonly numberField: number;
	readonly stringField: string;
	readonly numberListFields?: number[];
}
