// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

/**
 * @public
 * Generates a reproducible resource name from an original file name and a hash.
 * Format: `{baseName}_{hash8}.{extension}`
 * Example: `generateResourceName("logo.png", "a1b2c3d4e5f6...")` → `"logo_a1b2c3d4.png"`
 *
 * Relative paths are preserved: `"assets/logo.png"` → `"assets/logo_a1b2c3d4.png"`
 */
export function generateResourceName(originalName: string, hash: string): string {
	const lastDot = originalName.lastIndexOf(".");
	if (lastDot === -1) {
		return `${originalName}_${hash.substring(0, 8)}`;
	}
	const base = originalName.substring(0, lastDot);
	const ext = originalName.substring(lastDot);
	return `${base}_${hash.substring(0, 8)}${ext}`;
}

/**
 * @public
 * Computes the SHA-256 hash of a `Uint8Array` and returns it as a lowercase hex string.
 * Works in both Node.js and browser environments.
 */
export function sha256Hex(data: Uint8Array): string {
	return bytesToHex(sha256(data));
}
