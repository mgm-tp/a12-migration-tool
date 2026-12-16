// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import type { GenericModel, Logger, ResolvedMigrationParameters, Workspace } from "../../types.js";

import { InternalMigrationResult } from "./migration-result.js";
import { createMigrationStepContext } from "./migration-step-context.js";
import { MigratorUtils } from "./migration-utils.js";
import { ModelUtils } from "./model-utils.js";

/** @internal */
export function migrateModel(
	params: ResolvedMigrationParameters & {
		model: GenericModel;
		logger: Logger;
		nextOnly?: boolean;
		force?: boolean;
		validateSchema?: boolean;
		workspace?: Workspace;
	}
): InternalMigrationResult {
	const { migrationSteps, logger, nextOnly, modelType, modelAttributeAccessor, workspace } = params;

	const {
		context,
		getOptionalSideResources,
		getOptionalSideModels,
		getOptionalIsDeleted,
		getOptionalDeletedModels,
		getOptionalDeletedResources
	} = createMigrationStepContext({
		logger,
		workspace,
		userConfig: params.userConfig
	});

	let model = ModelUtils.deepClone(params.model);

	try {
		const validationResult = ModelUtils.validateModel(model, params, context);

		if (validationResult instanceof InternalMigrationResult) {
			return validationResult;
		}

		model = validationResult;

		const capableMigrationSteps = MigratorUtils.findCapableMigrationSteps(
			modelAttributeAccessor.getVersion(model),
			migrationSteps,
			!!nextOnly,
			logger,
			modelType
		);

		if (capableMigrationSteps.length === 0) {
			if (!params.postMigration?.migrate) {
				return InternalMigrationResult.Error(
					"Model $0 can not be migrated since no migration steps were found"
				);
			}
		} else {
			capableMigrationSteps.forEach(step => {
				if (step.isMigrated?.(model, context)) {
					logger.info(`Skipping step ${step.version} — model already migrated`);
					return;
				}
				logger.info(`Migrating to version ${step.version}`);
				if (step.transform) {
					model = step.transform(model, logger, context);
				}
				model = modelAttributeAccessor.setVersion(model, step.version);
			});
		}

		if (!params.postMigration?.migrate) {
			return InternalMigrationResult.Success(
				`Migrated model $0 successfully`,
				model,
				getOptionalSideResources(),
				getOptionalSideModels(),
				getOptionalIsDeleted(),
				getOptionalDeletedModels(),
				getOptionalDeletedResources()
			);
		}

		const postMigrationResult = params.postMigration.migrate(model, {
			...params,
			...context
		});

		if (postMigrationResult.status === "success") {
			return InternalMigrationResult.Success(
				`Migrated model $0 successfully`,
				postMigrationResult.model,
				getOptionalSideResources(),
				getOptionalSideModels(),
				getOptionalIsDeleted(),
				getOptionalDeletedModels(),
				getOptionalDeletedResources()
			);
		}

		if (postMigrationResult.status === "skip") {
			// It still can be a case when only the general model is migrated
			return InternalMigrationResult.Success(
				`Migrated model $0 successfully`,
				postMigrationResult.model,
				getOptionalSideResources(),
				getOptionalSideModels(),
				getOptionalIsDeleted(),
				getOptionalDeletedModels(),
				getOptionalDeletedResources()
			);
		}

		if (postMigrationResult.status === "error") {
			return InternalMigrationResult.Error(postMigrationResult.errorMessage);
		}

		throw new Error(`Unknown post migration result type: ${postMigrationResult}`);
	} catch (error) {
		logger.error(String(error));
		return InternalMigrationResult.Error(String(error));
	}
}
