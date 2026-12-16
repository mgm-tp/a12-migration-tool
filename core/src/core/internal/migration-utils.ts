// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as Semver from "semver";

import type { Logger, MigrationStep } from "../../types.js";

/** @internal */
export namespace MigratorUtils {
	export function getLatestVersion(migrators: MigrationStep[]): string {
		const sortedVersions = getMigratableVersions(migrators).sort(Semver.compare);

		return sortedVersions[sortedVersions.length - 1];
	}

	export function findCapableMigrationSteps(
		modelVersion: string,
		migrators: MigrationStep[],
		nextOnly: boolean,
		logger: Logger,
		modelType: string
	): MigrationStep[] {
		logger.info(
			`${modelType[0].toUpperCase() + modelType.slice(1)} model found with version ${modelVersion}.`
		);

		const migratableVersions = getMigratableVersions(migrators, modelVersion);
		const result: MigrationStep[] = migrators
			.filter(migrator => migratableVersions.includes(migrator.version))
			.sort((x, y) => Semver.compare(x.version, y.version));

		if (nextOnly) {
			return result.slice(0, 1);
		}

		return result;
	}

	export function getMigratableVersions(
		migrators: MigrationStep[],
		currentVersion?: string
	): string[] {
		const migrationVersions: string[] = [];

		for (const migrator of migrators) {
			if (!Semver.valid(migrator.version)) {
				throw new Error("Invalid version name: " + migrator.version);
			}

			if (!currentVersion || Semver.gt(migrator.version, currentVersion)) {
				migrationVersions.push(migrator.version);
			}
		}

		return migrationVersions;
	}
}
