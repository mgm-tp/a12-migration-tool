// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { isModelInstance } from "@com.mgmtp.a12.base/base-model-api";

import type { ModelAttributeAccessor } from "../../types.js";

/** @internal */
export function createDefaultModelAttributeAccessor(modelType: string): ModelAttributeAccessor {
	return {
		getId(model) {
			if (!isModelInstance(model)) {
				throw new Error("Model is not an A12 base model");
			}

			return model.header.id;
		},
		getVersion(model) {
			if (!isModelInstance(model)) {
				throw new Error("Model is not an A12 base model");
			}

			return model.header.modelVersion;
		},
		setVersion(model, version) {
			if (!isModelInstance(model)) {
				throw new Error("Model is not an A12 base model");
			}

			return { ...model, header: { ...model.header, modelVersion: version } };
		},
		isIgnoredModel(model) {
			if (!isModelInstance(model)) {
				throw new Error("Model is not an A12 base model");
			}

			return !!model.header.annotations?.find(annotation => annotation.name === "do-not-migrate");
		},
		isTargetModel(model) {
			if (!isModelInstance(model)) {
				return false;
			}

			return model.header.modelType === modelType;
		}
	};
}
