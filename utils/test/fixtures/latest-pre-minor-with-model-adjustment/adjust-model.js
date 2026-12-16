// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

export default function adjustModel(model) {
	model
		.getImportDeclaration(importDeclaration =>
			importDeclaration.getModuleSpecifierValue().includes("types")
		)
		?.remove();

	model.addTypeAlias({
		type: `true | false`,
		name: "BooleanType",
		isExported: true
	});
}
