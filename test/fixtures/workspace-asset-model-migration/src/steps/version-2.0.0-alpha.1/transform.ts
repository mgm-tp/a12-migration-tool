// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type {
	Logger,
	MigrationStepContext
} from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

import type { WorkspaceAssetModel as OldModel } from "../version-1.0.0/workspace-asset-model.js";

import type { WorkspaceAssetModel as NewModel } from "./workspace-asset-model.js";

export default function transform(
	model: OldModel,
	logger: Logger,
	context?: MigrationStepContext
): NewModel {
	if (!model.content.embeddedData && !model.content.embeddedData2) {
		logger.info("No embedded data found, skipping extraction");
		return {
			...model,
			content: {
				title: model.content.title,
				extractedText: model.content.extractedText,
				extractToModel: model.content.extractToModel
			}
		};
	}

	let dataRef: string | undefined;
	let dataRef2: string | undefined;

	// Extract embeddedData
	if (model.content.embeddedData) {
		dataRef = extractAsResource(model.content.embeddedData, logger, context);
	}

	// Extract embeddedData2 (may be the same content — dedup should handle this)
	if (model.content.embeddedData2) {
		dataRef2 = extractAsResource(model.content.embeddedData2, logger, context);
	}

	return {
		...model,
		content: {
			title: model.content.title,
			dataRef,
			dataRef2,
			extractedText: model.content.extractedText,
			extractToModel: model.content.extractToModel
		}
	};
}

function extractAsResource(
	base64Data: string,
	logger: Logger,
	context?: MigrationStepContext
): string {
	const bytes = Uint8Array.from(atob(base64Data), c => c.codePointAt(0) ?? 0);
	const resource = context?.addResource({ originalName: "data.bin", content: bytes });
	const name = resource?.path ?? "data.bin";
	logger.info("Extracted embedded data: " + name);
	return name;
}
