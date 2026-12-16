// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type {
	Logger,
	MigrationStepContext
} from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

import type { WorkspaceAssetModel } from "../version-2.0.0-alpha.1/workspace-asset-model.js";

export default function transform(
	model: WorkspaceAssetModel,
	logger: Logger,
	context?: MigrationStepContext
): WorkspaceAssetModel {
	if (model.content.title === "DELETE_ME") {
		context?.deleteCurrentModel("merged into another model");
		logger.info("Model marked for deletion: " + model.header.id);
	}

	if (model.content.extractedText === "REPLACE") {
		const otherModelIds = ["other-model-type", "other-model-type-delete"];
		const modelToExtractFrom = otherModelIds.map(id => context?.findModel(id)).find(Boolean);
		if (modelToExtractFrom) {
			const resolvedModel = context?.resolveModel(modelToExtractFrom);
			const extractedText = (resolvedModel as Record<string, any>).content.data as string;
			logger.info("Extracted data from other model: " + extractedText);
			if ((resolvedModel as Record<string, any>).content.delete === "true") {
				context?.deleteModel(modelToExtractFrom.header.id, "data extracted into asset model");
				logger.info("Marked other model for deletion: " + modelToExtractFrom.header.id);
			}
			return { ...model, content: { ...model.content, extractedText } };
		}
	}

	if (model.content.extractToModel) {
		const newModelId = "extracted-model";
		context?.addModel({
			model: {
				header: {
					id: newModelId,
					modelType: "extracted",
					modelVersion: "1.0.0",
					locales: [],
					labels: [],
					modelReferences: [],
					annotations: []
				},
				content: { extractedFromModel: model.content.extractToModel }
			}
		});
		logger.info("Created side model: " + newModelId);
	}

	return model;
}
