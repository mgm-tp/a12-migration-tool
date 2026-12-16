// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

export interface ResolvedConfiguration extends Omit<
	Configuration,
	"modelInterfaceName" | "tsConfigPath" | "stepsDirPath"
> {
	modelInterfaceName: (version: string) => string;
	tsConfigPath: string;
	stepsDirPath: string;
	schema?: boolean;
}

export interface Configuration {
	/**
	 * The name of the model interface or an array of tuples of Semver version range and model interface name
	 */
	modelInterfaceName: string | ModelInterfaceNameMap;

	/**
	 * The name of the model definition file in each step directory
	 */
	stepModelFileName: string;

	/**
	 * The path to model definition file in the core package of the engine
	 */
	referenceModelPath?: string;

	/**
	 * The path to source steps directory
	 */
	stepsDirPath?: string;

	/**
	 * The path to the function adjusts the target model file to make it compatible with the migration tool
	 */
	adjustModelFuncPath?: string;

	/**
	 * The path to tsconfig file for generating JSON schemas
	 * @default "./tsconfig.json"
	 */
	tsConfigPath?: string;

	persistentSchema?: boolean;

	/**
	 * The path to the schema definition file for migration-tool.config.json
	 */
	$schema?: string;
}

/**
 * A map between Semver version range and its corresponding model interface name
 */
export type ModelInterfaceNameMap = [versionRange: string, modelInterfaceName: string][];
