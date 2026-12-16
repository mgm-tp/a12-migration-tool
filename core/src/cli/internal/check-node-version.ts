// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as FsSync from "node:fs";
import * as Process from "node:process";

import * as Semver from "semver";

interface PackageManifest {
	name: string;
	engines?: { node?: string };
}

/**
 * Exits with a clear message when the running Node.js does not satisfy `engines.node` of this
 * package, instead of failing later on a missing Node API.
 * @internal
 */
export function checkNodeVersion(): void {
	// Same depth from src/ and lib/: <root>/{src,lib}/cli/internal/
	const manifest: PackageManifest = JSON.parse(
		FsSync.readFileSync(new URL("../../../package.json", import.meta.url), "utf-8")
	);
	const required = manifest.engines?.node;
	if (required === undefined || Semver.satisfies(Process.version, required)) {
		return;
	}

	Process.stderr.write(
		`${manifest.name} requires Node.js ${required}, but the current version is ` +
			`${Process.version}. Please upgrade Node.js.\n`
	);
	Process.exit(1);
}
