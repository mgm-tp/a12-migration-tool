// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import yargs from "yargs";
import { hideBin } from "yargs/helpers";

import { main as compile } from "./commands/compile/main.js";
import { generateStep } from "./commands/generate-step.js";
import { validateConsistency } from "./commands/validate-consistency.js";
import { validateOfficialVersion } from "./commands/validate-official-version.js";
import { parseConfig } from "./utils.js";

const argv = yargs(hideBin(process.argv))
	.usage("Usage: $0 <command> [options]")
	.command("compile", "Compile JSON schemas and all source files", y => {
		return y.option("schema", {
			description: "Enable or disable generation of JSON schemas",
			type: "boolean",
			default: true,
			nargs: 0
		});
	})
	.command("generate-step", "Create a new step interactively")
	.command(
		"validate-official-version",
		"Validate the latest step is an official version for final release"
	)
	.command(
		"validate-consistency",
		"Validate the model definition in the latest step model is matched the one in core module"
	)
	.option("config", {
		alias: "c",
		type: "string",
		description:
			"Path to the config file. If not specified, the tool will look for 'migration-tool.config.json' file in the current working directory"
	})
	.demandCommand(1, 1)
	.help("help")
	.locale("en")
	.parseSync();

async function main() {
	const config = await parseConfig(argv.config);

	if (argv._.includes("compile")) {
		await compile({ ...config, schema: !!argv["schema"] });
	} else if (argv._.includes("generate-step")) {
		// istanbul ignore next
		await generateStep(config);
	} else if (argv._.includes("validate-official-version")) {
		await validateOfficialVersion(config);
	} else if (argv._.includes("validate-consistency")) {
		await validateConsistency({ ...config, schema: true });
	} else {
		throw new Error("Unknown command. Got: " + argv._);
	}
}

main().catch(error => {
	console.error(error);
	process.exit(1);
});
