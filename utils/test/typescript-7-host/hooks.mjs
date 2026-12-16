// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
const LIB_URL = new URL("../../lib/", import.meta.url).href;
const TYPESCRIPT_7_URL = new URL("./typescript-7.mjs", import.meta.url).href;

// Hands utils the `typescript` a TypeScript 7 consumer brings as the peer, which has no compiler API.
export async function resolve(specifier, context, nextResolve) {
	return specifier === "typescript" && context.parentURL?.startsWith(LIB_URL)
		? { url: TYPESCRIPT_7_URL, shortCircuit: true }
		: nextResolve(specifier, context);
}
