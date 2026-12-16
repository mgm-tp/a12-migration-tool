// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { isModelInstance } from "@com.mgmtp.a12.base/base-model-api";
import type {
	GenericModel,
	MigrationParameters
} from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { MIGRATION_STEPS } from "./steps/index.js";
import type { PageModel } from "./steps/version-30.0.0/page-model.js";

function isRequiredMigrate(model: PageModel) {
	return model.content.numberField > 40;
}

export const MIGRATION_CONFIG: MigrationParameters = {
	modelType: "page",
	minimumSupportedVersion: "30.0.0",
	migrationSteps: MIGRATION_STEPS,
	postMigration: {
		isRequired: model => isPageModel(model) && isRequiredMigrate(model),
		migrate: (model, context) => {
			if (!isPageModel(model)) {
				throw new Error("Model is not a page model");
			}

			if (!isRequiredMigrate(model)) {
				return { status: "skip", skipMessage: "Model is not a page model", model };
			}

			const { userConfig = { multiplier: 2 } } = context;

			context.logger.info(JSON.stringify(userConfig, null, 2));

			if (
				!!userConfig &&
				typeof userConfig === "object" &&
				"multiplier" in userConfig &&
				typeof userConfig.multiplier === "number"
			) {
				return {
					status: "success",
					model: {
						...model,
						content: {
							...model.content,
							numberField: model.content.numberField * userConfig.multiplier
						}
					}
				};
			}

			throw new Error("Additional config is missing or invalid");
		}
	}
};

function isPageModel(model: GenericModel): model is PageModel {
	if (!isModelInstance(model)) {
		return false;
	}

	return model.header.modelType === "page";
}
