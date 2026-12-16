// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
	GenericModel,
	MigrationParameters,
	MigrationStep
} from "@com.mgmtp.a12.migrationtool/migrationtool-core/types";
import { createMigrationTool } from "@com.mgmtp.a12.migrationtool/migrationtool-core/web";

interface TestModel {
	readonly header: {
		readonly id: string;
		readonly modelType: string;
		readonly modelVersion: string;
	};
	readonly content: { readonly name: string; readonly legacy?: object };
}

describe("preValidate", () => {
	beforeEach(() => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "info").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	const steps: MigrationStep[] = [
		{
			version: "1.0.0",
			schema: {
				type: "object",
				properties: {
					content: {
						type: "object",
						properties: { name: { type: "string" } },
						additionalProperties: false
					}
				}
			}
		},
		{ version: "2.0.0", schema: {} }
	];

	function createModel(content: TestModel["content"], modelType = "pre-validate-test"): TestModel {
		return { header: { id: "test-id", modelType, modelVersion: "1.0.0" }, content };
	}

	function removeLegacy(model: GenericModel): GenericModel {
		const { content, ...rest } = model as TestModel;
		const { legacy: _, ...cleanContent } = content;
		return { ...rest, content: cleanContent };
	}

	function createTool(preValidate?: MigrationParameters["preValidate"]) {
		return createMigrationTool({
			modelType: "pre-validate-test",
			migrationSteps: steps,
			preValidate
		});
	}

	it("fails schema validation for a legacy shape without the hook", () => {
		const [result] = createTool().migrate([createModel({ name: "a", legacy: {} })]);

		expect(result.status).toBe("error");
	});

	it("repairs the model before schema validation and migrates it", () => {
		const [result] = createTool(removeLegacy).migrate([createModel({ name: "a", legacy: {} })]);

		expect(result).toEqual({
			status: "success",
			model: {
				header: { id: "test-id", modelType: "pre-validate-test", modelVersion: "2.0.0" },
				content: { name: "a" }
			}
		});
	});

	it("passes the source version to the hook", () => {
		const preValidate = vi.fn(removeLegacy);

		createTool(preValidate).migrate([createModel({ name: "a" })]);

		expect(preValidate).toHaveBeenCalledWith(expect.anything(), "1.0.0");
	});

	it("does not call the hook for a model of another type or an unknown version", () => {
		const preValidate = vi.fn(removeLegacy);
		const unknownVersion = {
			...createModel({ name: "a" }),
			header: { ...createModel({ name: "a" }).header, modelVersion: "1.5.0" }
		};

		const results = createTool(preValidate).migrate([
			createModel({ name: "a" }, "other"),
			unknownVersion
		]);

		expect(results.map(result => result.status)).toEqual(["error", "error"]);
		expect(preValidate).not.toHaveBeenCalled();
	});

	it("does not change the input model when the hook mutates its argument", () => {
		const input = createModel({ name: "a", legacy: {} });

		createTool(model => {
			delete (model as { content: { legacy?: object } }).content.legacy;
			return model;
		}).migrate([input]);

		expect(input.content.legacy).toEqual({});
	});

	it("ends with an error result when the hook throws", () => {
		const [result] = createTool(() => {
			throw new Error("broken hook");
		}).migrate([createModel({ name: "a" })]);

		expect(result).toMatchObject({
			status: "error",
			errorMessage: expect.stringContaining("broken hook")
		});
	});
});
