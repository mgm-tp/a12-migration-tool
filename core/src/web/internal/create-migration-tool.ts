// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import {
	ModelUtils,
	createDefaultModelAttributeAccessor,
	migrateModel
} from "../../core/shared.js";
import type {
	GenericModel,
	Logger,
	MigrationParameters,
	MigrationResult,
	MigrationTool,
	Workspace
} from "../../types.js";

/** @public */
export function createMigrationTool(parameters: MigrationParameters): MigrationTool {
	const migrate = createMigrationAdapter(parameters);

	return {
		migrate: (models, workspace?) =>
			models.map(model => migrate(model, parameters.enabledWorkspace ? workspace : undefined))
	};
}

function createMigrationAdapter(parameters: MigrationParameters) {
	return (model: GenericModel, workspace?: Workspace): MigrationResult => {
		const {
			modelType,
			extension = "json",
			modelAttributeAccessor = createDefaultModelAttributeAccessor(modelType)
		} = parameters;

		const logger = createBrowserLogger(modelType);

		logger.log(`Migrating model with id '${modelAttributeAccessor.getId(model)}'`);

		const result = migrateModel({
			...parameters,
			extension,
			modelAttributeAccessor,
			model: ModelUtils.deepClone(model),
			logger,
			validateSchema: true,
			workspace
		});

		const modelId = modelAttributeAccessor.getId(model);

		switch (result.type) {
			case "success":
				return {
					status: "success",
					model: result.getMigratedModel(),
					...(result.sideResources?.length ? { sideResources: result.sideResources } : {}),
					...(result.sideModels?.length ? { sideModels: result.sideModels } : {}),
					...(result.isDeleted ? { isDeleted: result.isDeleted } : {}),
					...(result.deletedModels?.length ? { deletedModels: result.deletedModels } : {}),
					...(result.deletedResources?.length ? { deletedResources: result.deletedResources } : {})
				};
			case "error":
				return { status: "error", model, errorMessage: result.resolveMessage(`Model ${modelId}`) };
			case "skip":
				return { status: "skip", model, skipMessage: result.resolveMessage(`Model ${modelId}`) };
			default:
				throw new Error("Unknown migration result type");
		}
	};
}

function createBrowserLogger(modelType: string): Logger {
	const prefix = `[${modelType[0].toUpperCase() + modelType.slice(1)} Migration Tool]`;

	return {
		log(text) {
			console.log(prefix, text);
		},
		error(text) {
			console.error(prefix, text);
		},
		info(text) {
			console.info(prefix, text);
		}
	};
}
