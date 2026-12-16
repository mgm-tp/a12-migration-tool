// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { styleText } from "node:util";

import yargs, { type ArgumentsCamelCase, type Argv } from "yargs";
import { hideBin } from "yargs/helpers";

import { createDefaultModelAttributeAccessor } from "../../core/shared.js";
import type { Logger, MigrationParameters } from "../../types.js";

import { checkNodeVersion } from "./check-node-version.js";
import { loadUserConfig } from "./load-user-config.js";
import { migrateCLI } from "./process.js";
import type { CLIMigrationOptions } from "./types.js";

/** @public */
export function createMigrationCLI(params: MigrationParameters) {
	checkNodeVersion();

	runMigrationCLI(params, hideBin(process.argv)).then(exitCode => {
		if (exitCode !== 0) {
			process.exit(exitCode);
		}
	});
}

/**
 * Runs the CLI in the current process and resolves to its exit code. Meant for tests;
 * tools call createMigrationCLI. Not marked internal: stripInternal would drop its typings.
 */
export async function runMigrationCLI(
	params: MigrationParameters,
	args: string[],
	scriptName?: string
): Promise<number> {
	const {
		commandName,
		modelType,
		extension = "json",
		modelAttributeAccessor = createDefaultModelAttributeAccessor(modelType)
	} = params;

	const configFileTemplate = `${params.modelType.toLowerCase()}-model-migration.config`;

	const name = commandName ?? scriptName;
	const yargsInstance = yargs().exitProcess(false);

	let builder = (name ? yargsInstance.scriptName(name) : yargsInstance)
		.usage(
			"Usage: $0 <paths> [options]\n" +
				`<paths> can be specified as a list of files or a folder that will be searched for ${modelType} model files`
		)
		.demandCommand(1)
		.option("backup", {
			alias: "b",
			description: "Backup models before migration",
			type: "boolean",
			nargs: 0,
			default: false
		})
		.option("debug", {
			alias: "d",
			description: "Print debug output",
			type: "boolean",
			nargs: 0,
			default: false
		})
		.option("next", {
			alias: "n",
			description: "Migrate only to the next version, not further",
			type: "boolean",
			nargs: 0,
			default: false
		})
		.option("force", {
			alias: "f",
			description: "Force migration even if the model has 'do-not-migrate' annotation",
			type: "boolean",
			nargs: 0,
			default: false
		})
		.option("help", {
			alias: "h",
			type: "boolean",
			nargs: 0,
			default: false
		})
		.option("config", {
			alias: "c",
			description: "Path to the configuration file",
			defaultDescription: `<cwd>/${configFileTemplate}.[tj]s`,
			hidden: !params.postMigration,
			type: "string"
		})
		.option("validate-schema", {
			description: "Enable or disable validation of models against the JSON schemas",
			type: "boolean",
			default: true,
			nargs: 0
		});

	if (params.enabledWorkspace) {
		builder = builder
			.option("workspace", {
				alias: "w",
				description:
					"Path to the workspace directory for model and resource lookup (if --resources is not specified)",
				type: "string"
			})
			.option("resources", {
				description:
					"Path to the resources directory for resource lookup and side result output (defaults to workspace path)",
				type: "string"
			});
	}

	if (params.cliOptions) {
		for (const [key, opts] of Object.entries(params.cliOptions)) {
			builder = builder.option(key, opts);
		}
	}
	const parsed = await parseArgs(builder.locale("en"), args);
	if (typeof parsed === "number") {
		return parsed;
	}
	const argv = parsed;

	const options: CLIMigrationOptions = {
		...argv,
		paths: (isExecutedByElectron() ? argv._.slice(1) : argv._).map(String),
		nextOnly: argv.next,
		workspace: params.enabledWorkspace ? (argv.workspace as string | undefined) : undefined,
		resources: params.enabledWorkspace ? (argv.resources as string | undefined) : undefined
	};

	const logger = createCLILogger(options.debug);

	return loadMaybeUserConfig().then(fileConfig => {
		const isCliArgument = (key: string): key is Extract<keyof typeof argv, string> => key in argv;
		const isConfigObject = (value: unknown): value is Record<string, unknown> =>
			typeof value === "object" && value !== null && !Array.isArray(value);

		const customValues = params.cliOptions
			? Object.keys(params.cliOptions).reduce<Record<string, unknown>>((acc, key) => {
					const camelKey = key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
					if (isCliArgument(camelKey)) {
						acc[key] = argv[camelKey];
					}
					return acc;
				}, {})
			: undefined;

		const userConfig = customValues
			? { ...(isConfigObject(fileConfig) ? fileConfig : {}), ...customValues }
			: fileConfig;

		return migrateCLI({
			...options,
			...params,
			logger,
			extension,
			userConfig,
			modelAttributeAccessor
		}).then(
			() => 0,
			() => 1
		);
	}, reportConfigError);

	async function loadMaybeUserConfig() {
		if (!params.postMigration) {
			return undefined;
		}

		return loadUserConfig(configFileTemplate, argv.config as string | undefined, logger);
	}
}

// Help, --version and usage errors end the run here with an exit code, printing yargs' text.
function parseArgs<T>(builder: Argv<T>, args: string[]): Promise<ArgumentsCamelCase<T> | number> {
	return new Promise(resolve => {
		builder.parse(args, {}, (error, argv, output) => {
			if (error) {
				console.error(output || error.message);
				resolve(1);
				return;
			}
			if (output) {
				console.log(output);
				resolve(0);
				return;
			}
			resolve(argv as ArgumentsCamelCase<T>);
		});
	});
}

function reportConfigError(error: unknown) {
	console.error(error);
	return 1;
}

const isExecutedByElectron = () => {
	// This variable built_with_electron = 1 when it runs in Electron Environment
	return (process.config.variables as { [key: string]: number | boolean | string })
		.built_with_electron;
};

function createCLILogger(debug: boolean): Logger {
	return {
		log: text => {
			console.log(text);
		},
		error(text: string) {
			console.log(colorEachLine("red", text));
		},
		info(text: string) {
			if (debug) {
				console.log(colorEachLine("blue", text));
			}
		}
	};
}

// Per line, as chalk did, so each line stays colored when output is paged or split.
function colorEachLine(color: "red" | "blue", text: string): string {
	return text
		.split("\n")
		.map(line => styleText(color, line))
		.join("\n");
}
