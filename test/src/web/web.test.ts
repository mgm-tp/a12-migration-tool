// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { configurablePageMigrationTool } from "@com.mgmtp.a12.migrationtool/migrationtool-test-configurable-page-migration-tool/lib/api.js";
import { pageMigrationTool } from "@com.mgmtp.a12.migrationtool/migrationtool-test-page-migration-tool/lib/api.js";

import BasicModel from "../../fixtures/models/basic/v30.0.0-1.json" with { type: "json" };
import DontMigrateModel from "../../fixtures/models/invalid-models/do-not-migrate.json" with { type: "json" };
import InvalidPageModel2 from "../../fixtures/models/invalid-models/invalid-page-model-2.json" with { type: "json" };
import InvalidPageModel from "../../fixtures/models/invalid-models/invalid-page-model.json" with { type: "json" };
import LegacyModel from "../../fixtures/models/invalid-models/legacy.json" with { type: "json" };
import Newer from "../../fixtures/models/invalid-models/newer.json" with { type: "json" };
import ModelWithStepMessage from "../../fixtures/models/invalid-models/page-model-with-step-message.json" with { type: "json" };
import UnknownVersion from "../../fixtures/models/invalid-models/unknown-version.json" with { type: "json" };

describe("web", () => {
	const originalConsole = console;
	let outputs: Record<"log" | "info" | "error", unknown[]> = { error: [], log: [], info: [] };

	beforeEach(() => {
		outputs = { error: [], log: [], info: [] };
		originalConsole.error = console.error;
		originalConsole.log = console.log;
		originalConsole.info = console.info;

		console.error = (...messages) => outputs.error.push([...messages]);
		console.log = (...messages) => outputs.log.push([...messages]);
		console.info = (...messages) => outputs.info.push([...messages]);
	});

	afterEach(() => {
		console.error = originalConsole.error;
		console.log = originalConsole.log;
		console.info = originalConsole.info;
	});

	it("should migrate successfully", () => {
		expect(pageMigrationTool.migrate([BasicModel])).toMatchSnapshot();
		expect(outputs).toMatchSnapshot();
	});

	it("should return correct migration results", () => {
		expect(
			pageMigrationTool.migrate([
				DontMigrateModel,
				LegacyModel,
				Newer,
				UnknownVersion,
				InvalidPageModel,
				InvalidPageModel2,
				ModelWithStepMessage
			])
		).toMatchSnapshot();

		expect(outputs).toMatchSnapshot();
	});

	it("should return correct migration results with user config", () => {
		expect(configurablePageMigrationTool.migrate([BasicModel])).toMatchSnapshot();

		expect(outputs).toMatchSnapshot();
	});
});
